import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { getUserProfile, sanityClient, updateUserProfile } from "@/lib/sanity";
import Constants from "expo-constants";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { updateProfile } from "firebase/auth";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

interface College {
  _id: string;
  name: string;
  emailDomain: string;
  logo?: any;
}

type ProfileData = {
  fullName: string;
  phone: string;
  bio: string;
  profileImage?: string;
  college?: College;
};

function apiBaseUrl() {
  const url = Constants.expoConfig?.extra?.apiUrl;
  if (!url || typeof url !== "string") return "https://mujthriftz.in/api";
  return url.replace(/\/$/, "");
}

async function authHeader() {
  const { auth } = await import("@/lib/firebase");
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

async function uploadProfileImage(uri: string) {
  const base = apiBaseUrl();
  const headers = await authHeader();
  const form = new FormData();
  form.append("image", {
    uri,
    name: `profile_${Date.now()}.jpg`,
    type: "image/jpeg",
  } as any);
  const res = await fetch(`${base}/sanity/upload-image`, {
    method: "POST",
    headers: { ...headers } as any,
    body: form,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success)
    throw new Error(json?.details || json?.error || "Failed to upload image");
  return json.asset;
}

export default function EditProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<ProfileData>({
    fullName: "",
    phone: "",
    bio: "",
  });
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const [colleges, setColleges] = useState<College[]>([]);
  const [showCollegeModal, setShowCollegeModal] = useState(false);
  const [loadingColleges, setLoadingColleges] = useState(false);

  const footerPaddingBottom = Math.max(insets.bottom, 12);

  const canSave = useMemo(() => {
    return data.fullName.trim().length >= 2;
  }, [data.fullName]);

  const load = useCallback(async () => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const profile = await getUserProfile(String(user.uid));
      setData({
        fullName: String(profile?.fullName || user.displayName || ""),
        phone: String(profile?.phone || ""),
        bio: String(profile?.bio || ""),
        college: profile?.college || undefined,
      });
      setProfileImageUri(profile?.profileImageUrl || null);
    } catch {
      setData({
        fullName: String(user.displayName || ""),
        phone: "",
        bio: "",
      });
      setProfileImageUri(null);
    } finally {
      setLoading(false);
    }
  }, [user?.displayName, user?.uid]);

  // Fetch colleges
  useEffect(() => {
    const fetchColleges = async () => {
      setLoadingColleges(true);
      try {
        const query = `*[_type == "college" && isActive == true] {
          _id,
          name,
          emailDomain,
          logo
        } | order(name asc)`;
        const collegesData = await sanityClient.fetch(query);
        setColleges(collegesData || []);
      } catch (err) {
        console.error("Error fetching colleges:", err);
      } finally {
        setLoadingColleges(false);
      }
    };
    fetchColleges();
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pickProfileImage = useCallback(async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          "Permission required",
          "Please allow photo access to update your profile picture.",
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        allowsMultipleSelection: false,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      setProfileImageUri(result.assets[0].uri);
    } catch (e: any) {
      Alert.alert("Image picker failed", e?.message || "Please try again");
    }
  }, []);

  const removeProfileImage = useCallback(() => {
    setProfileImageUri(null);
  }, []);

  const save = useCallback(async () => {
    if (!user?.uid) {
      Alert.alert("Sign in required", "Please sign in to edit your profile.");
      return;
    }
    if (!canSave) {
      Alert.alert("Invalid name", "Please enter your full name.");
      return;
    }

    setSaving(true);
    try {
      let profileImageAsset: any = undefined;
      if (profileImageUri && !profileImageUri.startsWith("http")) {
        profileImageAsset = await uploadProfileImage(profileImageUri);
      }

      await updateUserProfile(String(user.uid), {
        fullName: data.fullName.trim(),
        phone: data.phone.trim(),
        bio: data.bio.trim(),
        ...(data.college && {
          college: {
            _type: "reference",
            _ref: data.college._id,
          },
        }),
        ...(profileImageAsset && {
          profileImage: {
            _type: "image",
            asset: { _type: "reference", _ref: profileImageAsset._id },
          },
        }),
      });

      // Best-effort: keep Firebase displayName in sync
      try {
        await updateProfile(user, { displayName: data.fullName.trim() });
      } catch {
        // ignore
      }

      router.back();
    } catch (e: any) {
      Alert.alert("Failed to save", e?.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  }, [
    canSave,
    data.bio,
    data.fullName,
    data.phone,
    profileImageUri,
    router,
    user,
  ]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border, backgroundColor: colors.card },
        ]}
      >
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.background }]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Edit Profile
        </Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.profileImageSection}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            Profile Photo
          </Text>
          <View style={styles.profileImageRow}>
            {profileImageUri ? (
              <View style={[styles.profileImage, { overflow: "hidden" }]}>
                <Image
                  source={{ uri: profileImageUri }}
                  style={{ width: 80, height: 80 }}
                  resizeMode="cover"
                />
              </View>
            ) : (
              <View
                style={[
                  styles.profileImagePlaceholder,
                  { backgroundColor: colors.neutral },
                ]}
              >
                <IconSymbol
                  name="person.fill"
                  size={32}
                  color={colors.border}
                />
              </View>
            )}
            <View style={styles.profileImageActions}>
              <TouchableOpacity
                style={[
                  styles.profileImageButton,
                  { backgroundColor: colors.tint },
                ]}
                onPress={pickProfileImage}
              >
                <IconSymbol
                  name="square.and.pencil"
                  size={16}
                  color="#FFFFFF"
                />
                <Text style={styles.profileImageText}>Change</Text>
              </TouchableOpacity>
              {profileImageUri && (
                <TouchableOpacity
                  style={[
                    styles.profileImageButton,
                    { backgroundColor: colors.danger },
                  ]}
                  onPress={removeProfileImage}
                >
                  <IconSymbol name="trash.fill" size={16} color="#FFFFFF" />
                  <Text style={styles.profileImageText}>Remove</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        <Field
          label="Full Name"
          value={data.fullName}
          onChangeText={(v) => setData((p) => ({ ...p, fullName: v }))}
          colors={colors}
          editable={!loading}
        />
        <Field
          label="Email"
          value={user?.email || ""}
          onChangeText={() => {}}
          colors={colors}
          editable={false}
        />

        {/* College Selection */}
        <View style={styles.fieldContainer}>
          <Text style={[styles.fieldLabel, { color: colors.text }]}>
            College
          </Text>
          <TouchableOpacity
            style={[
              styles.collegeSelector,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() => setShowCollegeModal(true)}
            disabled={loading || loadingColleges}
          >
            <Text
              style={[
                styles.collegeSelectorText,
                { color: data.college ? colors.text : colors.textSecondary },
              ]}
            >
              {data.college ? data.college.name : "Select your college"}
            </Text>
            <IconSymbol
              name="chevron.down"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        <Field
          label="Phone"
          value={data.phone}
          onChangeText={(v) => setData((p) => ({ ...p, phone: v }))}
          colors={colors}
          editable={!loading}
          keyboardType="phone-pad"
        />
        <Field
          label="Bio"
          value={data.bio}
          onChangeText={(v) => setData((p) => ({ ...p, bio: v }))}
          colors={colors}
          editable={!loading}
          multiline
        />
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: footerPaddingBottom,
            borderTopColor: colors.border,
            backgroundColor: colors.card,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.saveButton,
            {
              backgroundColor: colors.tint,
              opacity: canSave && !saving ? 1 : 0.6,
            },
          ]}
          onPress={save}
          disabled={!canSave || saving}
        >
          <Text style={styles.saveText}>
            {saving ? "Saving..." : "Save Changes"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* College Selection Modal */}
      <Modal visible={showCollegeModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View
              style={[styles.modalHeader, { borderBottomColor: colors.border }]}
            >
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Select College
              </Text>
              <TouchableOpacity onPress={() => setShowCollegeModal(false)}>
                <IconSymbol name="xmark" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            {loadingColleges ? (
              <View style={styles.modalLoading}>
                <ActivityIndicator size="large" color={colors.tint} />
              </View>
            ) : (
              <FlatList
                data={colleges}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.collegeOption,
                      data.college?._id === item._id && {
                        backgroundColor: `${colors.tint}15`,
                      },
                      { borderBottomColor: colors.border },
                    ]}
                    onPress={() => {
                      setData((p) => ({ ...p, college: item }));
                      setShowCollegeModal(false);
                    }}
                  >
                    <Text
                      style={[styles.collegeOptionText, { color: colors.text }]}
                    >
                      {item.name}
                    </Text>
                    {data.college?._id === item._id && (
                      <IconSymbol
                        name="checkmark"
                        size={20}
                        color={colors.tint}
                      />
                    )}
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Field({
  label,
  value,
  onChangeText,
  colors,
  editable,
  multiline,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  colors: any;
  editable: boolean;
  multiline?: boolean;
  keyboardType?: any;
}) {
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            borderColor: colors.border,
            backgroundColor: colors.card,
            color: colors.text,
            opacity: editable ? 1 : 0.65,
            height: multiline ? 96 : 48,
            textAlignVertical: multiline ? "top" : "center",
          },
        ]}
        placeholderTextColor={colors.textSecondary}
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        multiline={multiline}
        keyboardType={keyboardType}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 20, fontWeight: "700" },
  headerPlaceholder: { width: 40 },
  content: { padding: 16, gap: 12 },
  profileImageSection: { gap: 12 },
  sectionLabel: { fontSize: 16, fontWeight: "700" },
  profileImageRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  profileImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  profileImageActions: { flex: 1, gap: 8 },
  profileImageButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  profileImageText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  field: { gap: 8 },
  label: { fontSize: 13, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  footer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  saveText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
  fieldContainer: { gap: 8 },
  fieldLabel: { fontSize: 13, fontWeight: "700" },
  collegeSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  collegeSelectorText: { fontSize: 14, flex: 1 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 20, fontWeight: "700" },
  modalLoading: {
    padding: 40,
    alignItems: "center",
  },
  collegeOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
  },
  collegeOptionText: { fontSize: 16 },
});
