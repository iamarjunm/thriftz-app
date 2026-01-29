import { ThemedText } from "@/components/themed-text";
import type { IconSymbolName } from "@/components/ui/icon-symbol";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useProductListings } from "@/hooks/useProductListings";
import { useUserPurchases } from "@/hooks/useUserPurchases";
import { getUserProfile } from "@/lib/sanity";
import { resetOnboarding } from "@/utils/onboardingUtils";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { theme, themeMode, colors, isDark, setThemeMode } = useTheme();
  const [sanityName, setSanityName] = useState<string | null>(null);
  const [sanityPhone, setSanityPhone] = useState<string | null>(null);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);

  // Real-time data fetching
  const { purchases } = useUserPurchases(user?.uid);
  const { products: allProducts } = useProductListings();
  const products = allProducts.filter(
    (product: any) => product.seller?.uid === user?.uid,
  );

  useEffect(() => {
    let mounted = true;
    if (!user?.uid) {
      setSanityName(null);
      setProfileImageUrl(null);
      return;
    }
    getUserProfile(String(user.uid))
      .then((p: any) => {
        if (!mounted) return;
        setSanityName(p?.fullName ? String(p.fullName) : null);
        setProfileImageUrl(
          p?.profileImageUrl ? String(p.profileImageUrl) : null,
        );
      })
      .catch(() => {
        if (!mounted) return;
        setSanityName(null);
        setProfileImageUrl(null);
      });
    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const handleResetOnboarding = async () => {
    Alert.alert(
      "Reset Onboarding",
      "This will show the onboarding screens again when you restart the app. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          onPress: async () => {
            await resetOnboarding();
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <View style={styles.profileHeader}>
          {profileImageUrl ? (
            <Image
              source={{ uri: profileImageUrl }}
              style={styles.avatarLarge}
            />
          ) : (
            <View
              style={[
                styles.avatarLarge,
                { backgroundColor: `${colors.tint}20` },
              ]}
            >
              <IconSymbol
                size={64}
                name="person.circle.fill"
                color={colors.tint}
              />
            </View>
          )}
          <ThemedText
            type="title"
            style={[styles.name, { color: colors.text }]}
          >
            {sanityName || user?.displayName || "Guest User"}
          </ThemedText>
          <ThemedText style={[styles.email, { color: colors.textSecondary }]}>
            {user?.email || "Sign in to access your profile"}
          </ThemedText>

          {!user && (
            <TouchableOpacity
              style={[styles.signInButton, { backgroundColor: colors.tint }]}
              onPress={() => router.push("/(auth)/login")}
            >
              <ThemedText style={styles.signInButtonText}>Sign In</ThemedText>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={[styles.statsContainer, { backgroundColor: colors.card }]}>
        <StatCard
          icon="cart.fill"
          value={String(purchases?.length || 0)}
          label="Purchases"
        />
        <StatCard
          icon="tag.fill"
          value={String(products?.length || 0)}
          label="Listings"
        />
        <StatCard icon="star.fill" value="0" label="Reviews" />
      </View>

      {/* Start Mini Store Button */}
      <TouchableOpacity
        style={[styles.miniStoreButton, { backgroundColor: colors.tint }]}
        onPress={() => router.push("/start-mini-store")}
        activeOpacity={0.8}
      >
        <IconSymbol
          name="storefront.fill"
          size={20}
          color={isDark ? colors.text : "#FFFFFF"}
        />
        <ThemedText style={styles.miniStoreButtonText}>
          Start your own Ministore
        </ThemedText>
        <IconSymbol name="chevron.right" size={18} color="#FFFFFF" />
      </TouchableOpacity>

      <View
        style={[styles.menuSection, { backgroundColor: colors.background }]}
      >
        <ThemedText
          type="subtitle"
          style={[styles.sectionTitle, { color: colors.text }]}
        >
          Account
        </ThemedText>

        <MenuItem
          icon="person.fill"
          title="Edit Profile"
          subtitle="Update your personal information"
          onPress={() => router.push("/edit-profile")}
          themeMode={themeMode}
        />
        <MenuItem
          icon="bag.fill"
          title="My Orders"
          subtitle="View your purchase history"
          onPress={() => router.push("/my-orders")}
          themeMode={themeMode}
        />
        <MenuItem
          icon="list.bullet"
          title="My Listings"
          subtitle="Manage your active listings"
          onPress={() => router.push("/my-listings")}
          themeMode={themeMode}
        />
        <MenuItem
          icon="heart.fill"
          title="Favorites"
          subtitle="Items you've saved"
          onPress={() => router.push("/wishlist")}
          themeMode={themeMode}
        />
      </View>

      <View
        style={[styles.menuSection, { backgroundColor: colors.background }]}
      >
        <ThemedText
          type="subtitle"
          style={[styles.sectionTitle, { color: colors.text }]}
        >
          Appearance
        </ThemedText>

        {/* Theme Mode Selector */}
        <View
          style={[
            styles.themeSelector,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.themeModeButtons}>
            <TouchableOpacity
              style={[
                styles.themeModeButton,
                themeMode === "light" && { backgroundColor: colors.tint },
                { borderColor: colors.border },
              ]}
              onPress={() => setThemeMode("light")}
            >
              <IconSymbol
                size={20}
                name="sun.max.fill"
                color={
                  themeMode === "light"
                    ? isDark
                      ? colors.text
                      : colors.tint
                    : colors.textSecondary
                }
              />
              <ThemedText
                style={[
                  styles.themeModeText,
                  {
                    color:
                      themeMode === "light"
                        ? isDark
                          ? colors.text
                          : colors.tint
                        : colors.textSecondary,
                  },
                ]}
              >
                Light
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.themeModeButton,
                themeMode === "dark" && { backgroundColor: colors.tint },
                { borderColor: colors.border },
              ]}
              onPress={() => setThemeMode("dark")}
            >
              <IconSymbol
                size={20}
                name="moon.fill"
                color={
                  themeMode === "dark"
                    ? isDark
                      ? colors.text
                      : colors.tint
                    : colors.textSecondary
                }
              />
              <ThemedText
                style={[
                  styles.themeModeText,
                  {
                    color:
                      themeMode === "dark"
                        ? isDark
                          ? colors.text
                          : colors.tint
                        : colors.textSecondary,
                  },
                ]}
              >
                Dark
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.themeModeButton,
                themeMode === "auto" && { backgroundColor: colors.tint },
                { borderColor: colors.border },
              ]}
              onPress={() => setThemeMode("auto")}
            >
              <IconSymbol
                size={20}
                name="sparkles"
                color={
                  themeMode === "auto"
                    ? isDark
                      ? colors.text
                      : colors.tint
                    : colors.textSecondary
                }
              />
              <ThemedText
                style={[
                  styles.themeModeText,
                  {
                    color:
                      themeMode === "auto"
                        ? isDark
                          ? colors.text
                          : colors.tint
                        : colors.textSecondary,
                  },
                ]}
              >
                Auto
              </ThemedText>
            </TouchableOpacity>
          </View>
          <ThemedText
            style={[styles.themeDescription, { color: colors.textSecondary }]}
          >
            {themeMode === "auto"
              ? "Automatically switch between light and dark based on system settings"
              : `Using ${themeMode} theme`}
          </ThemedText>
        </View>
      </View>

      <View
        style={[styles.menuSection, { backgroundColor: colors.background }]}
      >
        <ThemedText
          type="subtitle"
          style={[styles.sectionTitle, { color: colors.text }]}
        >
          Support
        </ThemedText>

        <MenuItem
          icon="questionmark.circle.fill"
          title="Help & Support"
          subtitle="Contact us for help"
          onPress={() => router.push("/support" as any)}
          themeMode={themeMode}
        />
        <MenuItem
          icon="info.circle.fill"
          title="About Thriftz"
          subtitle="Learn more about our platform"
          onPress={() => router.push("/about-thriftz" as any)}
          themeMode={themeMode}
        />
      </View>

      <View
        style={[styles.menuSection, { backgroundColor: colors.background }]}
      >
        <ThemedText
          type="subtitle"
          style={[styles.sectionTitle, { color: colors.text }]}
        >
          Legal
        </ThemedText>

        <MenuItem
          icon="book.fill"
          title="Terms of Service"
          subtitle="Read our terms and conditions"
          onPress={() => router.push("/terms")}
          themeMode={themeMode}
        />
        <MenuItem
          icon="shield.fill"
          title="Privacy Policy"
          subtitle="How we handle your data"
          onPress={() => router.push("/privacy")}
        />
      </View>

      {/* Development Tools */}
      {__DEV__ && (
        <View
          style={[styles.menuSection, { backgroundColor: colors.background }]}
        >
          <ThemedText
            type="subtitle"
            style={[styles.sectionTitle, { color: colors.text }]}
          >
            Developer Tools
          </ThemedText>

          <MenuItem
            icon="sparkles"
            title="Reset Onboarding"
            subtitle="Show onboarding screens again on restart"
            onPress={handleResetOnboarding}
          />
        </View>
      )}

      {user && (
        <TouchableOpacity
          style={[
            styles.logoutButton,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={handleSignOut}
        >
          <IconSymbol
            size={20}
            name="arrow.right.square.fill"
            color={colors.danger}
          />
          <ThemedText style={[styles.logoutText, { color: colors.danger }]}>
            Sign Out
          </ThemedText>
        </TouchableOpacity>
      )}

      <View style={styles.footer}>
        <ThemedText
          style={[styles.footerText, { color: colors.textSecondary }]}
        >
          Version 1.0.0
        </ThemedText>
        <ThemedText
          style={[styles.footerText, { color: colors.textSecondary }]}
        >
          © 2025 Thriftz
        </ThemedText>
      </View>
    </ScrollView>
  );
}

function StatCard({
  icon,
  value,
  label,
}: {
  icon: IconSymbolName;
  value: string;
  label: string;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.statCard}>
      <IconSymbol size={28} name={icon} color={colors.tint} />
      <ThemedText
        type="title"
        style={[styles.statValue, { color: colors.text }]}
      >
        {value}
      </ThemedText>
      <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
        {label}
      </ThemedText>
    </View>
  );
}

function MenuItem({
  icon,
  title,
  subtitle,
  onPress,
  themeMode,
}: {
  icon: IconSymbolName;
  title: string;
  subtitle: string;
  onPress?: () => void;
  themeMode?: string;
}) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.menuItem,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
      onPress={onPress}
    >
      <View
        style={[
          styles.menuIconContainer,
          { backgroundColor: `${colors.tint}20` },
        ]}
      >
        <IconSymbol
          size={24}
          name={icon}
          color={themeMode === "dark" ? "#000000" : colors.tint}
        />
      </View>
      <View style={styles.menuContent}>
        <ThemedText type="defaultSemiBold" style={{ color: colors.text }}>
          {title}
        </ThemedText>
        <ThemedText
          style={[styles.menuSubtitle, { color: colors.textSecondary }]}
        >
          {subtitle}
        </ThemedText>
      </View>
      <IconSymbol size={20} name="chevron.right" color={colors.textSecondary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 80,
  },
  header: {
    // backgroundColor set dynamically
  },
  profileHeader: {
    alignItems: "center",
    paddingVertical: 40,
    paddingTop: 60,
    gap: 12,
  },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  name: {
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    marginBottom: 16,
  },
  signInButton: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
  },
  signInButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  statValue: {
    fontSize: 24,
  },
  statLabel: {
    fontSize: 12,
  },
  menuSection: {
    padding: 20,
    gap: 12,
    // backgroundColor set dynamically
  },
  sectionTitle: {
    marginBottom: 8,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    gap: 12,
    borderWidth: 1,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  menuContent: {
    flex: 1,
    gap: 4,
  },
  menuSubtitle: {
    fontSize: 13,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 20,
    marginVertical: 24,
    padding: 16,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 4,
  },
  footerText: {
    fontSize: 12,
  },
  // Theme Selector Styles
  themeSelector: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    gap: 16,
  },
  themeModeButtons: {
    flexDirection: "row",
    gap: 12,
  },
  themeModeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 2,
  },
  themeModeText: {
    fontSize: 14,
    fontWeight: "700",
  },
  themeDescription: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
  },
  // Mini Store Button Styles
  miniStoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  miniStoreButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    marginLeft: 12,
  },
});
