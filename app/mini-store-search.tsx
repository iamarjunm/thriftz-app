import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useMiniStoreProducts } from "@/hooks/useMiniStoreProducts";
import { useMiniStores } from "@/hooks/useMiniStores";
import { getImageUrl } from "@/lib/sanity";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CATEGORIES = [
  { id: "all", label: "All", icon: "list.bullet" },
  { id: "textbooks", label: "Textbooks", icon: "book.fill" },
  { id: "electronics", label: "Electronics", icon: "laptopcomputer" },
  { id: "furniture", label: "Furniture", icon: "house.fill" },
  { id: "clothing", label: "Clothing", icon: "tshirt.fill" },
  { id: "accessories", label: "Accessories", icon: "bag.fill" },
  { id: "gaming", label: "Gaming", icon: "sportscourt.fill" },
  { id: "vehicles", label: "Vehicles", icon: "bicycle" },
  { id: "other", label: "Other", icon: "sparkles" },
];

const SORT_OPTIONS = [
  { id: "recent", label: "Recent", icon: "clock" },
  { id: "price-low", label: "Price: Low to High", icon: "chevron.up" },
  { id: "price-high", label: "Price: High to Low", icon: "chevron.down" },
];

const PRICE_RANGES = [
  { id: "all", label: "All Prices" },
  { id: "under-500", label: "Under ₹500" },
  { id: "500-1000", label: "₹500 - ₹1000" },
  { id: "1000-2000", label: "₹1000 - ₹2000" },
  { id: "2000-5000", label: "₹2000 - ₹5000" },
  { id: "above-5000", label: "Above ₹5000" },
];

