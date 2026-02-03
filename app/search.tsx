import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useMiniStoreProducts } from "@/hooks/useMiniStoreProducts";
import { useMiniStores } from "@/hooks/useMiniStores";
import { useProductListings } from "@/hooks/useProductListings";
import { useUserCollege } from "@/hooks/useUserCollege";
import {
  createKeywordSearchEvent,
  searchProductsByKeyword,
} from "@/lib/keywordSearch";
import { getImageUrl } from "@/lib/sanity";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CATEGORIES = [
  { id: "books", label: "Books", icon: "book.fill" },
  { id: "cycles", label: "Cycles", icon: "bicycle" },
  { id: "fashion", label: "Fashion", icon: "tshirt.fill" },
  { id: "electronics", label: "Electronics", icon: "laptopcomputer" },
  { id: "sports", label: "Sports", icon: "sportscourt.fill" },
  { id: "furniture", label: "Furniture", icon: "house.fill" },
  { id: "accessories", label: "Accessories", icon: "bag.fill" },
  { id: "other", label: "Other", icon: "sparkles" },
];

const TYPES = [
  { id: "all", label: "All Types" },
  { id: "mini-store", label: "Mini Store" },
  { id: "buy-sell", label: "Buy/Sell" },
  { id: "borrow-lend", label: "Borrow/Lend" },
];

const PRICE_RANGES = [
  { id: "under-500", label: "Under ₹500" },
  { id: "500-1000", label: "₹500 - ₹1000" },
  { id: "1000-2000", label: "₹1000 - ₹2000" },
  { id: "2000-5000", label: "₹2000 - ₹5000" },
  { id: "above-5000", label: "Above ₹5000" },
];

