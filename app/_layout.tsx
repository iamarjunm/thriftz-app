// app/_layout.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from "@react-navigation/native";
import { Stack, router, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { Text } from "react-native";
import "react-native-reanimated";

import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { CustomAlertProvider } from "@/contexts/CustomAlertContext";
import {
    ThemeProvider as CustomThemeProvider,
    useTheme,
} from "@/contexts/ThemeContext";
import { UnreadMessagesProvider } from "@/contexts/UnreadMessagesContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import LoadingScreen from "./loading";

export const unstable_settings = {
  anchor: "(tabs)",
};

function RootLayoutNav() {
  const { user, loading, signOut } = useAuth();
  const segments = useSegments();
  const { theme, colors } = useTheme();
  const [isReady, setIsReady] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const guestAuthTransitionRef = useRef(false);

  // Register and handle push notifications globally for authenticated users
  const { devicePushToken } = usePushNotifications();

  // Check if onboarding is completed
  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const hasCompletedOnboarding = await AsyncStorage.getItem(
          "@hasCompletedOnboarding",
        );
        setShowOnboarding(hasCompletedOnboarding !== "true");
      } catch (error) {
        console.error("Error checking onboarding status:", error);
        setShowOnboarding(true);
      } finally {
        setIsReady(true);
      }
    };

    checkOnboardingStatus();
  }, []);

  useEffect(() => {
    if (loading || !isReady) return;

    // If onboarding should be shown, don't do any routing
    if (showOnboarding) {
      return;
    }

    const inAuthGroup = segments[0] === "(auth)";
    const isGuestUser = Boolean(user?.isAnonymous);

    // If guest user opens login/signup, end guest session first and stay on auth flow.
    if (isGuestUser && inAuthGroup) {
      if (guestAuthTransitionRef.current) return;
      guestAuthTransitionRef.current = true;
      signOut().catch((error) => {
        console.error("Failed to sign out guest session:", error);
      }).finally(() => {
        guestAuthTransitionRef.current = false;
      });
      return;
    }

    if (!user && !inAuthGroup) {
      // Redirect to login if not authenticated and not in auth group
      router.replace("/(auth)/login");
    } else if (user && !isGuestUser && inAuthGroup) {
      // Redirect to tabs if authenticated and in auth group
      router.replace("/(tabs)");
    }
  }, [user, loading, segments, isReady, showOnboarding, signOut]);

  // Apply global default text color so plain `Text` components follow theme
  useEffect(() => {
    const TextAny = Text as any;
    TextAny.defaultProps = TextAny.defaultProps || {};
    const existingStyle = TextAny.defaultProps.style;
    // Prepend theme color so component-level styles can override when needed
    TextAny.defaultProps.style = [
      { color: colors.text },
      ...(Array.isArray(existingStyle)
        ? existingStyle
        : existingStyle
          ? [existingStyle]
          : []),
    ];
  }, [colors.text]);

  // Show loading screen while checking auth and onboarding status
  if (loading || !isReady) {
    return <LoadingScreen />;
  }

  // Show onboarding if needed
  if (showOnboarding) {
    return <OnboardingFlow onComplete={() => setShowOnboarding(false)} />;
  }

  // Enforce brand colors in navigation theme (safe access to base themes)
  const baseNavTheme = theme === "dark" ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...baseNavTheme,
    colors: {
      ...(baseNavTheme?.colors ?? {}),
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      primary: colors.tint,
      notification: colors.highlight,
    },
  };

  return (
    <ThemeProvider value={navTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", title: "Modal" }}
        />
      </Stack>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <CustomThemeProvider>
      <AuthProvider>
        <CustomAlertProvider>
          <CartProvider>
            <WishlistProvider>
              <UnreadMessagesProvider>
                <RootLayoutNav />
              </UnreadMessagesProvider>
            </WishlistProvider>
          </CartProvider>
        </CustomAlertProvider>
      </AuthProvider>
    </CustomThemeProvider>
  );
}
