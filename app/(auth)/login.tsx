import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { sanityClient } from "@/lib/sanity";
import { Link, router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      // Check if email is a full email or just username
      let loginEmail = email;

      if (!email.includes("@")) {
        // Email is just a username, need to find college and construct full email
        const collegeQuery = `*[_type == "college" && emailDomain == $emailDomain][0] {
          _id,
          name,
          emailDomain
        }`;

        // Extract domain from username (assuming format: username@example.com or just username)
        // If no @, we need to check all colleges and find which one the user belongs to
        // For now, we'll fetch all colleges and try to find a match
        const allCollegesQuery = `*[_type == "college" && isActive == true] {
          _id,
          name,
          emailDomain
        }`;

        const colleges = await sanityClient.fetch(allCollegesQuery);

        if (colleges.length === 0) {
          Alert.alert("Error", "No colleges found");
          setLoading(false);
          return;
        }

        // Try each college's email domain
        let collegeFound = false;
        let foundCollege = null;

        for (const college of colleges) {
          loginEmail = `${email}${college.emailDomain}`;
          try {
            // Try to sign in with this email
            await signIn(loginEmail, password);
            collegeFound = true;
            foundCollege = college;
            break;
          } catch (error) {
            // Continue to next college
            continue;
          }
        }

        if (!collegeFound) {
          Alert.alert("Login Failed", "Invalid email or password");
          setLoading(false);
          return;
        }
      } else {
        // Email is already full email format
        try {
          await signIn(loginEmail, password);
        } catch (error) {
          Alert.alert(
            "Login Failed",
            error instanceof Error
              ? error.message
              : "Invalid email or password",
          );
          setLoading(false);
          return;
        }
      }

      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert(
        "Login Failed",
        error instanceof Error ? error.message : "Please try again",
      );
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
          <ThemedText style={styles.title}>Welcome Back</ThemedText>
          <ThemedText style={styles.subtitle}>Sign in to Thriftz</ThemedText>
        </View>

        {/* Email Input */}
        <View style={styles.inputContainer}>
          <ThemedText style={styles.label}>Email</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="Enter your full email or username"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!loading}
          />
        </View>

        {/* Password Input */}
        <View style={styles.inputContainer}>
          <ThemedText style={styles.label}>Password</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="Enter password"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />
        </View>

        {/* Forgot Password */}
        <TouchableOpacity style={styles.forgotPassword}>
          <ThemedText style={styles.forgotPasswordText}>
            Forgot Password?
          </ThemedText>
        </TouchableOpacity>

        {/* Login Button */}
        <TouchableOpacity
          style={[styles.loginButton, loading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <ThemedText style={styles.loginButtonText}>Sign In</ThemedText>
          )}
        </TouchableOpacity>

        {/* Sign Up Link */}
        <View style={styles.signupContainer}>
          <ThemedText style={styles.signupText}>
            Don't have an account?{" "}
          </ThemedText>
          <Link href="/(auth)/signup" asChild>
            <TouchableOpacity disabled={loading}>
              <ThemedText style={styles.signupLink}>Create Account</ThemedText>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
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
  inputContainer: {
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
    color: "#333",
  },
  input: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "#f8f8f8",
    fontSize: 13,
    color: "#000",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 12,
  },
  forgotPasswordText: {
    fontSize: 12,
    color: "#000",
    fontWeight: "500",
  },
  loginButton: {
    paddingVertical: 12,
    borderRadius: 6,
    backgroundColor: "#000",
    alignItems: "center",
    marginBottom: 8,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },
  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  signupText: {
    fontSize: 12,
    color: "#666",
  },
  signupLink: {
    fontSize: 12,
    color: "#000",
    fontWeight: "600",
  },
});
