import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useUnreadMessages } from "@/contexts/UnreadMessagesContext";
import { getUserProfile } from "@/lib/sanity";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

// Premium Brand Theme
const BRAND_THEME = {
  primary: "#000000", // Black instead of deep royal purple
  secondary: "#B98EFF", // Soft lavender (kept)
  accent: "#000000", // Black instead of medium purple
  background: "#FFFFFF", // White base
  graphite: "#2D3748", // Warm graphite
  glassWhite: "rgba(255, 255, 255, 0.8)",
  glassBorder: "rgba(255, 255, 255, 0.3)",
  shadow: "rgba(0, 0, 0, 0.1)", // Black shadow instead of purple
  shadowHigh: "rgba(0, 0, 0, 0.2)", // Black shadow instead of purple
  glow: "rgba(185, 142, 255, 0.3)", // Kept the purple glow for accent
};

type HomeHeaderProps = {
  onSearchPress?: () => void;
  searchPlaceholder?: string;
};

export function HomeHeader({
  onSearchPress,
  searchPlaceholder = "Search keywords..",
}: HomeHeaderProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { colors } = useTheme();
  const { totalUnread } = useUnreadMessages();
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);

  // Extract first name from display name
  const getFirstName = (fullName: string | null | undefined): string => {
    if (!fullName) return "there";
    const firstName = fullName.trim().split(" ")[0];
    return firstName || "there";
  };

  useEffect(() => {
    let mounted = true;
    if (!user?.uid) {
      setProfileImageUrl(null);
      return;
    }
    getUserProfile(String(user.uid))
      .then((p: any) => {
        if (!mounted) return;
        setProfileImageUrl(
          p?.profileImageUrl ? String(p.profileImageUrl) : null,
        );
      })
      .catch(() => {
        if (!mounted) return;
        setProfileImageUrl(null);
      });
    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Glassmorphism Header */}
      <View style={styles.glassmorphismHeader}>
        <Pressable
          style={styles.profileChip}
          onPress={() => router.push("/profile")}
        >
          <View style={styles.avatarContainer}>
            {profileImageUrl ? (
              <Image source={{ uri: profileImageUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <IconSymbol
                  name="person.fill"
                  size={22}
                  color={BRAND_THEME.primary}
                />
              </View>
            )}
          </View>
          <View style={styles.profileText}>
            <ThemedText style={[styles.greetingTitle, { color: colors.text }]}>
              Hi, {getFirstName(user?.displayName)}
            </ThemedText>
            <ThemedText
              style={[styles.greetingSubtitle, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              What are you looking for?
            </ThemedText>
          </View>
        </Pressable>

        <View style={styles.headerActions}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.headerIconBtn}
            onPress={() => router.push("/search")}
          >
            <IconSymbol
              name="magnifyingglass"
              size={20}
              color={BRAND_THEME.graphite}
            />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.headerIconBtn}
            onPress={() => router.push("/wishlist")}
          >
            <IconSymbol name="heart" size={20} color={BRAND_THEME.graphite} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Premium Search Bar with Glassmorphism */}
      <View style={styles.searchContainer}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.searchBar}
          onPress={onSearchPress || (() => router.push("/search"))}
        >
          <IconSymbol
            name="magnifyingglass"
            size={20}
            color={BRAND_THEME.graphite}
          />
          <ThemedText style={styles.searchPlaceholder}>
            {searchPlaceholder}
          </ThemedText>
        </TouchableOpacity>

        {/* Chat Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.chatBtn}
          onPress={() => router.push("/messages")}
        >
          <IconSymbol
            name="message.fill"
            size={20}
            color={BRAND_THEME.graphite}
          />
          {totalUnread > 0 && (
            <View style={styles.chatBadge}>
              <ThemedText style={styles.chatBadgeText}>
                {totalUnread > 99 ? "99+" : String(totalUnread)}
              </ThemedText>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 16,
    // backgroundColor set inline with theme
  },
  glassmorphismHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  profileChip: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 16,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: BRAND_THEME.glassWhite,
    borderWidth: 2,
    borderColor: BRAND_THEME.glassBorder,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: BRAND_THEME.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    // backgroundColor set inline with theme
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  profileText: {
    marginLeft: 12,
    flex: 1,
  },
  greetingTitle: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Inter",
    color: "#000000",
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  greetingSubtitle: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "500",
    fontFamily: "Inter",
    color: BRAND_THEME.graphite,
    opacity: 0.7,
    lineHeight: 16,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: BRAND_THEME.glassWhite,
    borderWidth: 1,
    borderColor: BRAND_THEME.glassBorder,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: BRAND_THEME.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 30,
    backgroundColor: BRAND_THEME.glassWhite,
    borderWidth: 1,
    borderColor: BRAND_THEME.glassBorder,
    gap: 12,
    shadowColor: BRAND_THEME.shadowHigh,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  searchPlaceholder: {
    fontSize: 16,
    flex: 1,
    fontFamily: "Inter",
    fontWeight: "500",
    color: BRAND_THEME.graphite,
    lineHeight: 22,
  },
  chatBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: BRAND_THEME.glassWhite,
    borderWidth: 1,
    borderColor: BRAND_THEME.glassBorder,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    shadowColor: BRAND_THEME.shadowHigh,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  chatBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: BRAND_THEME.primary,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  chatBadgeText: {
    color: BRAND_THEME.background,
    fontSize: 11,
    fontWeight: "700",
    fontFamily: "Inter",
    lineHeight: 14,
  },
});
