import Aurora from "@/components/Aurora";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { sanityClient } from "@/lib/sanity";
import { Link, router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface College {
  _id: string;
  name: string;
  emailDomain: string;
  logo?: any;
}

export default function SignupScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedCollege, setSelectedCollege] = useState<College | null>(null);
  const [colleges, setColleges] = useState<College[]>([]);
  const [showCollegeModal, setShowCollegeModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingColleges, setLoadingColleges] = useState(true);
  const { signUp } = useAuth();
  const insets = useSafeAreaInsets();

  // Fetch colleges on mount
  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const query = `*[_type == "college" && isActive == true] {
          _id,
          name,
          emailDomain,
          logo
        } | order(name asc)`;
        const data = await sanityClient.fetch(query);
        setColleges(data || []);
      } catch (err) {
        console.error("Error fetching colleges:", err);
        Alert.alert("Error", "Failed to load colleges");
      } finally {
        setLoadingColleges(false);
      }
    };
    fetchColleges();
  }, []);

  const validateEmailDomain = useCallback(
    (emailInput: string, college: College): boolean => {
      const fullEmail = `${emailInput}${college.emailDomain}`;
      // Basic validation - check if email ends with the college domain
      return emailInput.length > 0 && college.emailDomain.startsWith("@");
    },
    [],
  );

  const handleSignup = async () => {
    // Validate required fields
    if (!selectedCollege) {
      Alert.alert("Error", "Please select your college");
      return;
    }

    if (!name.trim()) {
      Alert.alert("Error", "Please enter your full name");
      return;
    }

    if (!email.trim()) {
      Alert.alert("Error", "Please enter your email (without domain)");
      return;
    }

    if (!password) {
      Alert.alert("Error", "Please enter a password");
      return;
    }

    if (!confirmPassword) {
      Alert.alert("Error", "Please confirm your password");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    if (!validateEmailDomain(email, selectedCollege)) {
      Alert.alert("Error", "Please enter a valid email for your college");
      return;
    }

    const fullEmail = `${email}${selectedCollege.emailDomain}`;

    setLoading(true);
    try {
      console.log("Signup button pressed with:", {
        name,
        fullEmail,
        collegeId: selectedCollege._id,
        collegeName: selectedCollege.name,
      });

      await signUp(
        name,
        fullEmail,
        password,
        selectedCollege._id,
        phone || undefined,
      );

      console.log("✅ Signup completed successfully, navigating to tabs...");
      router.replace("/(tabs)");
    } catch (error) {
      console.error("❌ Signup error caught:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Please try again";
      Alert.alert("Signup Failed", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      {/* Aurora Background - Upper Half */}
      <View style={styles.auroraContainer}>
        <Aurora
          colorStops={["#ed66ff", "#a4a3f0", "#5227FF"]}
          blend={0.5}
          amplitude={1.0}
          speed={1.4}
        />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Logo/Header */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <IconSymbol size={44} name="storefront.fill" color="#000" />
              </View>
              <ThemedText style={styles.title}>Create Account</ThemedText>
              <ThemedText style={styles.subtitle}>
                Join Thriftz today
              </ThemedText>
            </View>

            {/* College Selection */}
            <View style={styles.inputContainer}>
              <ThemedText style={styles.label}>
                Select Your College *
              </ThemedText>
              <TouchableOpacity
                style={[
                  styles.collegeButton,
                  !selectedCollege && styles.collegeButtonEmpty,
                ]}
                onPress={() => setShowCollegeModal(true)}
                disabled={loading || loadingColleges}
              >
                <ThemedText
                  style={
                    selectedCollege
                      ? styles.collegeButtonText
                      : styles.collegeButtonPlaceholder
                  }
                >
                  {selectedCollege
                    ? selectedCollege.name
                    : "Tap to select your college"}
                </ThemedText>
                <IconSymbol
                  size={20}
                  name="chevron.down"
                  color={selectedCollege ? "#000" : "#C0C0C0"}
                />
              </TouchableOpacity>
            </View>

            {/* Name Input */}
            <View style={styles.inputContainer}>
              <ThemedText style={styles.label}>Full Name</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="Enter your name"
                placeholderTextColor="#C0C0C0"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                editable={!loading}
              />
            </View>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <ThemedText style={styles.label}>Email</ThemedText>
              <View style={styles.emailInputContainer}>
                <TextInput
                  style={styles.emailInput}
                  placeholder="username"
                  placeholderTextColor="#C0C0C0"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!loading}
                />
                <ThemedText style={styles.emailSuffix}>
                  {selectedCollege
                    ? selectedCollege.emailDomain
                    : "@college.edu"}
                </ThemedText>
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <ThemedText style={styles.label}>Password</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="Min. 6 characters"
                placeholderTextColor="#C0C0C0"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                editable={!loading}
              />
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <ThemedText style={styles.label}>Confirm Password</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="Confirm password"
                placeholderTextColor="#C0C0C0"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                editable={!loading}
              />
            </View>

            {/* Phone Input (Optional) */}
            <View style={styles.inputContainer}>
              <ThemedText style={styles.label}>
                Phone Number{" "}
                <ThemedText style={styles.optionalLabel}>(Optional)</ThemedText>
              </ThemedText>
              <TextInput
                style={styles.input}
                placeholder="e.g., +91 9876543210"
                placeholderTextColor="#999"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                editable={!loading}
              />
            </View>

            {/* Signup Button */}
            <TouchableOpacity
              style={[
                styles.signupButton,
                (loading || !selectedCollege) && styles.signupButtonDisabled,
              ]}
              onPress={handleSignup}
              disabled={loading || !selectedCollege}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText style={styles.signupButtonText}>
                  Create Account
                </ThemedText>
              )}
            </TouchableOpacity>

            {/* Terms */}
            <ThemedText style={styles.termsText}>
              By signing up, you agree to our{" "}
              <Link href="/(auth)/terms" asChild>
                <ThemedText style={styles.termsLink}>Terms</ThemedText>
              </Link>{" "}
              and{" "}
              <Link href="/(auth)/privacy" asChild>
                <ThemedText style={styles.termsLink}>Privacy</ThemedText>
              </Link>
            </ThemedText>

            {/* Login Link */}
            <View style={styles.loginContainer}>
              <ThemedText style={styles.loginText}>
                Have an account?{" "}
              </ThemedText>
              <Link href="/(auth)/login" asChild>
                <TouchableOpacity disabled={loading}>
                  <ThemedText style={styles.loginLink}>Sign In</ThemedText>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* College Selection Modal */}
      <Modal
        visible={showCollegeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCollegeModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>
                Select Your College
              </ThemedText>
              <TouchableOpacity
                onPress={() => setShowCollegeModal(false)}
                style={styles.modalCloseButton}
              >
                <IconSymbol size={24} name="chevron.left" color="#000" />
              </TouchableOpacity>
            </View>

            {loadingColleges ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#000" />
              </View>
            ) : (
              <FlatList
                data={colleges}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.collegeItem,
                      selectedCollege?._id === item._id &&
                        styles.collegeItemSelected,
                    ]}
                    onPress={() => {
                      setSelectedCollege(item);
                      setShowCollegeModal(false);
                    }}
                  >
                    <View style={styles.collegeItemContent}>
                      <ThemedText style={styles.collegeItemName}>
                        {item.name}
                      </ThemedText>
                      <ThemedText style={styles.collegeItemDomain}>
                        {item.emailDomain}
                      </ThemedText>
                    </View>
                    {selectedCollege?._id === item._id && (
                      <IconSymbol
                        size={20}
                        name="checkmark.circle"
                        color="#000"
                      />
                    )}
                  </TouchableOpacity>
                )}
                scrollEnabled
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  auroraContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "50%",
    overflow: "hidden",
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  header: {
    alignItems: "center",
    marginBottom: 48,
  },
  logoContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#6200EE22",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: "#FFFFFF",
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    letterSpacing: 0.3,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    marginBottom: 8,
    color: "rgba(255, 255, 255, 0.9)",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  optionalLabel: {
    fontSize: 9,
    fontWeight: "400",
    color: "#999999",
    letterSpacing: 0.8,
  },
  collegeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 2,
  },
  collegeButtonEmpty: {
    borderColor: "#D0D0D0",
  },
  collegeButtonText: {
    fontSize: 16,
    color: "#FFFFFF",
    flex: 1,
  },
  collegeButtonPlaceholder: {
    fontSize: 16,
    color: "#C0C0C0",
    flex: 1,
  },
  emailInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 2,
  },
  emailInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: "#FFFFFF",
  },
  emailSuffix: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
  },
  input: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    fontSize: 16,
    color: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 2,
  },
  signupButton: {
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  signupButtonDisabled: {
    opacity: 0.5,
  },
  signupButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
    letterSpacing: 0.5,
  },
  termsText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.7)",
    textAlign: "center",
    marginBottom: 24,
  },
  termsLink: {
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "500",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  loginText: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
  },
  loginLink: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "600",
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: "80%",
    paddingTop: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#F0F0F0",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
    letterSpacing: -0.2,
  },
  modalCloseButton: {
    padding: 4,
  },
  loadingContainer: {
    height: 200,
    justifyContent: "center",
    alignItems: "center",
  },
  collegeItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#F5F5F5",
  },
  collegeItemSelected: {
    backgroundColor: "#FAFAFA",
  },
  collegeItemContent: {
    flex: 1,
  },
  collegeItemName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 2,
  },
  collegeItemDomain: {
    fontSize: 12,
    color: "#999999",
  },
});