type SearchResult = {
  id: string;
  title: string;
  description?: string;
  price?: number;
  images: any[];
  category?: string;
  categories?: string;
  type: "mini-store" | "mini-store-product" | "marketplace";
  listingType?: "sell" | "lend";
  store?: any;
  slug?: string;
  logo?: any;
  tags?: string[];
  coverImage?: any;
  productCount?: number;
};

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    q?: string;
    type?: string;
    category?: string;
  }>();
  const { colors } = useTheme();
  const { user } = useAuth();
  const { college } = useUserCollege();

  const [searchQuery, setSearchQuery] = useState(params.q || "");
  const [selectedType, setSelectedType] = useState(params.type || "all");
  const [selectedCategory, setSelectedCategory] = useState(
    params.category || "all",
  );
  const [selectedPriceRange, setSelectedPriceRange] = useState("all");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [keywordSearchResults, setKeywordSearchResults] = useState<any[]>([]);

  // Fetch data from all sources
  const { products: miniStoreProducts, refetch: refetchMiniStore } =
    useMiniStoreProducts();
  const { stores, refetch: refetchStores } = useMiniStores();
  const { products: marketplaceProducts, refetch: refetchMarketplace } =
    useProductListings();

  // Enhanced keyword search
  const performKeywordSearch = useCallback(
    async (query: string) => {
      if (!query.trim()) {
        setKeywordSearchResults([]);
        return;
      }

      setLoading(true);
      try {
        const results = await searchProductsByKeyword(
          query.trim(),
          college?._id,
        );
        setKeywordSearchResults(results);

        // Track search event
        await createKeywordSearchEvent(query.trim(), user?.uid, results.length);
      } catch (error) {
        console.error("Error performing keyword search:", error);
        setKeywordSearchResults([]);
      } finally {
        setLoading(false);
      }
    },
    [college?._id, user?.uid],
  );

  // Combine and filter all products
  const allSearchResults = useMemo(() => {
    let results: SearchResult[] = [];

    // Add mini stores
    stores.forEach((store: any) => {
      results.push({
        id: store._id,
        title: store.name,
        description: store.description,
        images: store.coverImage ? [store.coverImage] : [],
        category: store.categories,
        type: "mini-store",
        logo: store.logo,
        coverImage: store.coverImage,
        productCount: store.productCount,
        slug: store.slug?.current,
      });
    });

    // Add mini store products
    miniStoreProducts.forEach((product) => {
      results.push({
        id: product._id,
        title: product.title,
        description: product.description,
        price: product.discountedPrice || product.price,
        images: product.images || [],
        category: product.category || "",
        type: "mini-store-product",
        store: product.store,
        slug: product._id,
      });
    });

    // Add marketplace products
    marketplaceProducts.forEach((product) => {
      const displayPrice =
        product.listingType === "sell"
          ? product.price || 0
          : product.rentalRate?.amount || 0;
      results.push({
        id: product._id,
        title: product.title,
        description: product.description,
        price: displayPrice,
        images: product.images || [],
        category: product.category,
        type: "marketplace",
        listingType: product.listingType,
        slug: product.slug?.current || product._id,
        tags: product.tags || [], // Include tags for keyword search
      });
    });

    return results;
  }, [miniStoreProducts, stores, marketplaceProducts]);

  // Filter results based on search and filters
  const filteredResults = useMemo(() => {
    let filtered = allSearchResults;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (result) =>
          result.title.toLowerCase().includes(query) ||
          (result.description &&
            result.description.toLowerCase().includes(query)) ||
          (result.tags &&
            result.tags.some((tag) => tag.toLowerCase().includes(query))) ||
          (result.category && result.category.toLowerCase().includes(query)),
      );
    }

    // Filter by type
    if (selectedType !== "all") {
      filtered = filtered.filter((result) => {
        if (selectedType === "mini-store") {
          return result.type === "mini-store";
        } else if (selectedType === "buy-sell") {
          return result.type === "marketplace" && result.listingType === "sell";
        } else if (selectedType === "borrow-lend") {
          return result.type === "marketplace" && result.listingType === "lend";
        }
        return false;
      });
    }

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (result) => result.category === selectedCategory,
      );
    }

    // Filter by price range
    if (selectedPriceRange !== "all") {
      filtered = filtered.filter((result) => {
        if (result.price === undefined) return false; // Skip mini stores from price filtering
        switch (selectedPriceRange) {
          case "under-500":
            return result.price < 500;
          case "500-1000":
            return result.price >= 500 && result.price < 1000;
          case "1000-2000":
            return result.price >= 1000 && result.price < 2000;
          case "2000-5000":
            return result.price >= 2000 && result.price < 5000;
          case "above-5000":
            return result.price >= 5000;
          default:
            return true;
        }
      });
    }

    return filtered;
  }, [
    allSearchResults,
    searchQuery,
    selectedType,
    selectedCategory,
    selectedPriceRange,
  ]);

  const handleResultPress = (result: SearchResult) => {
    if (result.type === "mini-store") {
      router.push(`/store/${result.slug}`);
    } else if (result.type === "mini-store-product") {
      router.push(`/product/mini/${result.slug}`);
    } else if (result.type === "marketplace") {
      router.push(`/product/buy-lend/${result.slug}`);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refetchMiniStore?.(),
        refetchStores?.(),
        refetchMarketplace?.(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [refetchMiniStore, refetchStores, refetchMarketplace]);

  const renderSearchResult = ({ item }: { item: SearchResult }) => {
    const imageUrl =
      item.images && item.images.length > 0
        ? getImageUrl(item.images[0], 200, 200)
        : null;

    return (
      <TouchableOpacity
        style={styles.resultItem}
        onPress={() => handleResultPress(item)}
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
            <View style={[styles.resultType, { backgroundColor: colors.tint }]}>
              <Text style={styles.resultTypeText}>
                {item.type === "mini-store"
                  ? "Store"
                  : item.type === "mini-store-product"
                    ? "Mini Store"
                    : item.listingType === "sell"
                      ? "Buy"
                      : "Rent"}
              </Text>
            </View>
            {item.price !== undefined ? (
              <Text style={[styles.resultPrice, { color: colors.tint }]}>
                ₹{item.price.toLocaleString("en-IN")}
              </Text>
            ) : (
              <View style={styles.storeMeta}>
                <Text
                  style={[
                    styles.storeProductCount,
                    { color: colors.textSecondary },
                  ]}
                >
                  {item.productCount || 0} products
                </Text>
              </View>
            )}
          </View>
          {(item.category ||
            (item.type === "mini-store" && item.categories)) && (
            <Text
              style={[styles.resultCategory, { color: colors.textSecondary }]}
            >
              {(() => {
                const category =
                  item.category ||
                  (item.type === "mini-store" && item.categories) ||
                  "";
                return category.charAt(0).toUpperCase() + category.slice(1);
              })()}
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
        <Text style={[styles.headerTitle, { color: colors.text }]}>Search</Text>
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
            placeholder="Search mini stores, products, or listings..."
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
      <View style={styles.filtersSection}>
        {/* Type Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
        >
          {TYPES.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.filterChip,
                selectedType === type.id && styles.filterChipActive,
                {
                  backgroundColor:
                    selectedType === type.id ? colors.tint : colors.card,
                },
              ]}
              onPress={() => setSelectedType(type.id)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  { color: selectedType === type.id ? "#fff" : colors.text },
                ]}
              >
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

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
                size={14}
                color={selectedCategory === category.id ? "#fff" : colors.text}
              />
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color:
                      selectedCategory === category.id ? "#fff" : colors.text,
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
      <FlatList
        data={filteredResults}
        renderItem={renderSearchResult}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.resultsContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.tint}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View
              style={[styles.emptyIcon, { backgroundColor: colors.neutral }]}
            >
              <IconSymbol
                name="magnifyingglass"
                size={48}
                color={colors.border}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {searchQuery ? "No results found" : "Start searching"}
            </Text>
            <Text
              style={[styles.emptySubtitle, { color: colors.textSecondary }]}
            >
              {searchQuery
                ? "Try adjusting your filters or search terms"
                : "Search for mini stores, products, or marketplace listings"}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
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
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    borderWidth: 1,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  filtersSection: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  filterScroll: {
    maxHeight: 40,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 6,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: "#000",
    borderColor: "#000",
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "600",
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
  resultTitle: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 18,
  },
  resultMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  storeMeta: {
    alignItems: "flex-end",
  },
  storeProductCount: {
    fontSize: 12,
    fontWeight: "500",
  },
  resultType: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  resultTypeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#fff",
  },
  resultPrice: {
    fontSize: 14,
    fontWeight: "700",
  },
  resultCategory: {
    fontSize: 12,
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
});
