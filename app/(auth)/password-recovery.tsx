import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { ThemedText } from "@/components/themed-text";
import { Link, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Image, KeyboardAvoidingView, Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import { Linking } from "react-native";

export default function PasswordRecoveryScreen() {
  const { alert: showAlert } = useCustomshowAlert();
  const [loading, setLoading] = useState(false);
  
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

  const handleEmailPress = async () => {
    setLoading(true);
    try {
      const email = 'support@thriftz.in';
      const subject = 'Password Recovery Request';
      const body = 'Hello Thriftz Team,\n\nI need help recovering my password. My registered email is: [Your Email Address]\n\nThank you!';
      
      const mailUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      
      // Check if device can handle email
      const supported = await Linking.canOpenURL(mailUrl);
      
      if (supported) {
        await Linking.openURL(mailUrl);
      } else {
        showAlert(
          "Email Not Available",
          "Please send an email to support@thriftz.in with your password recovery request."
        );
      }
    } catch (error) {
      showAlert(
        "Error",
        "Unable to open email app. Please send an email to support@thriftz.in"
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
            <ThemedText style={styles.title}>Password Recovery</ThemedText>
            <ThemedText style={styles.subtitle}>We'll help you get back in</ThemedText>
          </Animated.View>
        </View>

        {/* Recovery Info */}
        <View style={styles.recoveryContainer}>
          <View style={styles.infoBox}>
            <ThemedText style={styles.infoTitle}>Need Help?</ThemedText>
            <ThemedText style={styles.infoText}>
              Drop us an email at our support address and we'll help you recover your account.
            </ThemedText>
            <ThemedText style={styles.timelineText}>
              ⏰ Issues are typically resolved within 24-48 hours
            </ThemedText>
          </View>

          {/* Email Button */}
          <TouchableOpacity
            style={styles.emailButton}
            onPress={handleEmailPress}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <ThemedText style={styles.emailButtonText}>📧 Email Support</ThemedText>
                <ThemedText style={styles.emailAddress}>support@thriftz.in</ThemedText>
              </>
            )}
          </TouchableOpacity>

          {/* Additional Info */}
          <View style={styles.additionalInfo}>
            <ThemedText style={styles.additionalInfoText}>
              Please include:
            </ThemedText>
            <ThemedText style={styles.bulletPoint}>• Your registered email address</ThemedText>
            <ThemedText style={styles.bulletPoint}>• Brief description of the issue</ThemedText>
            <ThemedText style={styles.bulletPoint}>• Any relevant account details</ThemedText>
          </View>
        </View>

        {/* Back to Login */}
        <View style={styles.backContainer}>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity disabled={loading}>
              <ThemedText style={styles.backLink}>← Back to Login</ThemedText>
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
    justifyContent: "center",
    paddingBottom: 80,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
    paddingTop: 20,
  },
  logoContainer: {
    marginBottom: 24,
  },
  logo: {
    width: 100,
    height: 100,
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
  recoveryContainer: {
    marginBottom: 40,
  },
  infoBox: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 12,
    textAlign: "center",
  },
  infoText: {
    fontSize: 15,
    color: "#666",
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 16,
  },
  timelineText: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "500",
    textAlign: "center",
  },
  emailButton: {
    backgroundColor: "#1a1a1a",
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  emailButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  emailAddress: {
    color: "#fff",
    fontSize: 14,
    opacity: 0.8,
  },
  additionalInfo: {
    backgroundColor: "#f8f9fa",
    padding: 20,
    borderRadius: 12,
  },
  additionalInfoText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 12,
  },
  bulletPoint: {
    fontSize: 14,
    color: "#666",
    marginBottom: 6,
    paddingLeft: 8,
  },
  backContainer: {
    alignItems: "center",
  },
  backLink: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
  },
});
