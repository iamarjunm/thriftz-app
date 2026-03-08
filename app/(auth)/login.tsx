import { ThemedText } from "@/components/themed-text";
import { SuccessModal } from "@/components/ui/SuccessModal";
import { useAuth } from "@/contexts/AuthContext";
import { sanityClient } from "@/lib/sanity";
import { Link, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [detectedCollege, setDetectedCollege] = useState<any>(null);
  const [showCollegeDialog, setShowCollegeDialog] = useState(false);
  const [colleges, setColleges] = useState<any[]>([]);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [messageTimer, setMessageTimer] = useState<any>(null);

  // Custom Modal States
  const [modalConfig, setModalConfig] = useState({
    visible: false,
    title: "",
    message: "",
    isError: false,
  });

  const { signIn, signInAnonymously } = useAuth();

  // Get screen dimensions for responsive design
  const { width, height } = Dimensions.get('window');
  const isSmallScreen = width < 375; // iPhone SE size
  const isLargeScreen = width > 414; // iPhone Plus/Pro Max size
  const aspectRatio = height / width;
  const isTallScreen = aspectRatio > 2.0; // Modern tall phones

  // Responsive sizing
  const logoSize = isSmallScreen ? 80 : isLargeScreen ? 120 : 100;
  const titleFontSize = isSmallScreen ? 24 : isLargeScreen ? 32 : 28;
  const subtitleFontSize = isSmallScreen ? 14 : isLargeScreen ? 18 : 16;
  const inputFontSize = isSmallScreen ? 14 : isLargeScreen ? 18 : 16;
  const buttonFontSize = isSmallScreen ? 14 : isLargeScreen ? 18 : 16;
  const paddingHorizontal = isSmallScreen ? 20 : isLargeScreen ? 40 : 32;
  const paddingVertical = isSmallScreen ? 20 : isLargeScreen ? 60 : 40;


  // Animation for logo
  const logoAnim = useState(new Animated.Value(0))[0];
  const titleAnim = useState(new Animated.Value(0))[0];

  // Random messages for college detection
  const collegeMessages = [
    "Welcome back to [College Name]! Ready to save some money?",
    "Hey [College Name] student! Great deals await you!",
    "[College Name] crew! Your thrift journey starts here!",
    "What's popping at [College Name] today?",
    "[College Name] fam! Time to thrift like a boss!",
    "Elevate your style at [College Name]!",
    "[College Name] genius! Your wallet will thank you!",
    "[College Name] crew! New arrivals just for you!",
    "Welcome back to [College Name]! Ready to save some money?"
  ];

  // Liquid animation values
  const liquidAnim1 = useRef(new Animated.Value(0)).current;
  const liquidAnim2 = useRef(new Animated.Value(0)).current;
  const liquidAnim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fetch colleges from Sanity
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
      }
    };
    fetchColleges();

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

  // Timer effect for cycling messages
  useEffect(() => {
    if (showCollegeDialog && detectedCollege && !detectedCollege.isGmail) {
      // Clear any existing timer
      if (messageTimer) {
        clearTimeout(messageTimer);
      }

      // Set new timer to cycle messages every 5 seconds
      const timer = setTimeout(() => {
        setCurrentMessageIndex((prevIndex) => (prevIndex + 1) % collegeMessages.length);
      }, 5000);

      setMessageTimer(timer);

      return () => {
        if (timer) {
          clearTimeout(timer);
        }
      };
    } else {
      // Clear timer when dialog is hidden
      if (messageTimer) {
        clearTimeout(messageTimer);
        setMessageTimer(null);
      }
    }
  }, [showCollegeDialog, detectedCollege, currentMessageIndex]);

  // Handle email change to detect college
  const handleEmailChange = (text: string) => {
    setEmail(text);

    // Check if email contains @ symbol
    if (text.includes('@')) {
      const domain = text.substring(text.indexOf('@'));

      // Special case for Gmail
      if (domain === '@gmail.com') {
        setDetectedCollege({ name: 'Gmail', isGmail: true });
        setShowCollegeDialog(true);
        return;
      }

      const college = colleges.find(c => c.emailDomain === domain);

      if (college) {
        setDetectedCollege({ ...college, isGmail: false });
        setShowCollegeDialog(true);
        // Reset to random message index when college is detected
        setCurrentMessageIndex(Math.floor(Math.random() * collegeMessages.length));
      } else {
        setDetectedCollege(null);
        setShowCollegeDialog(false);
      }
    } else {
      setDetectedCollege(null);
      setShowCollegeDialog(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setModalConfig({
        visible: true,
        title: "Error",
        message: "Please fill in all fields",
        isError: true,
      });
      return;
    }

    // Validate that email contains @ symbol
    if (!email.includes('@')) {
      setModalConfig({
        visible: true,
        title: "Error",
        message: "Please enter your full email address (including @domain)",
        isError: true,
      });
      return;
    }

    setLoading(true);
    try {
      // Use the full email as entered
      let loginEmail = email;

      console.log("Login button pressed with:", {
        email: loginEmail,
        password: "***",
      });

      await signIn(loginEmail, password);
      router.replace("/(tabs)");
    } catch (error) {
      setModalConfig({
        visible: true,
        title: "Login Failed",
        message: error instanceof Error ? error.message : "Please try again",
        isError: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setLoading(true);
    try {
      await signInAnonymously();
      router.replace("/(tabs)");
    } catch (error) {
      setModalConfig({
        visible: true,
        title: "Guest Login Failed",
        message: error instanceof Error ? error.message : "Please try again",
        isError: true,
      });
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
                source={require("@/assets/thriftz.png")}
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

            {/* College Detection Dialog - Positioned above email field */}
            {showCollegeDialog && detectedCollege && (
              <View style={styles.collegeDialogAboveField}>
                <View style={styles.dialogArrow}></View>
                <ThemedText style={styles.collegeDialogText}>
                  {detectedCollege.isGmail
                    ? "Bonjour! Login with your college email ID to experience Thriftz for Campus"
                    : collegeMessages[currentMessageIndex].replace('[College Name]', detectedCollege.name)
                  }
                </ThemedText>
              </View>
            )}

            <TextInput
              style={styles.input}
              placeholder="Enter your full email address"
              placeholderTextColor="#999"
              value={email}
              onChangeText={handleEmailChange}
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
          <View style={styles.forgotPasswordContainer}>
            <Link href="/(auth)/password-recovery" asChild>
              <TouchableOpacity disabled={loading}>
                <ThemedText style={styles.forgotPasswordLink}>Forgot Password?</ThemedText>
              </TouchableOpacity>
            </Link>
          </View>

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

          {/* Guest Login */}
          <TouchableOpacity
            style={styles.guestButton}
            onPress={handleGuestLogin}
            disabled={loading}
          >
            <ThemedText style={styles.guestButtonText}>View as Guest</ThemedText>
          </TouchableOpacity>
        </View>

        <SuccessModal
          visible={modalConfig.visible}
          title={modalConfig.title}
          message={modalConfig.message}
          isError={modalConfig.isError}
          primaryActionLabel="OK"
          onPrimaryAction={() => setModalConfig({ ...modalConfig, visible: false })}
        />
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
  logo: {
    width: 100,
    height: 100,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 8,
    textAlign: "center",
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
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
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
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
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "500",
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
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
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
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
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  signupLink: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "600",
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  guestButton: {
    marginTop: 24,
    alignItems: "center",
  },
  guestButtonText: {
    fontSize: 15,
    color: "#666",
    fontWeight: "500",
    textDecorationLine: "underline",
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  forgotPasswordContainer: {
    alignItems: "flex-end",
    marginBottom: 20,
  },
  forgotPasswordLink: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "500",
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  collegeDialog: {
    backgroundColor: "#1a1a1a",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    marginBottom: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    alignSelf: "center",
  },
  collegeDialogAboveField: {
    backgroundColor: "#F8F6FF",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    position: "relative",
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "rgba(138, 43, 226, 0.1)",
  },
  dialogArrow: {
    position: "absolute",
    bottom: -6,
    left: 20,
    width: 12,
    height: 12,
    backgroundColor: "#F8F6FF",
    transform: [{ rotate: "45deg" }],
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "rgba(138, 43, 226, 0.1)",
  },
  collegeDialogText: {
    color: "#4A148C",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
});
