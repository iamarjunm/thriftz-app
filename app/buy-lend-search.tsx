import { FilterModal, FilterOptions } from "@/components/buy-lend/FilterModal";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { ThriftzLoader } from "@/components/ui/ThriftzLoader";
import { useTheme } from "@/contexts/ThemeContext";
import { useProductListings } from "@/hooks/useProductListings";
import { getImageUrl } from "@/lib/sanity";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
    Dimensions,
    FlatList,
    Image,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function BuyLendSearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const { colors, isDark } = useTheme();
  const { products: marketplaceProducts, loading } = useProductListings();
  const [searchQuery, setSearchQuery] = useState(params.q || "");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    sortBy: "recent",
    categories: [],
    type: "all",
    priceRange: { min: "", max: "" },
    rentalPriceRange: { min: "", max: "" },
    condition: [],
    negotiable: "all",
    location: [],
  });

  // Get screen dimensions for responsive design
  const { width: screenWidth } = Dimensions.get("window");

  // Apply all filters and search
  const filteredProducts = useMemo(() => {
    let results = [...marketplaceProducts];

    // Search filter with keyword support
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      results = results.filter(
        (product) =>
          product.title.toLowerCase().includes(query) ||
          (product.description &&
            product.description.toLowerCase().includes(query)) ||
          product.category.toLowerCase().includes(query) ||
          (product.tags && product.tags.some(tag => tag.toLowerCase().includes(query))) ||
          (product.seller?.fullName &&
            product.seller.fullName.toLowerCase().includes(query)),
      );
    }

    // Type filter (sell/lend)
    if (filters.type !== "all") {
      results = results.filter(
        (product) => product.listingType === filters.type,
      );
    }

    // Category filter
    if (filters.categories.length > 0) {
      results = results.filter((product) =>
        filters.categories.includes(product.category),
      );
    }

    // Price range filter (for sale items)
    if (filters.priceRange.min || filters.priceRange.max) {
      results = results.filter((product) => {
        if (product.listingType !== "sell") return true;
        const min = parseFloat(filters.priceRange.min) || 0;
        const max = parseFloat(filters.priceRange.max) || Infinity;
        return (product.price || 0) >= min && (product.price || 0) <= max;
      });
    }

    // Rental price range filter (for rent items)
    if (filters.rentalPriceRange.min || filters.rentalPriceRange.max) {
      results = results.filter((product) => {
        if (product.listingType !== "lend") return true;
        const min = parseFloat(filters.rentalPriceRange.min) || 0;
        const max = parseFloat(filters.rentalPriceRange.max) || Infinity;
        return (
          (product.rentalRate?.amount || 0) >= min &&
          (product.rentalRate?.amount || 0) <= max
        );
      });
    }

    // Condition filter
    if (filters.condition.length > 0) {
      results = results.filter((product) =>
        filters.condition.includes(product.condition),
      );
    }

    // Negotiable filter - temporarily disabled due to missing property
    // if (filters.negotiable !== 'all') {
    //   const isNegotiable = filters.negotiable === 'yes';
    //   results = results.filter(product => (product.isNegotiable || false) === isNegotiable);
    // }

    // Location filter
    if (filters.location.length > 0) {
      results = results.filter((product) => {
        const locationStr = product.location
          ? `${product.location.lat},${product.location.lng}`
          : "";
        return filters.location.some((loc) => locationStr.includes(loc));
      });
    }

    // Sort
    switch (filters.sortBy) {
      case "price-low":
        results.sort((a, b) => {
          const priceA =
            a.listingType === "sell" ? a.price || 0 : a.rentalRate?.amount || 0;
          const priceB =
            b.listingType === "sell" ? b.price || 0 : b.rentalRate?.amount || 0;
          return priceA - priceB;
        });
        break;
      case "price-high":
        results.sort((a, b) => {
          const priceA =
            a.listingType === "sell" ? a.price || 0 : a.rentalRate?.amount || 0;
          const priceB =
            b.listingType === "sell" ? b.price || 0 : b.rentalRate?.amount || 0;
          return priceB - priceA;
        });
        break;
      case "name":
        results.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "recent":
      default:
        results.sort(
          (a, b) =>
            new Date(b._createdAt || 0).getTime() -
            new Date(a._createdAt || 0).getTime(),
        );
        break;
    }

    return results;
  }, [searchQuery, filters, marketplaceProducts]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.type !== "all") count++;
    if (filters.categories.length > 0) count += filters.categories.length;
    if (filters.priceRange.min || filters.priceRange.max) count++;
    if (filters.rentalPriceRange.min || filters.rentalPriceRange.max) count++;
    if (filters.condition.length > 0) count += filters.condition.length;
    if (filters.negotiable !== "all") count++;
    if (filters.location.length > 0) count += filters.location.length;
    if (filters.sortBy !== "recent") count++;
    return count;
  }, [filters]);

  const handleApplyFilters = (newFilters: FilterOptions) => {
    setFilters(newFilters);
  };

  const handleProductPress = (product: any) => {
    router.push({
      pathname: "/product/buy-lend/[slug]",
      params: { slug: product.slug?.current || product._id },
    });
  };

  const renderProduct = ({ item }: { item: any }) => {
    const imageUrl =
      item.images && item.images.length > 0
        ? getImageUrl(item.images[0], 200, 200)
        : null;
    const displayPrice =
      item.listingType === "sell"
        ? item.price || 0
        : item.rentalRate?.amount || 0;
    const priceLabel =
      item.listingType === "sell"
        ? ""
        : `/${item.rentalRate?.duration || "day"}`;

    return (
      <TouchableOpacity
        style={styles.productItem}
        onPress={() => handleProductPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.productImage}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.productImageContent}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.productImagePlaceholder,
                { backgroundColor: colors.neutral },
              ]}
            >
              <IconSymbol name="bag.fill" size={24} color={colors.border} />
            </View>
          )}
          <View
            style={[
              styles.typeBadge,
              {
                backgroundColor:
                  item.listingType === "sell" ? colors.tint : "#3B82F6",
              },
            ]}
          >
            <Text style={styles.typeBadgeText}>
              {item.listingType === "sell" ? "SELL" : "RENT"}
            </Text>
          </View>
        </View>
        <View style={styles.productInfo}>
          <Text
            style={[styles.productTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <View style={styles.productMeta}>
            <Text style={[styles.productPrice, { color: colors.tint }]}>
              ₹{displayPrice.toLocaleString("en-IN")}
              {priceLabel && (
                <Text
                  style={[styles.priceLabel, { color: colors.textSecondary }]}
                >
                  {priceLabel}
                </Text>
              )}
            </Text>
            {item.category && (
              <Text
                style={[
                  styles.productCategory,
                  { color: colors.textSecondary },
                ]}
              >
                {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
              </Text>
            )}
          </View>
          <Text style={[styles.sellerName, { color: colors.textSecondary }]}>
            {item.isAnonymous
              ? item.anonymousName || "Anonymous"
              : item.seller?.fullName || "Unknown User"}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Header with back button and title */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Marketplace Search
        </Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchSection}>
        <View
          style={[
            styles.searchInputContainer,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <IconSymbol
            name="magnifyingglass"
            size={18}
            color={colors.textSecondary}
          />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search marketplace..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus={true}
          />
        </View>
      </View>

      {/* Filter Button */}
      <View
        style={[
          styles.filterSection,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.filterButton,
            { backgroundColor: isDark ? colors.neutral : "#f5f5f5" },
          ]}
          onPress={() => setShowFilters(true)}
        >
          <IconSymbol
            name="line.3.horizontal.decrease"
            size={24}
            color={colors.text}
          />
          {activeFiltersCount > 0 && (
            <View
              style={[styles.filterBadge, { backgroundColor: colors.tint }]}
            >
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Active Filters Summary */}
      {activeFiltersCount > 0 && (
        <View
          style={[
            styles.activeFiltersSummary,
            { backgroundColor: colors.card, borderBottomColor: colors.border },
          ]}
        >
          <Text
            style={[styles.activeFiltersText, { color: colors.textSecondary }]}
          >
            {activeFiltersCount} filter{activeFiltersCount > 1 ? "s" : ""}{" "}
            active
          </Text>
          <TouchableOpacity
            onPress={() =>
              setFilters({
                sortBy: "recent",
                categories: [],
                type: "all",
                priceRange: { min: "", max: "" },
                rentalPriceRange: { min: "", max: "" },
                condition: [],
                negotiable: "all",
                location: [],
              })
            }
          >
            <Text style={[styles.clearFiltersText, { color: colors.tint }]}>
              Clear all
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Results */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ThriftzLoader size="large" />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading marketplace...
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.resultsHeader}>
            <Text style={[styles.resultsCount, { color: colors.text }]}>
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "result" : "results"}
            </Text>
          </View>

          <FlatList
            data={filteredProducts}
            renderItem={renderProduct}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <IconSymbol
                  name="magnifyingglass"
                  size={64}
                  color={colors.textSecondary}
                />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>
                  No products found
                </Text>
                <Text
                  style={[styles.emptyText, { color: colors.textSecondary }]}
                >
                  Try adjusting your search or filters
                </Text>
              </View>
            }
          />
        </>
      )}

      {/* Filter Modal */}
      <FilterModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onApplyFilters={handleApplyFilters}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterSection: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    backgroundColor: "#1A1A1A",
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.3)",
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    color: "#FFFFFF",
  },
  clearText: {
    fontSize: 20,
    fontWeight: "300",
    color: "#A0A0A0",
  },
  filterButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    position: "relative",
    backgroundColor: "#1A1A1A",
  },
  filterBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    backgroundColor: "#000",
  },
  filterBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  activeFiltersSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
  },
  activeFiltersText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#A0A0A0",
  },
  clearFiltersText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#000",
  },
  resultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  resultsCount: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  row: {
    gap: 16,
  },
  productWrapper: {
    flex: 1,
    marginBottom: 16,
  },
  productItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 12,
    marginBottom: 12,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
  },
  productImageContent: {
    width: "100%",
    height: "100%",
  },
  productImagePlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  typeBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  typeBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  productInfo: {
    flex: 1,
    gap: 4,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 18,
  },
  productMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  productPrice: {
    fontSize: 14,
    fontWeight: "700",
  },
  priceLabel: {
    fontSize: 11,
    fontWeight: "600",
  },
  productCategory: {
    fontSize: 12,
    fontWeight: "500",
  },
  sellerName: {
    fontSize: 12,
    fontWeight: "500",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 80,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 120,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 24,
    marginBottom: 12,
    color: "#FFFFFF",
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
    color: "#A0A0A0",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 16,
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
});
