import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { getUserProfile, updateUserProfile } from '@/lib/sanity';
import { useRouter } from 'expo-router';
import { updateProfile } from 'firebase/auth';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type ProfileData = {
  fullName: string;
  phone: string;
  bio: string;
};

export default function EditProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<ProfileData>({ fullName: '', phone: '', bio: '' });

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
        fullName: String(profile?.fullName || user.displayName || ''),
        phone: String(profile?.phone || ''),
        bio: String(profile?.bio || ''),
      });
    } catch {
      setData({
        fullName: String(user.displayName || ''),
        phone: '',
        bio: '',
      });
    } finally {
      setLoading(false);
    }
  }, [user?.displayName, user?.uid]);

  useEffect(() => {
    load();
  }, [load]);

  const save = useCallback(async () => {
    if (!user?.uid) {
      Alert.alert('Sign in required', 'Please sign in to edit your profile.');
      return;
    }
    if (!canSave) {
      Alert.alert('Invalid name', 'Please enter your full name.');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile(String(user.uid), {
        fullName: data.fullName.trim(),
        phone: data.phone.trim(),
        bio: data.bio.trim(),
      });

      // Best-effort: keep Firebase displayName in sync
      try {
        await updateProfile(user, { displayName: data.fullName.trim() });
      } catch {
        // ignore
      }

      router.back();
    } catch (e: any) {
      Alert.alert('Failed to save', e?.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  }, [canSave, data.bio, data.fullName, data.phone, router, user]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.background }]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Edit Profile</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Field
          label="Full Name"
          value={data.fullName}
          onChangeText={(v) => setData((p) => ({ ...p, fullName: v }))}
          colors={colors}
          editable={!loading}
        />
        <Field
          label="Email"
          value={user?.email || ''}
          onChangeText={() => {}}
          colors={colors}
          editable={false}
        />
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

      <View style={[styles.footer, { paddingBottom: footerPaddingBottom, borderTopColor: colors.border, backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.tint, opacity: canSave && !saving ? 1 : 0.6 }]}
          onPress={save}
          disabled={!canSave || saving}
        >
          <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
        </TouchableOpacity>
      </View>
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
            textAlignVertical: multiline ? 'top' : 'center',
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  headerPlaceholder: { width: 40 },
  content: { padding: 16, gap: 14 },
  field: { gap: 8 },
  label: { fontSize: 13, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  saveButton: { paddingVertical: 14, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
