import { CategoryCarousels } from "@/components/mini-stores/CategoryCarousels";
import { CategoryFilter } from "@/components/mini-stores/CategoryFilter";
import { ProductSortBar } from "@/components/mini-stores/ProductSortBar";
import { SortByType } from "@/components/mini-stores/types";
import { ThriftzLoader } from "@/components/ui/ThriftzLoader";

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
  const [sortBy, setSortBy] = useState<SortByType>("relevance");
  const [isCondensed, setIsCondensed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch products from Sanity with real-time updates
  const { products, loading, error, refetch } = useMiniStoreProducts();

  // Get dynamic categories from products
  const categories = useMiniStoreCategories(products);

  const sortedProducts = useFilteredProducts(
    products,
    selectedCategory,
    sortBy,
  );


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
        stickyHeaderIndices={[0]} // Keep category filter sticky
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
      {/* Sticky Category Filter */}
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
              No Products Yet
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
              No mini store products available right now. Check back soon!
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
              Want to start a mini store? Mail us at{" "}
              <Text style={{ color: colors.tint, fontWeight: "600" }}>
                mujthriftz@gmail.com
              </Text>
            </Text>
          </View>
        )}

        {!loading && !error && sortedProducts.length > 0 && (
          <>
            {/* Sort Bar - Scrollable */}
            <View style={[styles.sortBarContainer, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
              <ProductSortBar
                sortBy={sortBy}
                onSortByChange={setSortBy}
              />
            </View>

            {/* Content spacing */}
            <View style={styles.contentSpacing} />

            {/* Per-category product carousels */}
            <CategoryCarousels
              products={sortedProducts}
              selectedCategory={selectedCategory}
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
  contentSpacing: {
    height: 12,
  },
  sortBarContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  categorySection: {
    borderBottomWidth: 1,
  },
  loadingContainer: {
    padding: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: "500",
  },
  errorContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    marginHorizontal: 20,
    marginTop: 30,
  },
  errorIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
    textAlign: "center",
  },
  errorText: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 12,
    lineHeight: 21,
  },
  errorHint: {
    fontSize: 13,
    textAlign: "center",
    fontStyle: "italic",
    opacity: 0.8,
  },
  emptyContainer: {
    padding: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 80,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 12,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
  startStoreSection: {
    marginHorizontal: 16,
    marginTop: 40,
    marginBottom: 80,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1.5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  startStoreContent: {
    alignItems: "center",
    gap: 14,
  },
  startStoreTitle: {
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: -0.3,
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
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  startStoreButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.2,
  },
});
