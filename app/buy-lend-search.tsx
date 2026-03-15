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
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ViewMode = "grid" | "list";

export default function BuyLendSearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { products: marketplaceProducts, loading, refetch } = useProductListings();
  const [searchQuery, setSearchQuery] = useState(params.q || "");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [refreshing, setRefreshing] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);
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

  const { width: screenWidth } = Dimensions.get("window");

  // Apply all filters and search
  const filteredProducts = useMemo(() => {
    let results = [...marketplaceProducts];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      results = results.filter(
        (product) =>
          product.title.toLowerCase().includes(query) ||
          (product.description &&
            product.description.toLowerCase().includes(query)) ||
          product.category.toLowerCase().includes(query) ||
          (product.tags &&
            product.tags.some((tag) => tag.toLowerCase().includes(query))) ||
          (product.seller?.fullName &&
            product.seller.fullName.toLowerCase().includes(query))
      );
    }

    // Type filter
    if (filters.type !== "all") {
      results = results.filter(
        (product) => product.listingType === filters.type
      );
    }

    // Category filter
    if (filters.categories.length > 0) {
      results = results.filter((product) =>
        filters.categories.includes(product.category)
      );
    }

    // Price range filter
    if (filters.priceRange.min || filters.priceRange.max) {
      results = results.filter((product) => {
        if (product.listingType !== "sell") return true;
        const min = parseFloat(filters.priceRange.min) || 0;
        const max = parseFloat(filters.priceRange.max) || Infinity;
        return (product.price || 0) >= min && (product.price || 0) <= max;
      });
    }

    // Rental price range filter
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
        filters.condition.includes(product.condition)
      );
    }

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
            a.listingType === "sell"
              ? a.price || 0
              : a.rentalRate?.amount || 0;
          const priceB =
            b.listingType === "sell"
              ? b.price || 0
              : b.rentalRate?.amount || 0;
          return priceA - priceB;
        });
        break;
      case "price-high":
        results.sort((a, b) => {
          const priceA =
            a.listingType === "sell"
              ? a.price || 0
              : a.rentalRate?.amount || 0;
          const priceB =
            b.listingType === "sell"
              ? b.price || 0
              : b.rentalRate?.amount || 0;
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
            new Date(a._createdAt || 0).getTime()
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

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleApplyFilters = (newFilters: FilterOptions) => {
    setFilters(newFilters);
  };

  const handleProductPress = (product: any) => {
    router.push({
      pathname: "/product/buy-lend/[slug]",
      params: { slug: product.slug?.current || product._id },
    });
  };

  const sortOptions = [
    { label: "Newest First", value: "recent", icon: "clock.fill" },
    { label: "Price: Low to High", value: "price-low", icon: "arrow.up" },
    { label: "Price: High to Low", value: "price-high", icon: "arrow.down" },
    { label: "Name (A-Z)", value: "name", icon: "textformat" },
  ];

  const renderProductGrid = ({ item }: { item: any }) => {
    const imageUrl =
      item.images && item.images.length > 0
        ? getImageUrl(item.images[0], 400, 400)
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
        style={[
          styles.gridProductCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            width: (screenWidth - 48) / 2,
          },
        ]}
        onPress={() => handleProductPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.gridImageContainer}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.gridProductImage}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.gridImagePlaceholder,
                { backgroundColor: colors.neutral },
              ]}
            >
              <IconSymbol name="bag.fill" size={32} color={colors.textSecondary} />
            </View>
          )}
          <View
            style={[
              styles.typeBadge,
              {
                backgroundColor:
                  item.listingType === "sell" ? "#10B981" : "#3B82F6",
              },
            ]}
          >
            <Text style={styles.typeBadgeText}>
              {item.listingType === "sell" ? "SELL" : "RENT"}
            </Text>
          </View>
        </View>
        <View style={styles.gridProductInfo}>
          <Text
            style={[styles.gridProductTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <View style={styles.gridPriceRow}>
            <Text style={[styles.gridProductPrice, { color: colors.tint }]}>
              ₹{displayPrice.toLocaleString("en-IN")}
            </Text>
            {priceLabel && (
              <Text
                style={[styles.gridPriceLabel, { color: colors.textSecondary }]}
              >
                {priceLabel}
              </Text>
            )}
          </View>
          {item.category && (
            <Text
              style={[styles.gridProductCategory, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderProductList = ({ item }: { item: any }) => {
    const imageUrl =
      item.images && item.images.length > 0
        ? getImageUrl(item.images[0], 300, 300)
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
        style={[
          styles.listProductCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
        onPress={() => handleProductPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.listImageContainer}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.listProductImage}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.listImagePlaceholder,
                { backgroundColor: colors.neutral },
              ]}
            >
              <IconSymbol name="bag.fill" size={32} color={colors.textSecondary} />
            </View>
          )}
          <View
            style={[
              styles.typeBadge,
              {
                backgroundColor:
                  item.listingType === "sell" ? "#10B981" : "#3B82F6",
              },
            ]}
          >
            <Text style={styles.typeBadgeText}>
              {item.listingType === "sell" ? "SELL" : "RENT"}
            </Text>
          </View>
        </View>
        <View style={styles.listProductInfo}>
          <View style={styles.listProductHeader}>
            <View style={styles.listTitleSection}>
              <Text
                style={[styles.listProductTitle, { color: colors.text }]}
                numberOfLines={2}
              >
                {item.title}
              </Text>
              {item.category && (
                <Text
                  style={[
                    styles.listProductCategory,
                    { color: colors.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
                </Text>
              )}
            </View>
          </View>
          <View style={styles.listProductFooter}>
            <View style={styles.listPriceSection}>
              <Text style={[styles.listProductPrice, { color: colors.tint }]}>
                ₹{displayPrice.toLocaleString("en-IN")}
              </Text>
              {priceLabel && (
                <Text
                  style={[styles.listPriceLabel, { color: colors.textSecondary }]}
                >
                  {priceLabel}
                </Text>
              )}
            </View>
            <Text
              style={[styles.listSellerName, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {item.isAnonymous
                ? item.anonymousName || "Anonymous"
                : item.seller?.fullName || "Unknown User"}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Modern Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            paddingTop: insets.top + 8,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={[
              styles.headerButton,
              { backgroundColor: isDark ? colors.neutral : "#f5f5f5" },
            ]}
            onPress={() => router.back()}
          >
            <IconSymbol name="chevron.left" size={20} color={colors.text} />
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Marketplace
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              {filteredProducts.length} {filteredProducts.length === 1 ? "item" : "items"}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.headerButton,
              { backgroundColor: isDark ? colors.neutral : "#f5f5f5" },
            ]}
            onPress={() => setShowSortMenu(!showSortMenu)}
          >
            <IconSymbol name="chevron.up" size={18} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: isDark ? colors.neutral : "#f8f8f8",
                borderColor: colors.border,
              },
            ]}
          >
            <IconSymbol
              name="magnifyingglass"
              size={18}
              color={colors.textSecondary}
            />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search products, sellers, categories..."
              placeholderTextColor={colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery("")}
                style={styles.clearButton}
              >
                <IconSymbol
                  name="xmark"
                  size={18}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Sort Menu */}
        {showSortMenu && (
          <View
            style={[
              styles.sortMenu,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                shadowColor: isDark ? "#000" : "#000",
              },
            ]}
          >
            {sortOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.sortOption,
                  filters.sortBy === option.value && {
                    backgroundColor: isDark ? colors.neutral : "#f0f0f0",
                  },
                ]}
                onPress={() => {
                  setFilters({ ...filters, sortBy: option.value as any });
                  setShowSortMenu(false);
                }}
              >
                <IconSymbol
                  name={option.icon as any}
                  size={16}
                  color={
                    filters.sortBy === option.value
                      ? colors.tint
                      : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.sortOptionText,
                    {
                      color:
                        filters.sortBy === option.value
                          ? colors.tint
                          : colors.text,
                    },
                  ]}
                >
                  {option.label}
                </Text>
                {filters.sortBy === option.value && (
                  <IconSymbol name="checkmark" size={16} color={colors.tint} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Filter and View Toggle Bar */}
      <View
        style={[
          styles.controlsBar,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor: isDark ? colors.neutral : "#f5f5f5",
              borderColor: activeFiltersCount > 0 ? colors.tint : colors.border,
            },
          ]}
          onPress={() => setShowFilters(true)}
        >
          <IconSymbol
            name="line.3.horizontal.decrease"
            size={18}
            color={activeFiltersCount > 0 ? colors.tint : colors.text}
          />
          <Text
            style={[
              styles.filterButtonText,
              {
                color: activeFiltersCount > 0 ? colors.tint : colors.text,
              },
            ]}
          >
            Filters
          </Text>
          {activeFiltersCount > 0 && (
            <View
              style={[styles.filterBadge, { backgroundColor: colors.tint }]}
            >
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.viewToggleContainer}>
          <Text style={[styles.viewToggleLabel, { color: colors.textSecondary }]}>
            View:
          </Text>
          <View style={styles.viewToggleButtons}>
            <TouchableOpacity
              style={[
                styles.viewToggleButton,
                viewMode === "list" && {
                  backgroundColor: colors.tint,
                },
              ]}
              onPress={() => setViewMode("list")}
            >
              <IconSymbol
                name="list.bullet"
                size={16}
                color={viewMode === "list" ? "#fff" : colors.textSecondary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.viewToggleButton,
                viewMode === "grid" && {
                  backgroundColor: colors.tint,
                },
              ]}
              onPress={() => setViewMode("grid")}
            >
              <IconSymbol
                name="square.grid.2x2.fill"
                size={16}
                color={viewMode === "grid" ? "#fff" : colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Active Filters Summary */}
      {activeFiltersCount > 0 && (
        <View
          style={[
            styles.activeFiltersSummary,
            {
              backgroundColor: colors.card,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <Text
            style={[styles.activeFiltersText, { color: colors.textSecondary }]}
          >
            {activeFiltersCount} filter{activeFiltersCount > 1 ? "s" : ""} active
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
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ThriftzLoader size="large" />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading marketplace...
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={viewMode === "grid" ? renderProductGrid : renderProductList}
          keyExtractor={(item) => item._id}
          numColumns={viewMode === "grid" ? 2 : 1}
          key={viewMode}
          columnWrapperStyle={viewMode === "grid" ? styles.gridRow : undefined}
          contentContainerStyle={[
            styles.listContent,
            viewMode === "grid" && styles.gridContent,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.tint}
              colors={[colors.tint]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <IconSymbol
                name="magnifyingglass"
                size={80}
                color={isDark ? colors.neutral : "#d1d5db"}
              />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No products found
              </Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {searchQuery || activeFiltersCount > 0
                  ? "Try adjusting your search or filters"
                  : "Start exploring the marketplace"}
              </Text>
              {(searchQuery || activeFiltersCount > 0) && (
                <TouchableOpacity
                  style={[styles.clearFiltersButton, { borderColor: colors.tint }]}
                  onPress={() => {
                    setSearchQuery("");
                    setFilters({
                      sortBy: "recent",
                      categories: [],
                      type: "all",
                      priceRange: { min: "", max: "" },
                      rentalPriceRange: { min: "", max: "" },
                      condition: [],
                      negotiable: "all",
                      location: [],
                    });
                  }}
                >
                  <Text style={[styles.clearFiltersButtonText, { color: colors.tint }]}>
                    Clear All
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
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
  header: {
    paddingBottom: 12,
    borderBottomWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
    fontWeight: "500",
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  clearButton: {
    padding: 4,
  },
  sortMenu: {
    marginTop: 8,
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  sortOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  sortOptionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  controlsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1.5,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  filterBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    marginLeft: 4,
  },
  filterBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  viewToggleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  viewToggleLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  viewToggleButtons: {
    flexDirection: "row",
    gap: 6,
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    padding: 4,
  },
  viewToggleButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  activeFiltersSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  activeFiltersText: {
    fontSize: 13,
    fontWeight: "500",
  },
  clearFiltersText: {
    fontSize: 13,
    fontWeight: "600",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  gridContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  gridRow: {
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 12,
  },
  // Grid View Styles
  gridProductCard: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  gridImageContainer: {
    width: "100%",
    aspectRatio: 1,
    position: "relative",
    backgroundColor: "#f8f8f8",
  },
  gridProductImage: {
    width: "100%",
    height: "100%",
  },
  gridImagePlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  gridProductInfo: {
    padding: 12,
    gap: 6,
  },
  gridProductTitle: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 18,
  },
  gridPriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  gridProductPrice: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  gridPriceLabel: {
    fontSize: 11,
    fontWeight: "600",
  },
  gridProductCategory: {
    fontSize: 12,
    fontWeight: "500",
  },
  // List View Styles
  listProductCard: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    gap: 12,
  },
  listImageContainer: {
    width: 100,
    height: 100,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#f8f8f8",
  },
  listProductImage: {
    width: "100%",
    height: "100%",
  },
  listImagePlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  listProductInfo: {
    flex: 1,
    justifyContent: "space-between",
  },
  listProductHeader: {
    marginBottom: 8,
  },
  listTitleSection: {
    gap: 4,
  },
  listProductTitle: {
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 20,
  },
  listProductCategory: {
    fontSize: 13,
    fontWeight: "500",
  },
  listProductFooter: {
    gap: 6,
  },
  listPriceSection: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  listProductPrice: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  listPriceLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  listSellerName: {
    fontSize: 12,
    fontWeight: "500",
  },
  typeBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  typeBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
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
    fontWeight: "500",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 100,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "800",
    marginTop: 24,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  clearFiltersButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  clearFiltersButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
});
