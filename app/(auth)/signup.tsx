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
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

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
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Logo/Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <IconSymbol size={40} name="storefront.fill" color="#000" />
          </View>
          <ThemedText style={styles.title}>Create Account</ThemedText>
          <ThemedText style={styles.subtitle}>Join Thriftz today</ThemedText>
        </View>

        {/* College Selection */}
        <View style={styles.inputContainer}>
          <ThemedText style={styles.label}>Select Your College *</ThemedText>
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
              color={selectedCollege ? "#000" : "#999"}
            />
          </TouchableOpacity>
        </View>

        {/* Name Input */}
        <View style={styles.inputContainer}>
          <ThemedText style={styles.label}>Full Name</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            placeholderTextColor="#999"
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
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
            />
            <ThemedText style={styles.emailSuffix}>
              {selectedCollege ? selectedCollege.emailDomain : "@college.edu"}
            </ThemedText>
          </View>
        </View>

        {/* Password Input */}
        <View style={styles.inputContainer}>
          <ThemedText style={styles.label}>Password</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="Min. 6 characters"
            placeholderTextColor="#999"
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
            placeholderTextColor="#999"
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
          <ThemedText style={styles.loginText}>Have an account? </ThemedText>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity disabled={loading}>
              <ThemedText style={styles.loginLink}>Sign In</ThemedText>
            </TouchableOpacity>
          </Link>
        </View>
      </View>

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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 16,
  },
  logoContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#f5f5f5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: "#666",
  },
  inputContainer: {
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
    color: "#333",
  },
  optionalLabel: {
    fontSize: 11,
    fontWeight: "400",
    color: "#999",
  },
  collegeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "#f8f8f8",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  collegeButtonEmpty: {
    borderColor: "#ddd",
  },
  collegeButtonText: {
    fontSize: 13,
    color: "#000",
    flex: 1,
  },
  collegeButtonPlaceholder: {
    fontSize: 13,
    color: "#999",
    flex: 1,
  },
  emailInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  emailInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: "#000",
  },
  emailSuffix: {
    fontSize: 14,
    color: "#666",
  },
  input: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#f8f8f8",
    fontSize: 15,
    color: "#000",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  signupButton: {
    paddingVertical: 12,
    borderRadius: 6,
    backgroundColor: "#000",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 8,
  },
  signupButtonDisabled: {
    opacity: 0.6,
  },
  signupButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },
  termsText: {
    fontSize: 11,
    color: "#666",
    textAlign: "center",
    marginBottom: 8,
  },
  termsLink: {
    color: "#000",
    fontWeight: "500",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  loginText: {
    fontSize: 12,
    color: "#666",
  },
  loginLink: {
    fontSize: 12,
    color: "#000",
    fontWeight: "600",
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: "80%",
    paddingTop: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  modalTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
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
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
  },
  collegeItemSelected: {
    backgroundColor: "#f9f9f9",
  },
  collegeItemContent: {
    flex: 1,
  },
  collegeItemName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#000",
    marginBottom: 2,
  },
  collegeItemDomain: {
    fontSize: 11,
    color: "#999",
  },
});
