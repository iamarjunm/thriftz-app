import { CategoryFilter } from "@/components/mini-stores/CategoryFilter";
import { FeaturedStores } from "@/components/mini-stores/FeaturedStores";
import { ProductGrid } from "@/components/mini-stores/ProductGrid";
import { ProductSortBar } from "@/components/mini-stores/ProductSortBar";
import { ThriftzLoader } from "@/components/ui/ThriftzLoader";

import { SortByType } from "@/components/mini-stores/types";
import { useFilteredProducts } from "@/components/mini-stores/useFilteredProducts";
import { HomeHeader } from "@/components/shared/HomeHeader";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useMiniStoreCategories } from "@/hooks/useMiniStoreCategories";
import { useMiniStoreProducts } from "@/hooks/useMiniStoreProducts";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MiniStoresScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<SortByType>("recent");
  const [isCondensed, setIsCondensed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [shuffledProducts, setShuffledProducts] = useState<any[]>([]);

  // Fetch products from Sanity with real-time updates
  const { products, loading, error, refetch } = useMiniStoreProducts();

  // Get dynamic categories from products
  const categories = useMiniStoreCategories(products);

  const sortedProducts = useFilteredProducts(
    products,
    selectedCategory,
    sortBy,
  );

  // Auto shuffle every 10 seconds
  useEffect(() => {
    const shuffleInterval = setInterval(() => {
      if (sortedProducts.length > 1) {
        const shuffled = [...sortedProducts].sort(() => Math.random() - 0.5);
        setShuffledProducts(shuffled);
      }
    }, 10000);

    return () => clearInterval(shuffleInterval);
  }, [sortedProducts]);

  // Use shuffled products for display
  const displayProducts =
    shuffledProducts.length > 0 ? shuffledProducts : sortedProducts;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch?.();
    setRefreshing(false);
  }, [refetch]);

  const handleSearchPress = useCallback(() => {
    router.push("/mini-store-search");
  }, [router]);

  const handleSelectCategory = useCallback((category: string) => {
    setSelectedCategory(category);
  }, []);

  const handleSortChange = useCallback((sortType: SortByType) => {
    setSortBy(sortType);
  }, []);

  const handleProductPress = useCallback(
    (product: any) => {
      router.push(`/product/mini/${product._id}`);
    },
    [router],
  );

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: false },
  );

  useEffect(() => {
    const listenerId = scrollY.addListener(({ value }) => {
      const shouldCondense = value > 80;
      setIsCondensed((prev) =>
        prev === shouldCondense ? prev : shouldCondense,
      );
    });
    return () => {
      scrollY.removeListener(listenerId);
    };
  }, [scrollY]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <HomeHeader
        searchPlaceholder="Search mini stores..."
        onSearchPress={handleSearchPress}
      />

      <Animated.ScrollView
        style={[styles.content, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]} // Category filter becomes sticky
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.tint}
            colors={[colors.tint]}
          />
        }
      >
        {/* Top Spacing for Combined Header */}
        <View style={styles.headerSpacing} />

        {/* Category Filter - Now sticky */}
        <View
          style={[
            styles.categorySection,
            {
              backgroundColor: colors.background,
              borderBottomColor: colors.border,
              paddingVertical: isCondensed ? 6 : 12,
            },
          ]}
        >
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
          />
        </View>

        {/* Loading State */}
        {loading && !refreshing && (
          <View style={styles.loadingContainer}>
            <ThriftzLoader size="large" />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Loading products...
            </Text>
          </View>
        )}

        {/* Error State */}
        {error && !refreshing && (
          <View
            style={[
              styles.errorContainer,
              { backgroundColor: isDark ? colors.neutral : "#FEF2F2" },
            ]}
          >
            <View style={[styles.errorIcon, { backgroundColor: "#FEE2E2" }]}>
              <IconSymbol
                name="exclamationmark.bubble.fill"
                size={32}
                color="#EF4444"
              />
            </View>
            <Text style={[styles.errorTitle, { color: colors.text }]}>
              Oops! Something went wrong
            </Text>
            <Text style={[styles.errorText, { color: colors.textSecondary }]}>
              {error?.message || "An unexpected error occurred"}
            </Text>
            <Text style={[styles.errorHint, { color: colors.textSecondary }]}>
              Pull down to retry
            </Text>
          </View>
        )}

        {/* Content */}
        {!loading && !error && sortedProducts.length === 0 && (
          <View style={styles.emptyContainer}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: isDark ? colors.neutral : "#FFFFFF" },
              ]}
            >
              <IconSymbol
                name="storefront.fill"
                size={48}
                color={colors.icon}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Coming Soon!
            </Text>
            <Text
              style={[
                styles.emptyText,
                {
                  color: colors.textSecondary,
                  textAlign: "center",
                  paddingHorizontal: 20,
                },
              ]}
            >
              Mini stores are not yet available at your college.
            </Text>
            <Text
              style={[
                styles.emptyText,
                {
                  color: colors.textSecondary,
                  textAlign: "center",
                  paddingHorizontal: 20,
                  marginTop: 12,
                },
              ]}
            >
              If you want to apply, mail us at{" "}
              <Text style={{ color: colors.tint, fontWeight: "600" }}>
                mujthriftz@gmail.com
              </Text>
            </Text>
          </View>
        )}

        {!loading && !error && sortedProducts.length > 0 && (
          <>
            {/* Featured Stores */}
            {selectedCategory === "all" && <FeaturedStores />}

            {/* Sort Bar */}
            <ProductSortBar sortBy={sortBy} onSortByChange={handleSortChange} />

            {/* Products Grid */}
            <ProductGrid
              products={displayProducts}
              onProductPress={handleProductPress}
            />
          </>
        )}

        {/* Start Your Own Store Section */}
        <View
          style={[
            styles.startStoreSection,
            { backgroundColor: "#FFFFFF", borderColor: colors.border },
          ]}
        >
          <View style={styles.startStoreContent}>
            <Text style={[styles.startStoreTitle, { color: colors.text }]}>
              Want to start a Mini store?
            </Text>
            <TouchableOpacity
              style={[
                styles.startStoreButton,
                { backgroundColor: colors.tint },
              ]}
              onPress={() => router.push("/start-mini-store")}
            >
              <Text style={styles.startStoreButtonText}>Get started</Text>
              <IconSymbol name="chevron.right" size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  headerSpacing: {
    height: 0, // Remove unnecessary spacing
  },
  categorySection: {
    borderBottomWidth: 1,
  },
  loadingContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  errorContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    marginHorizontal: 20,
    marginTop: 20,
  },
  errorIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  errorText: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 8,
  },
  errorHint: {
    fontSize: 13,
    textAlign: "center",
    fontStyle: "italic",
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 60,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  startStoreSection: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 80,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  startStoreContent: {
    alignItems: "center",
    gap: 10,
  },
  startStoreTitle: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  startStoreSubtitle: {
    fontSize: 12,
    textAlign: "center",
    color: "#6B7280",
  },
  startStoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  startStoreButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
