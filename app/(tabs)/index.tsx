import { useEffect, useMemo, useRef, useState } from "react";
import {
    Animated,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useMiniStoreProducts } from "@/hooks/useMiniStoreProducts";
import { useProductListings } from "@/hooks/useProductListings";
import { useRouter } from "expo-router";

// Home Components
import { HomeScreenSkeleton } from "@/components/home/HomeScreenSkeleton";
import { LeaderboardWidget } from "@/components/home/LeaderboardWidget";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { PromoCarousel } from "@/components/home/PromoCarousel";
import { WishlistPreview } from "@/components/home/WishlistPreview";
import { HomeHeader } from "@/components/shared/HomeHeader";

// Premium Brand Theme
const BRAND_THEME = {
  primary: "#0F172A",
  secondary: "#0EA5A4",
  accent: "#F59E0B",
  background: "#F7F8FA",
  graphite: "#1F2937",
  glassWhite: "rgba(255, 255, 255, 0.88)",
  glassBorder: "rgba(15, 23, 42, 0.08)",
  shadow: "rgba(15, 23, 42, 0.08)",
  shadowHigh: "rgba(15, 23, 42, 0.18)",
  glow: "rgba(14, 165, 164, 0.25)",
};

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const [searchText, setSearchText] = useState("");
  const [featuredSpotlightIndex, setFeaturedSpotlightIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const featuredSpotlightOpacity = useRef(new Animated.Value(1)).current;
  const scrollY = useRef(new Animated.Value(0)).current;

  const {
    products: miniProducts,
    refetch: refetchMiniStores,
    loading: miniLoading,
  } = useMiniStoreProducts();
  const {
    products: listings,
    refetch: refetchListings,
    loading: listingsLoading,
  } = useProductListings();

  // Determine if initial load is complete
  const isInitialLoading = miniLoading || listingsLoading;

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchMiniStores?.(), refetchListings?.()]);
    } finally {
      setRefreshing(false);
    }
  };

  // Shuffle mini store products for featured carousel
  const shuffledMiniStores = useMemo(() => {
    const shuffled = [...miniProducts].sort(() => Math.random() - 0.5);
    return shuffled;
  }, [miniProducts]);

  // Combine both types of products for display
  const allProducts = useMemo(() => {
    const listingItems = listings.map((listing) => ({
      _id: listing._id,
      _type: "productListing" as const,
      title: listing.title,
      description: listing.description,
      price: listing.price || listing.rentalRate?.amount || 0,
      discountedPrice: undefined,
      images: listing.images,
      category: listing.category,
      stock: 1,
      isActive: listing.isAvailable ?? true,
      store: undefined,
    }));
    return [...listingItems, ...miniProducts];
  }, [listings, miniProducts]);

  const featuredProducts = useMemo(
    () => allProducts.slice(0, 4),
    [allProducts],
  );
  const trendingProducts = useMemo(
    () => allProducts.slice(4, 12),
    [allProducts],
  );
  const featuredSpotlightProducts = useMemo(
    () => allProducts.slice(0, 8),
    [allProducts],
  );

  const featuredGridProducts = useMemo(() => {
    const spotlight =
      featuredSpotlightProducts.length > 0
        ? featuredSpotlightProducts[
        featuredSpotlightIndex % featuredSpotlightProducts.length
        ]
        : null;

    if (!spotlight) return featuredProducts;

    const rest = featuredProducts
      .filter((p) => p._id !== spotlight._id)
      .slice(0, 3);
    return [spotlight, ...rest];
  }, [featuredProducts, featuredSpotlightIndex, featuredSpotlightProducts]);

  useEffect(() => {
    if (featuredSpotlightProducts.length <= 1) return;

    const intervalId = setInterval(() => {
      Animated.sequence([
        Animated.timing(featuredSpotlightOpacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(featuredSpotlightOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();

      setFeaturedSpotlightIndex(
        (i) => (i + 1) % featuredSpotlightProducts.length,
      );
    }, 3200);

    return () => clearInterval(intervalId);
  }, [featuredSpotlightOpacity, featuredSpotlightProducts.length]);

  const featuredLayout = useMemo(() => {
    const padding = 16;
    const gap = 12;
    const cardWidth = (width - padding * 2 - gap) / 2;
    return { padding, gap, cardWidth };
  }, [width]);

  const categories = useMemo(
    () => [
      {
        icon: "book.fill",
        label: "Textbooks",
        value: "textbooks",
        bg: "#F3F4F6",
      },
      {
        icon: "tshirt.fill",
        label: "Clothing",
        value: "clothing",
        bg: "#F3F4F6",
      },
      {
        icon: "laptopcomputer",
        label: "Gadgets",
        value: "electronics",
        bg: "#F3F4F6",
      },
      { icon: "bicycle", label: "Vehicles", value: "vehicles", bg: "#F3F4F6" },
      { icon: "sparkles", label: "Misc", value: "other", bg: "#F3F4F6" },
    ],
    [],
  );

  const marketplacePicks = useMemo(() => {
    const boostedMini = miniProducts.filter((p) => p.boosted);
    const combined = [...boostedMini, ...allProducts];
    const seen = new Set<string>();
    return combined.filter((item) => {
      if (seen.has(item._id)) return false;
      seen.add(item._id);
      return true;
    }).slice(0, 8);
  }, [miniProducts, allProducts]);

  const budgetProducts = useMemo(
    () =>
      allProducts
        .filter((p) => (p.discountedPrice || p.price || 0) <= 999)
        .slice(0, 8),
    [allProducts],
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: BRAND_THEME.background }]}
      edges={["top"]}
    >
      <HomeHeader
        onSearchPress={() =>
          router.push({
            pathname: "/search",
            params: searchText ? { q: searchText } : {},
          })
        }
      />

      {isInitialLoading ? (
        <HomeScreenSkeleton />
      ) : (
        <Animated.ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false },
          )}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={BRAND_THEME.primary}
            />
          }
        >
          {/* Promo carousel */}
          <PromoCarousel />

          <View style={styles.sectionRow}>
            <ThemedText
              style={[styles.sectionTitle, { color: BRAND_THEME.primary }]}
            >
              Shop by Category
            </ThemedText>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push("/search")}
            >
              <IconSymbol
                name="chevron.right"
                size={18}
                color={BRAND_THEME.secondary}
              />
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesRow}
          >
            {categories.map((c) => (
              <Pressable
                key={c.label}
                style={styles.categoryItem}
                onPress={() =>
                  router.push({
                    pathname: "/buy-lend",
                    params: { category: c.value },
                  } as any)
                }
              >
                <View
                  style={[
                    styles.categoryIcon,
                    { backgroundColor: BRAND_THEME.glassWhite },
                  ]}
                >
                  <IconSymbol
                    name={c.icon as any}
                    size={22}
                    color={BRAND_THEME.primary}
                  />
                </View>
                <ThemedText
                  style={[
                    styles.categoryLabel,
                    { color: BRAND_THEME.graphite },
                  ]}
                >
                  {c.label}
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>

          <ProductCarousel
            title="Marketplace Picks"
            data={marketplacePicks}
            onSeeAll={() => router.push("/buy-lend-search")}
          />

          <LeaderboardWidget />

          <ProductCarousel
            title="Mini Store Spotlight"
            data={shuffledMiniStores.slice(0, 8)}
            onSeeAll={() => router.push("/mini-store-search")}
          />

          <ProductCarousel
            title="Budget Finds Under Rs 999"
            data={budgetProducts}
            onSeeAll={() => router.push("/buy-lend-search")}
          />

          <WishlistPreview />

          <View style={{ height: 8 }} />
        </Animated.ScrollView>
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: BRAND_THEME.primary }]}
        onPress={() => {
          if (!user || user.isAnonymous) {
            router.push("/(auth)/login");
          } else {
            router.push({ pathname: "/create-listing" } as any);
          }
        }}
        activeOpacity={0.8}
      >
        <IconSymbol name="tag.fill" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor set dynamically via SafeAreaView
  },
  aboutSection: {
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  aboutButton: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 16,
    backgroundColor: "rgba(18, 18, 18, 0.9)", // Slightly lighter black
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.05)",
  },
  navTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logoIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000000", // Black background
  },
  brand: {
    fontSize: 26,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  navIcons: {
    flexDirection: "row",
    gap: 12,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    backgroundColor: "#1A1A1A", // Slightly lighter black
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: "#0A0A0A",
    backgroundColor: "#EF4444", // Red
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  searchContainer: {
    marginTop: 8,
  },
  legacySearchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)", // Black border
    backgroundColor: "#1A1A1A", // Slightly lighter black
  },
  legacySearchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    color: "#FFFFFF",
  },
  legacyFilterBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1A1A1A", // Slightly lighter black
  },
  content: {
    paddingTop: 8,
    paddingBottom: 20,
    gap: 12,
  },
  topHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  profileChip: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#E5E7EB",
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(17, 24, 39, 0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  profileText: {
    marginLeft: 12,
    flex: 1,
  },
  greetingTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  greetingSubtitle: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "600",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderWidth: 1,
    borderColor: "rgba(17, 24, 39, 0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  searchBarWrap: {
    paddingHorizontal: 16,
    paddingTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(17, 24, 39, 0.06)",
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  filterBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F4F6",
  },
  chatBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(17, 24, 39, 0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionRow: {
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.5,
    fontFamily: "Inter",
  },
  categoriesRow: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 2,
    gap: 12,
  },
  categoryItem: {
    width: 68,
    alignItems: "center",
  },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
    borderWidth: 1,
    borderColor: BRAND_THEME.glassBorder,
    shadowColor: BRAND_THEME.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  categoryLabel: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: "600",
    fontFamily: "Inter",
  },
  featuredGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 4,
  },
  featuredCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(17, 24, 39, 0.06)",
  },
  featuredImageWrap: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
    marginBottom: 10,
  },
  featuredImage: {
    width: "100%",
    height: "100%",
  },
  featuredImagePlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "#F3F4F6",
  },
  featuredHeart: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.85)",
  },
  featuredPrice: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  featuredName: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: "700",
  },
  trendingRow: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
    gap: 12,
  },
  trendingCard: {
    width: 150,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(17, 24, 39, 0.06)",
  },
  trendingImageWrap: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
    marginBottom: 10,
  },
  trendingImage: {
    width: "100%",
    height: "100%",
  },
  trendingImagePlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "#F3F4F6",
  },
  trendingPrice: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  trendingName: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: "700",
  },
  subtle: {
    // color applied dynamically
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  bannerContainer: {
    gap: 12,
  },
  banner: {
    width: 340,
    height: 160,
    marginRight: 16,
    borderRadius: 24,
    padding: 20,
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: "#121212", // Dark card background
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  bannerGradient: {
    position: "absolute",
    left: -50,
    top: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.3,
    backgroundColor: "#4B5563", // Gray
  },
  bannerGradientRight: {
    position: "absolute",
    right: -50,
    bottom: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.3,
    backgroundColor: "#6B7280", // Lighter gray
  },
  indicators: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    paddingLeft: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  dotActive: {
    width: 20,
    backgroundColor: "#000000", // Black
  },
  hList: {
    gap: 16,
    paddingVertical: 12,
  },
  card: {
    width: 220,
    borderRadius: 24,
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
    overflow: "hidden",
    backgroundColor: "#121212", // Dark card background
  },
  cardImage: {
    height: 140,
  },
  cardBody: {
    padding: 16,
    gap: 6,
  },
  cardBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: "#000000", // Black
  },
  cardBadgeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  gridItem: {
    width: "30%",
    minWidth: 110,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 18,
    backgroundColor: "#121212", // Dark card background
  },
  gridLabel: {
    marginTop: 8,
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  wishlistGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  wishlistItem: {
    width: "48%",
    height: 120,
    borderRadius: 16,
    backgroundColor: "#121212", // Dark card background
  },
  referral: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 18,
    borderRadius: 20,
    backgroundColor: "#121212", // Dark card background
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.2)",
  },
  inviteBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#000000", // Black
    backgroundColor: "transparent",
  },
  inviteBtnText: {
    fontWeight: "700",
    color: "#000000", // Black
  },
  tabs: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: "#1A1A1A", // Slightly lighter black
  },
  tab: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  activeTab: {
    // Applied dynamically
    backgroundColor: "#000000", // Black
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#A0A0A0", // Light gray
  },
  activeTabText: {
    color: "#FFFFFF",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: BRAND_THEME.shadowHigh,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
});
