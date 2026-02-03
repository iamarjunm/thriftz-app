import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type AppHeaderProps = {
  scrollY?: Animated.Value;
  title?: string;
  subtitle?: string;
  showSearch?: boolean;
  showWishlist?: boolean;
  showNotifications?: boolean;
  showMessages?: boolean;
  onSearchPress?: () => void;
};

export function AppHeader({
  scrollY,
  title = "Thriftz",
  subtitle,
  showSearch = true,
  showWishlist = true,
  showNotifications = true,
  showMessages = true,
  onSearchPress,
}: AppHeaderProps) {
  const router = useRouter();
  const { colors, theme } = useTheme();
  const { getWishlistCount } = useWishlist();
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [isScrolled, setIsScrolled] = useState(false);

  const wishlistCount = getWishlistCount();

  // Use provided scrollY or our own animated value
  const scrollYToUse = scrollY || animatedValue;

  useEffect(() => {
    if (!scrollY) {
      // If no scrollY is provided, we'll use our own animated value
      // This allows the header to work consistently across screens with or without scroll
      const listenerId = scrollYToUse.addListener(({ value }) => {
        setIsScrolled(value > 30);
      });
      return () => scrollYToUse.removeListener(listenerId);
    }
  }, [scrollYToUse, scrollY]);

  // Animation interpolations
  const headerHeight = scrollYToUse.interpolate({
    inputRange: [0, 80],
    outputRange: [showSearch ? 160 : 120, 100],
    extrapolate: "clamp",
  });

  const titleOpacity = scrollYToUse.interpolate({
    inputRange: [0, 30, 60],
    outputRange: [1, 0.5, 0],
    extrapolate: "clamp",
  });

  const titleHeight = scrollYToUse.interpolate({
    inputRange: [0, 80],
    outputRange: [52, 0],
    extrapolate: "clamp",
  });

  const searchBarScale = scrollYToUse.interpolate({
    inputRange: [0, 80],
    outputRange: [1, 0.98],
    extrapolate: "clamp",
  });

  return (
    <Animated.View style={[styles.headerWrapper, { height: headerHeight }]}>
      <LinearGradient
        colors={
          theme === "dark"
            ? [colors.card, colors.neutral, colors.background]
            : ["#000", "#333", "#666"]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        {/* Title Section */}
        <Animated.View
          style={[
            styles.headerTop,
            {
              height: titleHeight,
              opacity: titleOpacity,
              overflow: "visible",
            },
          ]}
        >
          <View style={styles.titleRow}>
            <View
              style={[
                styles.logoContainer,
                {
                  backgroundColor: "rgba(0, 0, 0, 0.25)",
                },
              ]}
            >
              <IconSymbol
                name="storefront.fill"
                size={24}
                color="#FFFFFF"
                style={{ textAlign: "center" }}
              />
            </View>
            <View style={styles.titleContainer}>
              <ThemedText
                style={[
                  styles.headerTitle,
                  { color: theme === "dark" ? colors.text : "#FFFFFF" },
                ]}
              >
                {title}
              </ThemedText>
              {subtitle && (
                <ThemedText
                  style={[
                    styles.headerSubtitle,
                    {
                      color:
                        theme === "dark"
                          ? colors.textSecondary
                          : "rgba(255, 255, 255, 0.65)",
                    },
                  ]}
                  numberOfLines={1}
                >
                  {subtitle}
                </ThemedText>
              )}
            </View>
          </View>

          <View style={styles.headerActions}>
            {showWishlist && (
              <TouchableOpacity
                style={[
                  styles.headerIconButton,
                  {
                    backgroundColor: "rgba(0, 0, 0, 0.25)",
                  },
                ]}
                onPress={() => router.push("/wishlist")}
                activeOpacity={0.7}
              >
                <IconSymbol
                  name="heart.fill"
                  size={22}
                  color="#FFFFFF"
                  style={{ textAlign: "center" }}
                />
                {wishlistCount > 0 && (
                  <View style={[styles.badge, { backgroundColor: "#FF3B30" }]}>
                    <Text style={styles.badgeText}>
                      {wishlistCount > 99 ? "99+" : wishlistCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            )}

            {showNotifications && (
              <TouchableOpacity
                style={[
                  styles.headerIconButton,
                  {
                    backgroundColor: "rgba(0, 0, 0, 0.25)",
                  },
                ]}
                onPress={() => router.push("/notifications")}
                activeOpacity={0.7}
              >
                <IconSymbol
                  name="bell.fill"
                  size={22}
                  color="#FFFFFF"
                  style={{ textAlign: "center" }}
                />
                <View
                  style={[
                    styles.notificationDot,
                    { backgroundColor: colors.alert, borderColor: colors.card },
                  ]}
                />
              </TouchableOpacity>
            )}

            {showMessages && (
              <TouchableOpacity
                style={[
                  styles.headerIconButton,
                  {
                    backgroundColor: "rgba(0, 0, 0, 0.25)",
                  },
                ]}
                onPress={() => router.push("/messages")}
                activeOpacity={0.7}
              >
                <IconSymbol
                  name="message.fill"
                  size={22}
                  color="#FFFFFF"
                  style={{ textAlign: "center" }}
                />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>

        {/* Search Bar */}
        {showSearch && (
          <Animated.View
            style={[
              styles.searchWrapper,
              {
                transform: [{ scale: searchBarScale }],
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.searchBar,
                {
                  backgroundColor:
                    theme === "dark"
                      ? `${colors.background}CC`
                      : "rgba(255, 255, 255, 0.95)",
                },
              ]}
              activeOpacity={0.7}
              onPress={onSearchPress || (() => router.push("/search"))}
            >
              <View style={styles.searchContent}>
                <IconSymbol
                  size={18}
                  name="magnifyingglass"
                  color={theme === "dark" ? colors.textSecondary : colors.tint}
                />
                <ThemedText
                  style={[
                    styles.searchPlaceholder,
                    {
                      color:
                        theme === "dark" ? colors.textSecondary : "#6B7280",
                    },
                  ]}
                >
                  {isScrolled
                    ? "Search..."
                    : "Search for products or stores..."}
                </ThemedText>
              </View>
            </TouchableOpacity>
          </Animated.View>
        )}
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  headerWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    overflow: "visible",
  },
  headerGradient: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingRight: 20,
    paddingBottom: 20,
    overflow: "visible",
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    overflow: "visible",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    overflow: "visible",
  },
  titleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    lineHeight: 26,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 11,
    marginTop: 2,
    opacity: 0.8,
    letterSpacing: 0.2,
    fontWeight: "500",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    overflow: "visible",
    flexShrink: 0,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "visible",
  },
  notificationDot: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  searchWrapper: {
    marginTop: 8,
  },
  searchBar: {
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 16,
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  searchContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchPlaceholder: {
    fontSize: 14,
  },
  badge: {
    position: "absolute",
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: "#000",
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
});