export default function MiniStoreSearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    q?: string;
    category?: string;
    sort?: string;
    price?: string;
  }>();
  const { colors } = useTheme();

  const [searchQuery, setSearchQuery] = useState(params.q || "");
  const [selectedCategory, setSelectedCategory] = useState(
    params.category || "all",
  );
  const [sortBy, setSortBy] = useState(params.sort || "recent");
  const [selectedPriceRange, setSelectedPriceRange] = useState(
    params.price || "all",
  );

  // Fetch both stores and products
  const { products, loading: productsLoading } = useMiniStoreProducts();
  const { stores, loading: storesLoading } = useMiniStores();

  // Filter both stores and products
  const filteredStores = useMemo(() => {
    let filtered = stores;

    // Filter stores by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (store) =>
          store.name.toLowerCase().includes(query) ||
          (store.description &&
            store.description.toLowerCase().includes(query)),
      );
    }

    // Filter stores by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (store) => store.categories === selectedCategory,
      );
    }

    return filtered;
  }, [stores, searchQuery, selectedCategory]);

  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Filter products by category first if selected
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (product) => product.category === selectedCategory,
      );
    }

    // Filter products by search query with keyword support
    const query = searchQuery.trim().toLowerCase();
    if (query) {
      filtered = filtered.filter((product) => {
        const title = product.title.toLowerCase();
        const desc = (product.description || "").toLowerCase();
        const cat = (product.category || "").toLowerCase();
        const tags = (product.tags || []).join(" ").toLowerCase();

        return (
          title.includes(query) ||
          desc.includes(query) ||
          cat.includes(query) ||
          tags.includes(query)
        );
      });

      // Simple relevance sort: title match > tags/desc match
      filtered.sort((a, b) => {
        const aTitleMatch = a.title.toLowerCase().includes(query);
        const bTitleMatch = b.title.toLowerCase().includes(query);
        const aTagMatch = (a.tags || []).some(t => t.toLowerCase().includes(query));
        const bTagMatch = (b.tags || []).some(t => t.toLowerCase().includes(query));

        if (aTitleMatch && !bTitleMatch) return -1;
        if (!aTitleMatch && bTitleMatch) return 1;
        if (aTagMatch && !bTagMatch) return -1;
        if (!aTagMatch && bTagMatch) return 1;
        return 0;
      });
    }

    // Filter products by price range
    if (selectedPriceRange !== "all") {
      filtered = filtered.filter((product) => {
        const price = product.discountedPrice || product.price;
        switch (selectedPriceRange) {
          case "under-500":
            return price < 500;
          case "500-1000":
            return price >= 500 && price < 1000;
          case "1000-2000":
            return price >= 1000 && price < 2000;
          case "2000-5000":
            return price >= 2000 && price < 5000;
          case "above-5000":
            return price >= 5000;
          default:
            return true;
        }
      });
    }

    // Apply global sort (Price/Recent)
    filtered.sort((a, b) => {
      if (sortBy === "price-low") {
        const priceA = a.discountedPrice || a.price || 0;
        const priceB = b.discountedPrice || b.price || 0;
        return priceA - priceB;
      }
      if (sortBy === "price-high") {
        const priceA = a.discountedPrice || a.price || 0;
        const priceB = b.discountedPrice || b.price || 0;
        return priceB - priceA;
      }
      // Default: recent (newest first)
      return (
        new Date(b._createdAt || 0).getTime() -
        new Date(a._createdAt || 0).getTime()
      );
    });

    return filtered;
  }, [products, searchQuery, selectedCategory, sortBy, selectedPriceRange]);

  const handleStorePress = (store: any) => {
    router.push(`/store/${store.slug?.current}`);
  };

  const handleProductPress = (product: any) => {
    router.push(`/product/mini/${product._id}`);
  };

  const renderStore = ({ item }: { item: any }) => {
    const logoUrl = item.logo ? getImageUrl(item.logo, 60, 60) : null;
    const bannerUrl = item.coverImage
      ? getImageUrl(item.coverImage, 300, 150)
      : null;

    return (
      <TouchableOpacity
        style={styles.storeResultItem}
        onPress={() => handleStorePress(item)}
        activeOpacity={0.9}
      >
        <View style={styles.storeResultImage}>
          {bannerUrl ? (
            <Image
              source={{ uri: bannerUrl }}
              style={styles.storeResultImageContent}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.storeResultImagePlaceholder,
                { backgroundColor: colors.neutral },
              ]}
            >
              <IconSymbol
                name="storefront.fill"
                size={32}
                color={colors.border}
              />
            </View>
          )}
        </View>
        <View style={styles.storeResultInfo}>
          <View style={styles.storeResultHeader}>
            <View style={styles.storeResultLogo}>
              {logoUrl ? (
                <Image
                  source={{ uri: logoUrl }}
                  style={styles.storeResultLogoContent}
                  resizeMode="cover"
                />
              ) : (
                <View
                  style={[
                    styles.storeResultLogoPlaceholder,
                    { backgroundColor: colors.neutral },
                  ]}
                >
                  <IconSymbol
                    name="storefront.fill"
                    size={20}
                    color={colors.border}
                  />
                </View>
              )}
            </View>
            <View style={styles.storeResultDetails}>
              <Text
                style={[styles.storeResultName, { color: colors.text }]}
                numberOfLines={2}
              >
                {item.name}
              </Text>
              <Text
                style={[
                  styles.storeResultMeta,
                  { color: colors.textSecondary },
                ]}
              >
                {item.productCount || 0} products
              </Text>
              {item.rating && (
                <View style={styles.storeResultRating}>
                  <IconSymbol name="star.fill" size={12} color="#FFD700" />
                  <Text
                    style={[
                      styles.storeResultRatingText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {item.rating.toFixed(1)}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderProduct = ({ item }: { item: any }) => {
    const imageUrl =
      item.images && item.images.length > 0
        ? getImageUrl(item.images[0], 200, 200)
        : null;
    const price = item.discountedPrice || item.price;
    const originalPrice = item.discountedPrice ? item.price : undefined;

    return (
      <TouchableOpacity
        style={styles.resultItem}
        onPress={() => handleProductPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.resultImage}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.resultImageContent}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.resultImagePlaceholder,
                { backgroundColor: colors.neutral },
              ]}
            >
              <IconSymbol name="bag.fill" size={24} color={colors.border} />
            </View>
          )}
        </View>
        <View style={styles.resultInfo}>
          <Text
            style={[styles.resultTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <View style={styles.resultMeta}>
            <View style={styles.priceRow}>
              {originalPrice && (
                <Text
                  style={[
                    styles.originalPrice,
                    { color: colors.textSecondary },
                  ]}
                >
                  ₹{originalPrice.toLocaleString("en-IN")}
                </Text>
              )}
              <Text style={[styles.resultPrice, { color: colors.tint }]}>
                ₹{price.toLocaleString("en-IN")}
              </Text>
            </View>
            {item.store && (
              <Text style={[styles.storeName, { color: colors.textSecondary }]}>
                {item.store.name}
              </Text>
            )}
          </View>
          {item.category && (
            <Text
              style={[styles.resultCategory, { color: colors.textSecondary }]}
            >
              {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header with back button and title */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Mini Store Search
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
            placeholder="Search mini stores and products..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus={true}
          />
        </View>
      </View>

      {/* Filters */}
      <View
        style={[
          styles.filtersSection,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
        >
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.filterChip,
                selectedCategory === category.id && styles.filterChipActive,
                {
                  backgroundColor:
                    selectedCategory === category.id
                      ? colors.tint
                      : colors.card,
                },
              ]}
              onPress={() => setSelectedCategory(category.id)}
            >
              <IconSymbol
                name={category.icon as any}
                size={16}
                color={
                  selectedCategory === category.id ? "#FFFFFF" : colors.text
                }
              />
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color:
                      selectedCategory === category.id
                        ? "#FFFFFF"
                        : colors.text,
                  },
                ]}
              >
                {category.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Results */}
      {storesLoading || productsLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading stores and products...
          </Text>
        </View>
      ) : (
        <>
          {/* Products Section */}
          {filteredProducts.length > 0 && (
            <View style={styles.sectionContainer}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Products
              </Text>
              <FlatList
                data={filteredProducts}
                renderItem={renderProduct}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.resultsContainer}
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
                      style={[
                        styles.emptySubtitle,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Try adjusting your search or filters
                    </Text>
                  </View>
                }
              />
            </View>
          )}

          {/* Stores Section (Moved to bottom) */}
          {filteredStores.length > 0 && (
            <View style={styles.sectionContainer}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Mini Stores
              </Text>
              <FlatList
                data={filteredStores}
                renderItem={renderStore}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.storesContainer}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptyState}>
                    <IconSymbol
                      name="storefront.fill"
                      size={64}
                      color={colors.textSecondary}
                    />
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>
                      No stores found
                    </Text>
                    <Text
                      style={[
                        styles.emptySubtitle,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Try adjusting your search or filters
                    </Text>
                  </View>
                }
              />
            </View>
          )}

          {/* Both Empty */}
          {filteredStores.length === 0 && filteredProducts.length === 0 && (
            <View style={styles.emptyState}>
              <IconSymbol
                name="magnifyingglass"
                size={64}
                color={colors.textSecondary}
              />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No stores or products found
              </Text>
              <Text
                style={[styles.emptySubtitle, { color: colors.textSecondary }]}
              >
                Try adjusting your search or filters
              </Text>
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filtersSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  sectionContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    color: "#000",
  },
  storesContainer: {
    gap: 12,
  },
  storeResultItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  storeResultImage: {
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: "hidden",
  },
  storeResultImageContent: {
    width: "100%",
    height: "100%",
  },
  storeResultImagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  storeResultInfo: {
    padding: 12,
  },
  storeResultHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  storeResultLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: "hidden",
    marginRight: 12,
  },
  storeResultLogoContent: {
    width: "100%",
    height: "100%",
  },
  storeResultLogoPlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
  },
  storeResultDetails: {
    flex: 1,
  },
  storeResultName: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  storeResultMeta: {
    fontSize: 14,
    color: "#6b7280",
  },
  storeResultRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  storeResultRatingText: {
    fontSize: 12,
    color: "#6b7280",
  },
  filterScroll: {
    marginBottom: 12,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  filterChipActive: {
    borderWidth: 0,
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: "600",
    marginLeft: 4,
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
  resultsContainer: {
    padding: 16,
    gap: 12,
  },
  resultItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 12,
  },
  resultImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: "hidden",
  },
  resultImageContent: {
    width: "100%",
    height: "100%",
  },
  resultImagePlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  resultInfo: {
    flex: 1,
    gap: 4,
  },
  resultMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    priceRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 18,
  },
  resultPrice: {
    fontSize: 14,
    fontWeight: "700",
  },
  originalPrice: {
    fontSize: 12,
    fontWeight: "500",
    textDecorationLine: "line-through",
    marginRight: 4,
  },
  resultCategory: {
    fontSize: 12,
    fontWeight: "500",
  },
  storeName: {
    fontSize: 12,
    fontWeight: "500",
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
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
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
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
});
