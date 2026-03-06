import { ThemedText } from "@/components/themed-text";
import type { IconSymbolName } from "@/components/ui/icon-symbol";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useProductListings } from "@/hooks/useProductListings";
import { useUserPurchases } from "@/hooks/useUserPurchases";
import { useUserStats } from "@/hooks/useUserStats";
import { getUserProfile } from "@/lib/sanity";
import { resetOnboarding } from "@/utils/onboardingUtils";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { deleteUser } from "firebase/auth";
import { useCallback, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

export default function ProfileScreen() {
  const { alert } = useCustomAlert();
  const { user, signOut } = useAuth();
  const { theme, themeMode, colors, isDark, setThemeMode } = useTheme();
  const [sanityName, setSanityName] = useState<string | null>(null);
  const [sanityPhone, setSanityPhone] = useState<string | null>(null);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [sanityBio, setSanityBio] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Real-time data fetching
  const { purchases, refetch: refetchPurchases } = useUserPurchases(user?.uid);
  const { stats, loading: statsLoading, refetch: refetchStats } = useUserStats();
  const { products: allProducts, refetch: refetchProducts } =
    useProductListings();
  const products = allProducts.filter(
    (product: any) => product.seller?.uid === user?.uid,
  );

  useFocusEffect(
    useCallback(() => {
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
          setSanityBio(p?.bio ? String(p.bio) : null);
        })
        .catch(() => {
          if (!mounted) return;
          setSanityName(null);
          setProfileImageUrl(null);
          setSanityBio(null);
        });
      return () => {
        mounted = false;
      };
    }, [user?.uid])
  );

  const handleSignOut = async () => {
    alert("Sign Out", "Are you sure you want to sign out?", [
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

  const handleDeleteAccount = async () => {
    alert("Delete Account", "Are you sure you want to permanently delete your account? This action cannot be undone and all your data will be cleared within 90 days.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete Account",
        style: "destructive",
        onPress: async () => {
          if (user) {
            try {
              await deleteUser(user);
              await signOut();
              router.replace("/(auth)/login");
            } catch (error: any) {
              console.error("Error deleting user:", error);
              if (error.code === 'auth/requires-recent-login') {
                alert("Authentication Required", "For security reasons, please log out and log back in before deleting your account.", [{ text: "OK" }]);
              } else {
                alert("Error", "There was an error deleting your account. Please try again later.", [{ text: "OK" }]);
              }
            }
          }
        },
      },
    ]);
  };

  const handleResetOnboarding = async () => {
    alert(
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

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchPurchases?.(), refetchProducts?.(), refetchStats?.()]);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.tint}
        />
      }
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
          {/* Verified Check & Name line */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <ThemedText type="title" style={{ color: colors.text }}>
              {sanityName || user?.displayName || "Guest User"}
            </ThemedText>
            {user && (
              <IconSymbol name="checkmark.circle" size={18} color={colors.tint} />
            )}
          </View>

          {/* Member badge + Seller badge */}
          {user && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <ThemedText style={{ color: colors.textSecondary, fontSize: 13 }}>
                Member since {new Date(user.metadata.creationTime || Date.now()).getFullYear()}
              </ThemedText>

              <View style={[styles.sellerBadge, { backgroundColor: `${colors.tint}15` }]}>
                <ThemedText style={[styles.sellerBadgeText, { color: colors.tint }]}>
                  {stats.sellerLevel}
                </ThemedText>
              </View>
            </View>
          )}

          {/* Bio */}
          {sanityBio && (
            <ThemedText style={[styles.bioText, { color: colors.textSecondary }]}>
              {sanityBio}
            </ThemedText>
          )}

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

      <View style={[styles.statsContainer, { backgroundColor: colors.card, borderBottomWidth: 1, borderTopWidth: 1, borderColor: colors.border }]}>
        <StatCard
          icon="tag.fill"
          value={String(stats.totalListings)}
          label="Total Listings"
        />
        <StatCard
          icon="sparkles"
          value={String(stats.listingsThisWeek)}
          label="This Week"
        />
      </View>

      {/* Progress & Sustainability section */}
      {user && (
        <View style={[styles.engagementSection, { backgroundColor: colors.background }]}>
          {stats.nextLevelProgress.nextLevelName && (
            <View style={styles.progressContainer}>
              <View style={styles.progressHeader}>
                <ThemedText style={[styles.progressLabel, { color: colors.text }]}>
                  Level Progress
                </ThemedText>
                <ThemedText style={[styles.progressValues, { color: colors.textSecondary }]}>
                  {stats.nextLevelProgress.current} / {stats.nextLevelProgress.target} to {stats.nextLevelProgress.nextLevelName}
                </ThemedText>
              </View>
              <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      backgroundColor: colors.tint,
                      width: `${Math.min(100, (stats.nextLevelProgress.current / stats.nextLevelProgress.target) * 100)}%`
                    }
                  ]}
                />
              </View>
            </View>
          )}

          {/* Sustainability Line */}
          <View style={styles.sustainabilityLine}>
            <IconSymbol name="sparkles" size={16} color={colors.tint} />
            <ThemedText style={[styles.sustainabilityText, { color: colors.textSecondary }]}>
              <ThemedText style={{ color: colors.tint, fontWeight: '600', fontSize: 13 }}>♻ {stats.totalListings} Items Listed</ThemedText> | ₹{stats.keptInCirculation.toLocaleString()} Kept in Circulation
            </ThemedText>
          </View>
        </View>
      )}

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

      {user && (
        <View style={{ marginBottom: 20 }}>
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
              color={colors.tint}
            />
            <ThemedText style={[styles.logoutText, { color: colors.tint }]}>
              Sign Out
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.logoutButton,
              { backgroundColor: colors.card, borderColor: colors.danger, marginTop: 4 },
            ]}
            onPress={handleDeleteAccount}
          >
            <IconSymbol
              size={20}
              name="trash.fill"
              color={colors.danger}
            />
            <ThemedText style={[styles.logoutText, { color: colors.danger }]}>
              Delete Account
            </ThemedText>
          </TouchableOpacity>
        </View>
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
  sellerBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sellerBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  bioText: {
    textAlign: "center",
    paddingHorizontal: 32,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  engagementSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderColor: 'rgba(150,150,150,0.1)',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressValues: {
    fontSize: 13,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    width: '100%',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  sustainabilityLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 12,
  },
  sustainabilityText: {
    fontSize: 13,
  },
});
