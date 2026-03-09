import { IconSymbol, type IconSymbolName } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface AuthRequiredPromptProps {
  title?: string;
  message?: string;
  icon?: IconSymbolName;
}

export function AuthRequiredPrompt({
  title = "Sign in Required",
  message = "Please sign in to access this feature and unlock the full Thriftz experience.",
  icon = "person.circle.fill",
}: AuthRequiredPromptProps) {
  const { colors, isDark } = useTheme();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Icon */}
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: isDark
                ? `${colors.tint}20`
                : `${colors.tint}15`,
            },
          ]}
        >
          <IconSymbol name={icon} size={64} color={colors.tint} />
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

        {/* Message */}
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          {/* Sign Up Button */}
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push("/(auth)/signup")}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[colors.tint, `${colors.tint}CC`]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientButton}
            >
              <Text style={styles.primaryButtonText}>Create Account</Text>
              <IconSymbol name="chevron.right" size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>

          {/* Log In Button */}
          <TouchableOpacity
            style={[
              styles.secondaryButton,
              {
                backgroundColor: isDark
                  ? `${colors.tint}15`
                  : `${colors.tint}10`,
                borderColor: colors.border,
              },
            ]}
            onPress={() => router.push("/(auth)/login")}
            activeOpacity={0.7}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.tint }]}>
              Log In
            </Text>
          </TouchableOpacity>
        </View>

        {/* Continue as Guest */}
        <TouchableOpacity
          style={styles.guestButton}
          onPress={() => router.back()}
          activeOpacity={0.6}
        >
          <Text style={[styles.guestButtonText, { color: colors.textSecondary }]}>
            Continue browsing as guest
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  content: {
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  buttonContainer: {
    width: "100%",
    gap: 12,
  },
  primaryButton: {
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
  },
  gradientButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 8,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  secondaryButton: {
    width: "100%",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: "600",
  },
  guestButton: {
    marginTop: 20,
    paddingVertical: 12,
  },
  guestButtonText: {
    fontSize: 15,
    textAlign: "center",
  },
});
