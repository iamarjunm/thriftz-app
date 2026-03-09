import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { sanityClient } from "@/lib/sanity";
import { Link, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Dimensions,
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

interface College {
  _id: string;
  name: string;
  emailDomain: string;
  logo?: any;
}

export default function SignupScreen() {
  const { signUp } = useAuth();
  const router = useRouter();
  const { alert: showAlert } = useCustomAlert();

  // Get screen dimensions for responsive design
  const { width, height } = Dimensions.get("window");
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
  const modalMaxHeight = height * 0.8;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedCollege, setSelectedCollege] = useState<College | null>(null);
  const [colleges, setColleges] = useState<College[]>([]);
  const [showCollegeModal, setShowCollegeModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredColleges, setFilteredColleges] = useState(colleges);
  const [loading, setLoading] = useState(false);
  const [loadingColleges, setLoadingColleges] = useState(true);

  // Animation for logo
  const logoAnim = useState(new Animated.Value(0))[0];
  const titleAnim = useState(new Animated.Value(0))[0];

  // Liquid animation values
  const liquidAnim1 = useRef(new Animated.Value(0)).current;
  const liquidAnim2 = useRef(new Animated.Value(0)).current;
  const liquidAnim3 = useRef(new Animated.Value(0)).current;

  // Fetch colleges on mount
  // Filter colleges based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredColleges(colleges);
    } else {
      const filtered = colleges.filter(
        (college) =>
          college.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          college.emailDomain.toLowerCase().includes(searchQuery.toLowerCase()),
      );
      setFilteredColleges(filtered);
    }
  }, [searchQuery, colleges]);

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
        showAlert("Error", "Failed to load colleges");
      } finally {
        setLoadingColleges(false);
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
        ]),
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
        ]),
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
        ]),
      ).start();
    };

    animateLiquid();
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
      showAlert("Error", "Please select your college");
      return;
    }

    if (!name.trim()) {
      showAlert("Error", "Please enter your full name");
      return;
    }

    if (!email.trim()) {
      showAlert("Error", "Please enter your email (without domain)");
      return;
    }

    if (!password) {
      showAlert("Error", "Please enter a password");
      return;
    }

    if (!confirmPassword) {
      showAlert("Error", "Please confirm your password");
      return;
    }

    if (password !== confirmPassword) {
      showAlert("Error", "Passwords do not match");
      return;
    }

    if (password.length < 6) {
      showAlert("Error", "Password must be at least 6 characters");
      return;
    }

    if (!validateEmailDomain(email, selectedCollege)) {
      showAlert("Error", "Please enter a valid email for your college");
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

      console.log("✅ Signup completed successfully, redirecting to login...");
      showAlert("Account Created", "Your account has been created successfully. Please login with your new credentials.", [
        {
          text: "Login",
          onPress: () => router.replace("/(auth)/login"),
        },
      ]);
    } catch (error) {
      console.error("❌ Signup error caught:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Please try again";
      showAlert("Signup Failed", errorMessage);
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
              backgroundColor: "#5227FF",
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
              backgroundColor: "#FF9FFC",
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
              backgroundColor: "#B19EEF",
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
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: paddingHorizontal,
              paddingVertical: paddingVertical,
            },
          ]}
        >
          <View style={styles.content}>
            {/* Logo/Header */}
            <View style={styles.header}>
              <Animated.Image
                source={require("@/assets/images/thriftz.png")}
                style={[
                  styles.logo,
                  {
                    width: logoSize,
                    height: logoSize,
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
                resizeMode="contain"
              />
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
                <ThemedText style={[styles.title, { fontSize: titleFontSize }]}>
                  Create Account
                </ThemedText>
                <ThemedText
                  style={[styles.subtitle, { fontSize: subtitleFontSize }]}
                >
                  Join Thriftz and start saving
                </ThemedText>
              </Animated.View>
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
                  color={selectedCollege ? "#000" : "#999"}
                />
              </TouchableOpacity>
            </View>

            {/* Name Input */}
            <View style={styles.inputContainer}>
              <ThemedText style={styles.label}>Full Name</ThemedText>
              <TextInput
                style={[styles.input, { fontSize: inputFontSize }]}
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
                  style={[styles.emailInput, { fontSize: inputFontSize }]}
                  placeholder="username"
                  placeholderTextColor="#999"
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
                style={[styles.input, { fontSize: inputFontSize }]}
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
                style={[styles.input, { fontSize: inputFontSize }]}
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
                style={[styles.input, { fontSize: inputFontSize }]}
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
                <ThemedText
                  style={[
                    styles.signupButtonText,
                    { fontSize: buttonFontSize },
                  ]}
                >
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

          {/* College Selection Modal */}
          <Modal
            visible={showCollegeModal}
            transparent
            animationType="slide"
            onRequestClose={() => setShowCollegeModal(false)}
          >
            <View style={styles.modalContainer}>
              <View
                style={[styles.modalContent, { maxHeight: modalMaxHeight }]}
              >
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

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                  <IconSymbol
                    size={20}
                    name="magnifyingglass"
                    color="#666"
                    style={styles.searchIcon}
                  />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search college name or email domain..."
                    placeholderTextColor="#666"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  {searchQuery.length > 0 && (
                    <TouchableOpacity
                      onPress={() => setSearchQuery("")}
                      style={styles.clearButton}
                    >
                      <IconSymbol size={16} name="chevron.left" color="#666" />
                    </TouchableOpacity>
                  )}
                </View>

                {loadingColleges ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#000" />
                  </View>
                ) : (
                  <>
                    {filteredColleges.length === 0 && searchQuery.trim() ? (
                      <View style={styles.noResultsContainer}>
                        <IconSymbol
                          size={40}
                          name="house.fill"
                          color="#FF6B6B"
                        />
                        <ThemedText style={styles.noResultsText}>
                          Don't see your college?
                        </ThemedText>
                        <ThemedText style={styles.noResultsSubText}>
                          Click here to bring Thriftz on your campus
                        </ThemedText>
                        <Link href="/(auth)/request-college" asChild>
                          <TouchableOpacity
                            style={styles.requestButton}
                            onPress={() => setShowCollegeModal(false)}
                          >
                            <ThemedText style={styles.requestButtonText}>
                              Request Your College
                            </ThemedText>
                          </TouchableOpacity>
                        </Link>
                      </View>
                    ) : (
                      <FlatList
                        data={filteredColleges}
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
                              setSearchQuery("");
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
                        ListFooterComponent={
                          searchQuery.trim() && filteredColleges.length > 0 ? (
                            <View style={styles.footerRequestContainer}>
                              <ThemedText style={styles.footerText}>
                                Don't see your college?
                              </ThemedText>
                              <Link href="/(auth)/request-college" asChild>
                                <TouchableOpacity
                                  style={styles.footerRequestButton}
                                  onPress={() => setShowCollegeModal(false)}
                                >
                                  <ThemedText
                                    style={styles.footerRequestButtonText}
                                  >
                                    Request Your College
                                  </ThemedText>
                                </TouchableOpacity>
                              </Link>
                            </View>
                          ) : null
                        }
                      />
                    )}
                  </>
                )}
              </View>
            </View>
          </Modal>
        </ScrollView>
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
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  liquidBlob: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    filter: "blur(40px)",
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 32,
    paddingVertical: 40,
    paddingBottom: 80,
  },
  content: {
    justifyContent: "center",
    minHeight: "100%",
  },
  header: {
    alignItems: "center",
    marginBottom: 32,
    paddingTop: 20,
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
    fontFamily: Platform.OS === "ios" ? "San Francisco" : "Roboto",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
    fontFamily: Platform.OS === "ios" ? "San Francisco" : "Roboto",
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
    fontFamily: Platform.OS === "ios" ? "San Francisco" : "Roboto",
  },
  optionalLabel: {
    fontSize: 12,
    fontWeight: "400",
    color: "#999",
    fontFamily: Platform.OS === "ios" ? "San Francisco" : "Roboto",
  },
  collegeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#fff",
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
  collegeButtonEmpty: {
    borderColor: "#e5e5e5",
  },
  collegeButtonText: {
    fontSize: 16,
    color: "#1a1a1a",
    flex: 1,
    fontFamily: Platform.OS === "ios" ? "San Francisco" : "Roboto",
  },
  collegeButtonPlaceholder: {
    fontSize: 16,
    color: "#999",
    flex: 1,
    fontFamily: Platform.OS === "ios" ? "San Francisco" : "Roboto",
  },
  emailInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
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
  emailInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: "#1a1a1a",
    fontFamily: Platform.OS === "ios" ? "San Francisco" : "Roboto",
  },
  emailSuffix: {
    fontSize: 14,
    color: "#666",
    fontFamily: Platform.OS === "ios" ? "San Francisco" : "Roboto",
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
    fontFamily: Platform.OS === "ios" ? "San Francisco" : "Roboto",
  },
  signupButton: {
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#1a1a1a",
    alignItems: "center",
    marginTop: 8,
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
  signupButtonDisabled: {
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
  signupButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    fontFamily: Platform.OS === "ios" ? "San Francisco" : "Roboto",
  },
  termsText: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 18,
  },
  termsLink: {
    color: "#007AFF",
    fontWeight: "500",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  loginText: {
    fontSize: 14,
    color: "#666",
  },
  loginLink: {
    fontSize: 14,
    color: "#007AFF",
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
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    marginVertical: 16,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: "#333",
  },
  clearButton: {
    padding: 4,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginTop: 16,
    textAlign: "center",
  },
  noResultsSubText: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
    textAlign: "center",
    marginBottom: 24,
  },
  requestButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  requestButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  footerRequestContainer: {
    padding: 20,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  footerText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  footerRequestButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  footerRequestButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1a1a1a",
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
    paddingVertical: 16,
    paddingHorizontal: 20,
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
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  collegeItemDomain: {
    fontSize: 13,
    color: "#999",
  },
});
