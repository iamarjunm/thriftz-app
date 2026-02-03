import { ThemedText } from "@/components/themed-text";
import { useAuth } from "@/contexts/AuthContext";
import { sanityClient } from "@/lib/sanity";
import { Link, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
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
  
  // Animation for logo
  const logoAnim = useState(new Animated.Value(0))[0];
  const titleAnim = useState(new Animated.Value(0))[0];
  
  // Liquid animation values
  const liquidAnim1 = useRef(new Animated.Value(0)).current;
  const liquidAnim2 = useRef(new Animated.Value(0)).current;
  const liquidAnim3 = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    // Logo animation
    Animated.timing(logoAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
    
    // Title animation (slightly delayed)
    Animated.timing(titleAnim, {
      toValue: 1,
      duration: 600,
      delay: 300,
      useNativeDriver: true,
    }).start();
    
    // Liquid background animations
    const animateLiquid = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(liquidAnim1, {
            toValue: 1,
            duration: 8000,
            useNativeDriver: true,
          }),
          Animated.timing(liquidAnim1, {
            toValue: 0,
            duration: 8000,
            useNativeDriver: true,
          }),
        ])
      ).start();
      
      Animated.loop(
        Animated.sequence([
          Animated.timing(liquidAnim2, {
            toValue: 1,
            duration: 10000,
            useNativeDriver: true,
          }),
          Animated.timing(liquidAnim2, {
            toValue: 0,
            duration: 10000,
            useNativeDriver: true,
          }),
        ])
      ).start();
      
      Animated.loop(
        Animated.sequence([
          Animated.timing(liquidAnim3, {
            toValue: 1,
            duration: 12000,
            useNativeDriver: true,
          }),
          Animated.timing(liquidAnim3, {
            toValue: 0,
            duration: 12000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };
    
    animateLiquid();
  }, []);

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
    <View style={styles.container}>
      {/* Liquid Background */}
      <View style={styles.liquidBackground}>
        <Animated.View
          style={[
            styles.liquidBlob,
            {
              backgroundColor: '#5227FF',
              opacity: 0.3,
              transform: [
                {
                  translateX: liquidAnim1.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-100, 100],
                  }),
                },
                {
                  translateY: liquidAnim1.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-50, 50],
                  }),
                },
                {
                  scale: liquidAnim1.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [1, 1.2, 1],
                  }),
                },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.liquidBlob,
            {
              backgroundColor: '#FF9FFC',
              opacity: 0.25,
              transform: [
                {
                  translateX: liquidAnim2.interpolate({
                    inputRange: [0, 1],
                    outputRange: [80, -80],
                  }),
                },
                {
                  translateY: liquidAnim2.interpolate({
                    inputRange: [0, 1],
                    outputRange: [60, -60],
                  }),
                },
                {
                  scale: liquidAnim2.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.8, 1.1, 0.8],
                  }),
                },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.liquidBlob,
            {
              backgroundColor: '#B19EEF',
              opacity: 0.2,
              transform: [
                {
                  translateX: liquidAnim3.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-60, 60],
                  }),
                },
                {
                  translateY: liquidAnim3.interpolate({
                    inputRange: [0, 1],
                    outputRange: [80, -80],
                  }),
                },
                {
                  scale: liquidAnim3.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [1.1, 0.9, 1.1],
                  }),
                },
              ],
            },
          ]}
        />
      </View>
      
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardContainer}
      >
      <View style={styles.content}>
        {/* Logo/Header */}
        <View style={styles.header}>
          <Animated.View 
            style={[
              styles.logoContainer,
              {
                opacity: logoAnim,
                transform: [
                  {
                    scale: logoAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.8, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <Image 
              source={require("@/assets/images/thriftz.png")} 
              style={styles.logo}
              resizeMode="contain"
            />
          </Animated.View>
          <Animated.View 
            style={{
              opacity: titleAnim,
              transform: [
                {
                  translateY: titleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            }}
          >
            <ThemedText style={styles.title}>Welcome Back</ThemedText>
            <ThemedText style={styles.subtitle}>Sign in to your account</ThemedText>
          </Animated.View>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fafafa",
  },
  liquidBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  liquidBlob: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    filter: 'blur(40px)',
  },
  keyboardContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    paddingVertical: 40,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  logo: {
    width: 80,
    height: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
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
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  input: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#fff",
    fontSize: 16,
    color: "#1a1a1a",
    borderWidth: 1,
    borderColor: "#e5e5e5",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "500",
  },
  loginButton: {
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#1a1a1a",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonDisabled: {
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  signupText: {
    fontSize: 14,
    color: "#666",
  },
  signupLink: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "600",
  },
});
