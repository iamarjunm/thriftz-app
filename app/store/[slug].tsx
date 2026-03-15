import { ProductCard } from "@/components/mini-stores/ProductCard";
import { StoreReviewsSection } from "@/components/mini-stores/StoreReviewsSection";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useMiniStoreProducts } from "@/hooks/useMiniStoreProducts";
import { useMiniStoreBySlug } from "@/hooks/useMiniStores";
import { useSanityStoreReviewStats } from "@/hooks/useSanityReviews";
import { getImageUrl } from "@/lib/sanity";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

type TabType = "products" | "reviews" | "about";
type ViewMode = "grid" | "list";
type SortOption = "recent" | "price-low" | "price-high" | "name";

const CATEGORY_MAP: Record<string, string> = {
  "clothing-fashion": "Fashion & Apparel",
  electronics: "Electronics",
  books: "Books & Stationery",
  accessories: "Accessories",
  "home-garden": "Home & Garden",
  "sports-outdoors": "Sports Equipment",
  "beauty-health": "Beauty & Health",
  flowers: "Flowers",
  other: "Other",
};

export default function StoreDetailScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabType>("products");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const {
    store,
    loading: storeLoading,
    error: storeError,
  } = useMiniStoreBySlug(slug as string);
  const { products: allProducts, loading: productsLoading, refetch } =
    useMiniStoreProducts();
  const { stats: reviewStats } = useSanityStoreReviewStats(store?._id);

  const storeProducts = useMemo(() => {
    if (!store) return [];
    return allProducts.filter((product) => product.store?._id === store._id);
  }, [allProducts, store]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = [...storeProducts];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.title.toLowerCase().includes(query) ||
          (product.description &&
            product.description.toLowerCase().includes(query)) ||
          (product.category && product.category.toLowerCase().includes(query))
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(
        (product) => product.category && product.category === selectedCategory
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return (a.discountedPrice || a.price || 0) - (b.discountedPrice || b.price || 0);
        case "price-high":
          return (b.discountedPrice || b.price || 0) - (a.discountedPrice || a.price || 0);
        case "name":
          return a.title.localeCompare(b.title);
        case "recent":
        default:
          return (
            new Date(b._createdAt || 0).getTime() -
            new Date(a._createdAt || 0).getTime()
          );
      }
    });

    return filtered;
  }, [storeProducts, searchQuery, selectedCategory, sortBy]);

  const productsByCategory = useMemo(() => {
    const grouped: Record<string, typeof filteredProducts> = {};
    const others: typeof filteredProducts = [];

    filteredProducts.forEach((product) => {
      const cat = product.category;
      if (cat && CATEGORY_MAP[cat] && cat !== "other") {
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(product);
      } else {
        others.push(product);
      }
    });

    return { grouped, others };
  }, [filteredProducts]);

  const { grouped, others } = productsByCategory;

  // Get unique categories for filter
  const availableCategories = useMemo(() => {
    const cats = new Set(
      storeProducts
        .map((p) => p.category)
        .filter((cat): cat is string => Boolean(cat))
    );
    return Array.from(cats);
  }, [storeProducts]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const loading = storeLoading || productsLoading;

  const sortOptions = [
    { label: "Newest First", value: "recent", icon: "clock.fill" },
    { label: "Price: Low to High", value: "price-low", icon: "arrow.up" },
    { label: "Price: High to Low", value: "price-high", icon: "arrow.down" },
    { label: "Name (A-Z)", value: "name", icon: "textformat" },
  ];

  if (loading && !refreshing) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading store...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (storeError || !store) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.errorContainer}>
          <IconSymbol
            name="exclamationmark.bubble.fill"
            size={64}
            color={colors.alert}
          />
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            Store not found
          </Text>
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>
            {storeError ||
              "This store may have been removed or the link is incorrect."}
          </Text>
          <TouchableOpacity
            style={[styles.errorBackButton, { backgroundColor: colors.tint }]}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const categoryDisplay = CATEGORY_MAP[store.categories] || store.categories;
  const bannerUrl = store.coverImage
    ? getImageUrl(store.coverImage, 800, 300)
    : null;
  const logoUrl = store.logo ? getImageUrl(store.logo, 200, 200) : null;

  const renderProduct = ({ item }: { item: any }) => (
    <View
      style={[
        viewMode === "grid" ? styles.gridCardWrapper : styles.listCardWrapper,
      ]}
    >
      <ProductCard
        product={item}
        onPress={() => router.push(`/product/mini/${item._id}`)}
        cardWidth={viewMode === "grid" ? (Dimensions.get("window").width - 48) / 2 : undefined}
      />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      {/* Sticky Header */}
      <View
        style={[
          styles.stickyHeader,
          {
            backgroundColor: colors.card,
            paddingTop: insets.top,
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
            <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
              {store.name}
            </Text>
          </View>
          <View style={styles.headerButton} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.tint}
            colors={[colors.tint]}
          />
        }
      >
        {/* Banner Section */}
        <View style={styles.bannerSection}>
          {bannerUrl ? (
            <Image
              source={{ uri: bannerUrl }}
              style={styles.banner}
              resizeMode="cover"
            />
          ) : (
            <LinearGradient
              colors={
                isDark
                  ? [colors.tint, colors.tint + "CC"]
                  : ["#7B61FF", "#9C8BFF"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.banner}
            />
          )}
        </View>

        {/* Store Info Card */}
        <View style={[styles.storeInfoCard, { backgroundColor: colors.card }]}>
          <View style={styles.storeInfoHeader}>
            <View
              style={[
                styles.logoWrapper,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              {logoUrl ? (
                <Image
                  source={{ uri: logoUrl }}
                  style={styles.logo}
                  resizeMode="cover"
                />
              ) : (
                <View
                  style={[
                    styles.logoPlaceholder,
                    { backgroundColor: colors.neutral },
                  ]}
                >
                  <IconSymbol
                    name="storefront.fill"
                    size={40}
                    color={colors.textSecondary}
                  />
                </View>
              )}
            </View>
            <View style={styles.storeHeaderInfo}>
              <Text style={[styles.storeName, { color: colors.text }]}>
                {store.name}
              </Text>
              <Text
                style={[styles.storeCategory, { color: colors.textSecondary }]}
              >
                {categoryDisplay}
              </Text>
            </View>
          </View>

          {store.description && (
            <Text
              style={[styles.storeDescription, { color: colors.textSecondary }]}
              numberOfLines={2}
            >
              {store.description}
            </Text>
          )}

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <View
                style={[
                  styles.statIconContainer,
                  {
                    backgroundColor: isDark
                      ? "rgba(251, 191, 36, 0.15)"
                      : "#FEF3C7",
                  },
                ]}
              >
                <IconSymbol name="star.fill" size={20} color="#F59E0B" />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {reviewStats.averageRating > 0
                  ? reviewStats.averageRating.toFixed(1)
                  : "N/A"}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Rating
              </Text>
            </View>
            <View style={styles.statItem}>
              <View
                style={[
                  styles.statIconContainer,
                  {
                    backgroundColor: isDark
                      ? "rgba(59, 130, 246, 0.15)"
                      : "#DBEAFE",
                  },
                ]}
              >
                <IconSymbol name="bag.fill" size={20} color="#3B82F6" />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {store.productCount || 0}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Products
              </Text>
            </View>
            <View style={styles.statItem}>
              <View
                style={[
                  styles.statIconContainer,
                  {
                    backgroundColor: isDark
                      ? "rgba(16, 185, 129, 0.15)"
                      : "#DCFCE7",
                  },
                ]}
              >
                <IconSymbol name="message.fill" size={20} color="#10B981" />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {reviewStats.totalReviews}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Reviews
              </Text>
            </View>
          </View>
        </View>

        {/* Tabs */}
        <View
          style={[
            styles.tabsContainer,
            { backgroundColor: colors.card, borderBottomColor: colors.border },
          ]}
        >
          <TouchableOpacity
            style={[styles.tab, activeTab === "products" && styles.activeTab]}
            onPress={() => setActiveTab("products")}
          >
            <Text
              style={[
                styles.tabText,
                { color: colors.textSecondary },
                activeTab === "products" && {
                  color: colors.tint,
                  fontWeight: "700",
                },
              ]}
            >
              Products
            </Text>
            {activeTab === "products" && (
              <View
                style={[styles.tabIndicator, { backgroundColor: colors.tint }]}
              />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "reviews" && styles.activeTab]}
            onPress={() => setActiveTab("reviews")}
          >
            <Text
              style={[
                styles.tabText,
                { color: colors.textSecondary },
                activeTab === "reviews" && {
                  color: colors.tint,
                  fontWeight: "700",
                },
              ]}
            >
              Reviews
            </Text>
            {activeTab === "reviews" && (
              <View
                style={[styles.tabIndicator, { backgroundColor: colors.tint }]}
              />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "about" && styles.activeTab]}
            onPress={() => setActiveTab("about")}
          >
            <Text
              style={[
                styles.tabText,
                { color: colors.textSecondary },
                activeTab === "about" && {
                  color: colors.tint,
                  fontWeight: "700",
                },
              ]}
            >
              About
            </Text>
            {activeTab === "about" && (
              <View
                style={[styles.tabIndicator, { backgroundColor: colors.tint }]}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {activeTab === "products" && (
            <View style={styles.productsContainer}>
              {/* Search and Controls */}
              <View
                style={[
                  styles.controlsSection,
                  { backgroundColor: colors.card, borderBottomColor: colors.border },
                ]}
              >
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
                    placeholder="Search products..."
                    placeholderTextColor={colors.textSecondary}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                  />
                  {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery("")}>
                      <IconSymbol
                        name="xmark"
                        size={16}
                        color={colors.textSecondary}
                      />
                    </TouchableOpacity>
                  )}
                </View>

                <View style={styles.controlsRow}>
                  <TouchableOpacity
                    style={[
                      styles.sortButton,
                      {
                        backgroundColor: isDark ? colors.neutral : "#f5f5f5",
                      },
                    ]}
                    onPress={() => setShowSortMenu(!showSortMenu)}
                  >
                    <IconSymbol name="chevron.up" size={16} color={colors.text} />
                    <Text style={[styles.sortButtonText, { color: colors.text }]}>
                      Sort
                    </Text>
                  </TouchableOpacity>

                  <View style={styles.viewToggleContainer}>
                    <Text
                      style={[styles.viewToggleLabel, { color: colors.textSecondary }]}
                    >
                      View:
                    </Text>
                    <View style={styles.viewToggleButtons}>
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
                    </View>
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
                      },
                    ]}
                  >
                    {sortOptions.map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={[
                          styles.sortOption,
                          sortBy === option.value && {
                            backgroundColor: isDark ? colors.neutral : "#f0f0f0",
                          },
                        ]}
                        onPress={() => {
                          setSortBy(option.value as SortOption);
                          setShowSortMenu(false);
                        }}
                      >
                        <IconSymbol
                          name={option.icon as any}
                          size={16}
                          color={
                            sortBy === option.value
                              ? colors.tint
                              : colors.textSecondary
                          }
                        />
                        <Text
                          style={[
                            styles.sortOptionText,
                            {
                              color:
                                sortBy === option.value ? colors.tint : colors.text,
                            },
                          ]}
                        >
                          {option.label}
                        </Text>
                        {sortBy === option.value && (
                          <IconSymbol name="checkmark" size={16} color={colors.tint} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                {/* Category Filter */}
                {availableCategories.length > 0 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoriesContainer}
                  >
                    <TouchableOpacity
                      style={[
                        styles.categoryChip,
                        {
                          backgroundColor:
                            selectedCategory === null
                              ? colors.tint
                              : isDark
                                ? colors.neutral
                                : "#f5f5f5",
                        },
                      ]}
                      onPress={() => setSelectedCategory(null)}
                    >
                      <Text
                        style={[
                          styles.categoryChipText,
                          {
                            color:
                              selectedCategory === null
                                ? "#fff"
                                : colors.textSecondary,
                          },
                        ]}
                      >
                        All
                      </Text>
                    </TouchableOpacity>
                    {availableCategories.map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        style={[
                          styles.categoryChip,
                          {
                            backgroundColor:
                              selectedCategory === cat
                                ? colors.tint
                                : isDark
                                  ? colors.neutral
                                  : "#f5f5f5",
                          },
                        ]}
                        onPress={() =>
                          setSelectedCategory(
                            selectedCategory === cat ? null : (cat || null)
                          )
                        }
                      >
                        <Text
                          style={[
                            styles.categoryChipText,
                            {
                              color:
                                selectedCategory === cat
                                  ? "#fff"
                                  : colors.textSecondary,
                            },
                          ]}
                        >
                          {cat ? (CATEGORY_MAP[cat] || cat) : ""}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>

              {/* Products Display */}
              {filteredProducts.length > 0 ? (
                viewMode === "grid" ? (
                  <FlatList
                    data={filteredProducts}
                    renderItem={renderProduct}
                    keyExtractor={(item) => item._id}
                    numColumns={2}
                    scrollEnabled={false}
                    columnWrapperStyle={styles.gridRow}
                    contentContainerStyle={styles.gridContent}
                    ListHeaderComponent={
                      <View style={styles.resultsHeader}>
                        <Text style={[styles.resultsCount, { color: colors.text }]}>
                          {filteredProducts.length}{" "}
                          {filteredProducts.length === 1 ? "product" : "products"}
                        </Text>
                      </View>
                    }
                  />
                ) : (
                  <View style={styles.listContent}>
                    <View style={styles.resultsHeader}>
                      <Text style={[styles.resultsCount, { color: colors.text }]}>
                        {filteredProducts.length}{" "}
                        {filteredProducts.length === 1 ? "product" : "products"}
                      </Text>
                    </View>
                    {filteredProducts.map((product) => (
                      <View key={product._id}>
                        {renderProduct({ item: product })}
                      </View>
                    ))}
                  </View>
                )
              ) : (
                <View style={styles.emptyState}>
                  <IconSymbol
                    name="bag.fill"
                    size={80}
                    color={isDark ? colors.neutral : "#d1d5db"}
                  />
                  <Text style={[styles.emptyTitle, { color: colors.text }]}>
                    {searchQuery || selectedCategory
                      ? "No products found"
                      : "No products yet"}
                  </Text>
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    {searchQuery || selectedCategory
                      ? "Try adjusting your search or filters"
                      : "This store has not listed any products yet."}
                  </Text>
                  {(searchQuery || selectedCategory) && (
                    <TouchableOpacity
                      style={[
                        styles.clearFiltersButton,
                        { borderColor: colors.tint },
                      ]}
                      onPress={() => {
                        setSearchQuery("");
                        setSelectedCategory(null);
                      }}
                    >
                      <Text
                        style={[styles.clearFiltersText, { color: colors.tint }]}
                      >
                        Clear Filters
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          )}

          {activeTab === "reviews" && (
            <StoreReviewsSection
              storeId={store._id}
              storeName={store.name}
              showWriteReviewButton={true}
              initialRating={reviewStats.averageRating}
              initialReviewCount={reviewStats.totalReviews}
            />
          )}

          {activeTab === "about" && (
            <View
              style={[styles.aboutSection, { backgroundColor: colors.card }]}
            >
              {store.description && (
                <View style={styles.aboutItem}>
                  <Text
                    style={[styles.aboutLabel, { color: colors.textSecondary }]}
                  >
                    Description
                  </Text>
                  <Text style={[styles.aboutValue, { color: colors.text }]}>
                    {store.description}
                  </Text>
                </View>
              )}
              <View style={styles.aboutItem}>
                <Text
                  style={[styles.aboutLabel, { color: colors.textSecondary }]}
                >
                  Category
                </Text>
                <Text style={[styles.aboutValue, { color: colors.text }]}>
                  {categoryDisplay}
                </Text>
              </View>
              <View style={styles.aboutItem}>
                <Text
                  style={[styles.aboutLabel, { color: colors.textSecondary }]}
                >
                  Payment Options
                </Text>
                <View style={styles.paymentOptions}>
                  {store.paymentOptions.map((option: string) => (
                    <View
                      key={option}
                      style={[
                        styles.paymentChip,
                        {
                          backgroundColor: isDark ? colors.neutral : "#F3F4F6",
                        },
                      ]}
                    >
                      <Text
                        style={[styles.paymentChipText, { color: colors.text }]}
                      >
                        {option === "prepaid" ? "Prepaid" : "Cash on Delivery"}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  stickyHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    borderBottomWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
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
    fontSize: 18,
    fontWeight: "700",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "500",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 20,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 15,
    marginTop: 8,
    textAlign: "center",
    marginBottom: 24,
  },
  errorBackButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  bannerSection: {
    marginTop: 60,
  },
  banner: {
    width: "100%",
    height: 220,
  },
  storeInfoCard: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 20,
    marginTop: -30,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  storeInfoHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  logoWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  logoPlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  storeHeaderInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  storeCategory: {
    fontSize: 14,
    fontWeight: "500",
  },
  storeDescription: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  statItem: {
    alignItems: "center",
  },
  statIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  tabsContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    position: "relative",
  },
  activeTab: {},
  tabText: {
    fontSize: 15,
    fontWeight: "500",
  },
  tabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  tabContent: {
    paddingTop: 0,
  },
  productsContainer: {
    paddingBottom: 40,
  },
  controlsSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  sortButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  sortMenu: {
    marginTop: 8,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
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
  categoriesContainer: {
    paddingVertical: 8,
    gap: 10,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  resultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  resultsCount: {
    fontSize: 16,
    fontWeight: "700",
  },
  gridContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  gridRow: {
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 12,
  },
  gridCardWrapper: {
    flex: 1,
    maxWidth: "48%",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  listCardWrapper: {
    marginBottom: 16,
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
  clearFiltersText: {
    fontSize: 15,
    fontWeight: "600",
  },
  aboutSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  aboutItem: {
    marginBottom: 24,
  },
  aboutLabel: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  aboutValue: {
    fontSize: 15,
    lineHeight: 22,
  },
  paymentOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  paymentChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  paymentChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
