import { Product, ProductCard } from "@/components/buy-lend/ProductCard";
import { HomeHeader } from "@/components/shared/HomeHeader";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { ThriftzLoader } from "@/components/ui/ThriftzLoader";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { ProductListing, useProductListings } from "@/hooks/useProductListings";
import { getImageUrl } from "@/lib/sanity";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type TabType = "all" | "sell" | "lend";
type SortType = "recent" | "popular" | "price-low" | "price-high" | "boosted";
type ViewMode = "grid" | "list";

const CATEGORIES = [
  { value: "all", label: "All", icon: "list.bullet" },
  { value: "textbooks", label: "Textbooks", icon: "book.fill" },
  { value: "electronics", label: "Electronics", icon: "laptopcomputer" },
  { value: "furniture", label: "Furniture", icon: "house.fill" },
  { value: "clothing", label: "Clothing", icon: "tshirt.fill" },
  { value: "accessories", label: "Accessories", icon: "bag.fill" },
  { value: "gaming", label: "Gaming", icon: "sportscourt.fill" },
  { value: "vehicles", label: "Vehicles", icon: "bicycle" },
  { value: "other", label: "Other", icon: "sparkles" },
] as const;

const CONDITION_MAP = {
  new: { label: "Brand New", color: "#10B981" },
  "like-new": { label: "Like New", color: "#3B82F6" },
  good: { label: "Good", color: "#F59E0B" },
  fair: { label: "Fair", color: "#F97316" },
  poor: { label: "Poor", color: "#EF4444" },
};

export default function BuyLendScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors, isDark } = useTheme();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { width } = useWindowDimensions();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortType>("recent");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [refreshing, setRefreshing] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const { user } = useAuth();
  const { products, loading, error, refetch } = useProductListings();


  useEffect(() => {
    const incoming =
      typeof params?.category === "string" ? params.category : null;
    if (!incoming) return;
    setSelectedCategory(incoming);
    setViewMode("grid");
  }, [params?.category]);

  const handleSearchPress = useCallback(() => {
    router.push("/buy-lend-search");
  }, [router]);

  const togglePriceSort = useCallback(() => {
    setSortBy((prev) => (prev === "price-low" ? "price-high" : "price-low"));
  }, []);

  const isPriceSort = sortBy === "price-low" || sortBy === "price-high";
  const priceSortLabel = sortBy === "price-high" ? "Price ↓" : "Price ↑";
  const priceSortIcon = sortBy === "price-high" ? "chevron.down" : "chevron.up";

  const filteredProducts = useMemo(() => {
    let filtered = [...products];
    if (activeTab !== "all") {
      filtered = filtered.filter((p) => p.listingType === activeTab);
    }
    if (selectedCategory !== "all") {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }
    filtered.sort((a, b) => {
      if (sortBy === "recent") {
        return (
          new Date(b._createdAt).getTime() - new Date(a._createdAt).getTime()
        );
      }
      if (sortBy === "popular") {
        // Randomize all products for market screen
        return Math.random() - 0.5;
      }
      if (sortBy === "boosted") {
        if (a.isBoosted && !b.isBoosted) return -1;
        if (!a.isBoosted && b.isBoosted) return 1;
        return (
          new Date(b._createdAt).getTime() - new Date(a._createdAt).getTime()
        );
      }
      if (sortBy === "price-low" || sortBy === "price-high") {
        const priceA =
          a.listingType === "sell" ? a.price || 0 : a.rentalRate?.amount || 0;
        const priceB =
          b.listingType === "sell" ? b.price || 0 : b.rentalRate?.amount || 0;
        return sortBy === "price-low" ? priceA - priceB : priceB - priceA;
      }
      return 0;
    });
    return filtered;
  }, [products, activeTab, selectedCategory, sortBy]);

  const featuredProducts = useMemo(() => {
    // Keep featured static: always top boosted/recent regardless of filters.
    const source = [...products];
    source.sort((a, b) => {
      if (a.isBoosted && !b.isBoosted) return -1;
      if (!a.isBoosted && b.isBoosted) return 1;
      return (
        new Date(b._createdAt).getTime() - new Date(a._createdAt).getTime()
      );
    });
    return source.slice(0, 10);
  }, [products]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleProductPress = (product: ProductListing) => {
    router.push({
      pathname: "/product/buy-lend/[slug]",
      params: { slug: product.slug.current },
    } as any);
  };

  const gridLayout = useMemo(() => {
    // Show 3 cards per row on marketplace
    const horizontalPadding = 12;
    const columnGap = 10;
    const columns = 3;

    const availableWidth = width - horizontalPadding * 2;
    const cardWidth = (availableWidth - columnGap * (columns - 1)) / columns;

    return {
      columns,
      cardWidth,
      horizontalPadding,
      columnGap,
    };
  }, [width]);

  const renderGridProductCard = (product: ProductListing) => {
    // Convert ProductListing to Product type
    const productData: Product = {
      id: product._id,
      title: product.title,
      price: product.price || 0,
      type: product.listingType as "sell" | "lend",
      condition: product.condition,
      sellerName: product.isAnonymous
        ? product.anonymousName || "Anonymous"
        : product.seller?.fullName || "Unknown User",
      sellerAvatar: "",
      images: product.images || [],
      location: "",
      postedTime: "",
      category: product.category,
      description: product.description || "",
      isNegotiable: false, // Default to false as this property doesn't exist in ProductListing
      rentPeriod: product.rentalRate?.duration,
      _id: product._id,
      listingType: product.listingType,
      rentalRate: product.rentalRate,
      isBoosted: product.isBoosted,
      slug: product.slug,
      _createdAt: product._createdAt,
      isAnonymous: product.isAnonymous,
      anonymousName: product.anonymousName,
      seller: product.seller,
    };

    return (
      <ProductCard
        product={productData}
        onPress={() => handleProductPress(product)}
        compact={gridLayout.columns === 3}
      />
    );
  };

  const renderFeaturedCard = (product: ProductListing) => {
    const imageUrl =
      product.images && product.images.length > 0
        ? getImageUrl(product.images[0], 400, 400)
        : null;
    const displayPrice =
      product.listingType === "sell"
        ? product.price
        : product.rentalRate?.amount;
    const priceLabel =
      product.listingType === "sell"
        ? ""
        : `/${product.rentalRate?.duration || "day"}`;
    const inWishlist = isInWishlist(product._id);

    return (
      <Pressable
        key={product._id}
        style={[
          styles.featureCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        onPress={() => handleProductPress(product)}
      >
        <View
          style={[styles.featureImageWrap, { backgroundColor: colors.neutral }]}
        >
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.featureImage}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[styles.imagePlaceholder, { backgroundColor: "#FFFFFF" }]}
            >
              <IconSymbol name="bag.fill" size={24} color={colors.icon} />
            </View>
          )}
          {product.isBoosted && (
            <View
              style={[styles.featureBadge, { backgroundColor: colors.tint }]}
            >
              <ThemedText style={styles.featureBadgeText}>Featured</ThemedText>
            </View>
          )}
          <TouchableOpacity
            style={[
              styles.featureHeart,
              {
                backgroundColor: `${colors.card}CC`,
                borderColor: colors.border,
              },
            ]}
            onPress={(e) => {
              e.stopPropagation();
              toggleWishlist(product._id);
            }}
          >
            <IconSymbol
              name="heart.fill"
              size={14}
              color={inWishlist ? "#FF6B9D" : colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.featureInfo}>
          <ThemedText
            style={[styles.featureTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {product.title}
          </ThemedText>
          <ThemedText style={[styles.featurePrice, { color: colors.tint }]}>
            ₹{displayPrice?.toLocaleString("en-IN")}
            {priceLabel && (
              <ThemedText
                style={[styles.priceLabel, { color: colors.textSecondary }]}
              >
                {priceLabel}
              </ThemedText>
            )}
          </ThemedText>
        </View>
      </Pressable>
    );
  };

  const renderListProductRow = (product: ProductListing) => {
    const imageUrl =
      product.images && product.images.length > 0
        ? getImageUrl(product.images[0], 300, 300)
        : null;
    const conditionInfo = CONDITION_MAP[product.condition];
    const displayPrice =
      product.listingType === "sell"
        ? product.price
        : product.rentalRate?.amount;
    const priceLabel =
      product.listingType === "sell"
        ? ""
        : `/${product.rentalRate?.duration || "day"}`;
    const inWishlist = isInWishlist(product._id);

    return (
      <Pressable
        style={[
          styles.listRow,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        onPress={() => handleProductPress(product)}
      >
        <View
          style={[styles.listImageWrap, { backgroundColor: colors.neutral }]}
        >
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.listImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.listImagePlaceholder}>
              <IconSymbol name="bag.fill" size={22} color={colors.icon} />
            </View>
          )}
        </View>

        <View style={styles.listInfo}>
          <ThemedText
            style={[styles.listTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {product.title}
          </ThemedText>

          <View style={styles.listMetaRow}>
            <View
              style={[
                styles.conditionBadge,
                { backgroundColor: `${conditionInfo.color}15` },
              ]}
            >
              <ThemedText
                style={[styles.conditionText, { color: conditionInfo.color }]}
              >
                {conditionInfo.label}
              </ThemedText>
            </View>

            <TouchableOpacity
              style={[
                styles.listWishlistButton,
                { backgroundColor: `${colors.text}0D` },
              ]}
              onPress={(e) => {
                e.stopPropagation();
                toggleWishlist(product._id);
              }}
            >
              <IconSymbol
                name="heart.fill"
                size={14}
                color={inWishlist ? "#FF6B9D" : colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <ThemedText style={[styles.listPrice, { color: colors.tint }]}>
            ₹{displayPrice?.toLocaleString("en-IN")}
            {priceLabel && (
              <ThemedText
                style={[styles.priceLabel, { color: colors.textSecondary }]}
              >
                {priceLabel}
              </ThemedText>
            )}
          </ThemedText>

          <View style={styles.sellerRow}>
            <View style={[styles.sellerAvatar, { backgroundColor: "#FFFFFF" }]}>
              <IconSymbol
                name="person.fill"
                size={12}
                color={colors.textSecondary}
              />
            </View>
            <ThemedText
              style={[styles.sellerName, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {product.isAnonymous
                ? product.anonymousName || "Anonymous"
                : product.seller?.fullName || "Unknown User"}
            </ThemedText>
          </View>
        </View>
      </Pressable>
    );
  };

  const renderItem = ({ item }: { item: ProductListing }) => {
    return viewMode === "grid"
      ? renderGridProductCard(item)
      : renderListProductRow(item);
  };

  if (loading && !refreshing) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.loadingContainer}>
          <ThriftzLoader size="large" />
          <ThemedText
            style={[styles.loadingText, { color: colors.textSecondary }]}
          >
            Loading marketplace...
          </ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !refreshing) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.errorContainer}>
          <View
            style={[
              styles.errorIcon,
              { backgroundColor: isDark ? colors.neutral : "#FEE2E2" },
            ]}
          >
            <IconSymbol
              name="exclamationmark.bubble.fill"
              size={32}
              color="#EF4444"
            />
          </View>
          <ThemedText style={[styles.errorTitle, { color: colors.text }]}>
            Oops! Something went wrong
          </ThemedText>
          <ThemedText
            style={[styles.errorText, { color: colors.textSecondary }]}
          >
            {error}
          </ThemedText>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.tint }]}
            onPress={refetch}
          >
            <ThemedText style={styles.retryButtonText}>Try Again</ThemedText>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: "#FFFFFF" }]}
      edges={["top"]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <Animated.FlatList
        key={viewMode === "grid" ? `grid-${gridLayout.columns}` : "list"}
        data={filteredProducts}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        numColumns={viewMode === "grid" ? gridLayout.columns : 1}
        columnWrapperStyle={
          viewMode === "grid"
            ? {
              paddingHorizontal: gridLayout.horizontalPadding,
              gap: gridLayout.columnGap,
              justifyContent: "space-between",
            }
            : undefined
        }
        contentContainerStyle={styles.scrollContent}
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
            tintColor={colors.tint}
            colors={[colors.tint]}
          />
        }
        ListHeaderComponent={
          <>
            <HomeHeader
              searchPlaceholder="Search marketplace..."
              onSearchPress={handleSearchPress}
            />
            <View
              style={[
                styles.filtersContainer,
                {
                  backgroundColor: colors.card,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={styles.marketHeaderRow}>
                <View style={styles.headerTextContainer}>
                  <ThemedText style={[styles.title, { color: colors.text }]}>
                    Marketplace
                  </ThemedText>
                  <ThemedText
                    style={[styles.subtitle, { color: colors.textSecondary }]}
                  >
                    Buy or lend pre-loved products
                  </ThemedText>
                </View>
                <TouchableOpacity
                  style={[
                    styles.createListingBtn,
                    {
                      backgroundColor: `${colors.tint}12`,
                      borderColor: `${colors.tint}40`,
                    },
                  ]}
                  onPress={() => {
                    if (!user) {
                      router.push("/(auth)/login");
                    } else {
                      router.push({ pathname: "/create-listing" } as any);
                    }
                  }}
                  activeOpacity={0.8}
                >
                  <IconSymbol name="tag.fill" size={16} color={colors.tint} />
                  <ThemedText
                    style={[styles.createListingText, { color: colors.tint }]}
                  >
                    Create
                  </ThemedText>
                </TouchableOpacity>
              </View>

              {/* Clean Filter Bar */}
              <View style={styles.filterBarContainer}>
                <View style={[styles.tabs, { backgroundColor: colors.card }]}>
                  {(["all", "sell", "lend"] as TabType[]).map((tab) => (
                    <TouchableOpacity
                      key={tab}
                      style={[
                        styles.tab,
                        activeTab === tab && { backgroundColor: colors.tint },
                      ]}
                      onPress={() => setActiveTab(tab)}
                      activeOpacity={0.7}
                    >
                      <ThemedText
                        style={[
                          styles.tabText,
                          {
                            color:
                              activeTab === tab
                                ? "#FFFFFF"
                                : colors.textSecondary,
                          },
                        ]}
                      >
                        {tab === "all"
                          ? "All"
                          : tab === "sell"
                            ? "Buy"
                            : "Rent"}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={[
                    styles.filterButton,
                    {
                      backgroundColor:
                        selectedCategory !== "all" || sortBy !== "recent"
                          ? `${colors.tint}15`
                          : colors.card,
                      borderColor:
                        selectedCategory !== "all" || sortBy !== "recent"
                          ? colors.tint
                          : colors.border,
                    },
                  ]}
                  onPress={() => setFilterModalVisible(true)}
                  activeOpacity={0.7}
                >
                  <IconSymbol
                    name="line.3.horizontal.decrease"
                    size={16}
                    color={
                      selectedCategory !== "all" || sortBy !== "recent"
                        ? colors.tint
                        : colors.textSecondary
                    }
                  />
                  <ThemedText
                    style={[
                      styles.filterButtonText,
                      {
                        color:
                          selectedCategory !== "all" || sortBy !== "recent"
                            ? colors.tint
                            : colors.textSecondary,
                      },
                    ]}
                  >
                    Filter
                  </ThemedText>
                  {(selectedCategory !== "all" || sortBy !== "recent") && (
                    <View
                      style={[
                        styles.filterBadge,
                        { backgroundColor: colors.tint },
                      ]}
                    >
                      <ThemedText style={styles.filterBadgeText}>•</ThemedText>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              {/* Filter Modal */}
              <Modal
                visible={filterModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setFilterModalVisible(false)}
              >
                <View style={styles.modalOverlay}>
                  <Pressable
                    style={styles.modalBackdrop}
                    onPress={() => setFilterModalVisible(false)}
                  />
                  <View
                    style={[
                      styles.modalContent,
                      { backgroundColor: colors.card },
                    ]}
                  >
                    <View style={styles.modalHeader}>
                      <ThemedText
                        style={[styles.modalTitle, { color: colors.text }]}
                      >
                        Filters
                      </ThemedText>
                      <TouchableOpacity
                        onPress={() => setFilterModalVisible(false)}
                      >
                        <IconSymbol
                          name="chevron.left"
                          size={24}
                          color={colors.textSecondary}
                        />
                      </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                      {/* Sort Section */}
                      <View style={styles.modalSection}>
                        <ThemedText
                          style={[
                            styles.modalSectionTitle,
                            { color: colors.textSecondary },
                          ]}
                        >
                          SORT BY
                        </ThemedText>
                        {[
                          {
                            key: "recent" as SortType,
                            label: "Recent",
                            icon: "clock" as const,
                          },
                          {
                            key: "popular" as SortType,
                            label: "Popular",
                            icon: "star.fill" as const,
                          },
                          {
                            key: "boosted" as SortType,
                            label: "Boosted",
                            icon: "star.fill" as const,
                          },
                          {
                            key: "price-low" as SortType,
                            label: "Price: Low to High",
                            icon: "chevron.up" as const,
                          },
                          {
                            key: "price-high" as SortType,
                            label: "Price: High to Low",
                            icon: "chevron.down" as const,
                          },
                        ].map((sort) => (
                          <TouchableOpacity
                            key={sort.key}
                            style={[
                              styles.modalOption,
                              sortBy === sort.key && {
                                backgroundColor: `${colors.tint}10`,
                              },
                            ]}
                            onPress={() => setSortBy(sort.key)}
                          >
                            <IconSymbol
                              name={sort.icon}
                              size={18}
                              color={
                                sortBy === sort.key
                                  ? colors.tint
                                  : colors.textSecondary
                              }
                            />
                            <ThemedText
                              style={[
                                styles.modalOptionText,
                                {
                                  color:
                                    sortBy === sort.key
                                      ? colors.tint
                                      : colors.text,
                                  fontWeight:
                                    sortBy === sort.key ? "600" : "500",
                                },
                              ]}
                            >
                              {sort.label}
                            </ThemedText>
                            {sortBy === sort.key && (
                              <IconSymbol
                                name="checkmark.circle"
                                size={20}
                                color={colors.tint}
                              />
                            )}
                          </TouchableOpacity>
                        ))}
                      </View>

                      {/* Category Section */}
                      <View
                        style={[
                          styles.modalSection,
                          { borderTopWidth: 1, borderTopColor: colors.border },
                        ]}
                      >
                        <ThemedText
                          style={[
                            styles.modalSectionTitle,
                            { color: colors.textSecondary },
                          ]}
                        >
                          CATEGORY
                        </ThemedText>
                        {CATEGORIES.map((cat) => (
                          <TouchableOpacity
                            key={cat.value}
                            style={[
                              styles.modalOption,
                              selectedCategory === cat.value && {
                                backgroundColor: `${colors.tint}10`,
                              },
                            ]}
                            onPress={() => setSelectedCategory(cat.value)}
                          >
                            <IconSymbol
                              name={cat.icon as any}
                              size={18}
                              color={
                                selectedCategory === cat.value
                                  ? colors.tint
                                  : colors.textSecondary
                              }
                            />
                            <ThemedText
                              style={[
                                styles.modalOptionText,
                                {
                                  color:
                                    selectedCategory === cat.value
                                      ? colors.tint
                                      : colors.text,
                                  fontWeight:
                                    selectedCategory === cat.value
                                      ? "600"
                                      : "500",
                                },
                              ]}
                            >
                              {cat.label}
                            </ThemedText>
                            {selectedCategory === cat.value && (
                              <IconSymbol
                                name="checkmark.circle"
                                size={20}
                                color={colors.tint}
                              />
                            )}
                          </TouchableOpacity>
                        ))}
                      </View>
                    </ScrollView>

                    {/* Reset & Apply Buttons */}
                    <View style={styles.modalFooter}>
                      <TouchableOpacity
                        style={[
                          styles.modalResetButton,
                          { borderColor: colors.border },
                        ]}
                        onPress={() => {
                          setSortBy("recent");
                          setSelectedCategory("all");
                        }}
                      >
                        <ThemedText
                          style={[
                            styles.modalResetText,
                            { color: colors.text },
                          ]}
                        >
                          Reset
                        </ThemedText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.modalApplyButton,
                          { backgroundColor: colors.tint },
                        ]}
                        onPress={() => setFilterModalVisible(false)}
                      >
                        <ThemedText style={styles.modalApplyText}>
                          Apply Filters
                        </ThemedText>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </Modal>

              <View
                style={[
                  styles.viewToggle,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                  },
                ]}
              >
                <TouchableOpacity
                  style={[
                    styles.viewToggleBtn,
                    viewMode === "grid" && {
                      backgroundColor: `${colors.tint}18`,
                    },
                  ]}
                  onPress={() => setViewMode("grid")}
                  activeOpacity={0.7}
                >
                  <IconSymbol
                    name="square.grid.2x2.fill"
                    size={16}
                    color={
                      viewMode === "grid" ? colors.tint : colors.textSecondary
                    }
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.viewToggleBtn,
                    viewMode === "list" && {
                      backgroundColor: `${colors.tint}18`,
                    },
                  ]}
                  onPress={() => setViewMode("list")}
                  activeOpacity={0.7}
                >
                  <IconSymbol
                    name="list.bullet"
                    size={16}
                    color={
                      viewMode === "list" ? colors.tint : colors.textSecondary
                    }
                  />
                </TouchableOpacity>
              </View>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: isDark ? colors.neutral : "#FFFFFF" },
              ]}
            >
              <IconSymbol name="bag.fill" size={48} color={colors.tint} />
            </View>
            <ThemedText style={[styles.emptyTitle, { color: colors.text }]}>
              No Listings Yet
            </ThemedText>
            <ThemedText
              style={[
                styles.emptyText,
                {
                  color: colors.textSecondary,
                  textAlign: "center",
                  paddingHorizontal: 30,
                },
              ]}
            >
              Be the first to list items at your college!
            </ThemedText>
            <ThemedText
              style={[
                styles.emptyText,
                {
                  color: colors.textSecondary,
                  textAlign: "center",
                  paddingHorizontal: 30,
                  marginTop: 8,
                },
              ]}
            >
              Tap the + button below to create your first listing
            </ThemedText>
          </View>
        }
        ItemSeparatorComponent={
          viewMode === "list" ? () => <View style={{ height: 8 }} /> : undefined
        }
        ListFooterComponent={<View style={styles.bottomSpacing} />}
      />

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.tint }]}
        onPress={() => router.push({ pathname: "/create-listing" } as any)}
        activeOpacity={0.8}
      >
        <IconSymbol name="tag.fill" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 16, paddingTop: 4 },

  filtersContainer: {
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  marketHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    marginBottom: 12,
    gap: 10,
  },
  headerTextContainer: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    paddingHorizontal: 12,
    marginBottom: 2,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "500",
    paddingHorizontal: 12,
    letterSpacing: -0.1,
  },
  createListingBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  createListingText: {
    fontSize: 14,
    fontWeight: "700",
  },
  guestContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 16,
  },
  guestIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  guestTitle: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
  },
  guestSubtitle: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 8,
  },
  signInButton: {
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  signInButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  filterBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: "600",
  },
  filterBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 2,
  },
  filterBadgeText: {
    fontSize: 8,
    color: "#FFFFFF",
    fontWeight: "900",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  modalSection: {
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  modalSectionTitle: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
  },
  modalOptionText: {
    fontSize: 15,
    flex: 1,
  },
  modalFooter: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  modalResetButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
  },
  modalResetText: {
    fontSize: 15,
    fontWeight: "700",
  },
  modalApplyButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  modalApplyText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  sectionRow: {
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 4,
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 14, fontWeight: "900" },
  sectionHint: { fontSize: 11, fontWeight: "700" },

  featureRow: { paddingHorizontal: 12, paddingBottom: 6, gap: 8 },
  featureCard: {
    width: 150,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  featureImageWrap: { width: "100%", aspectRatio: 1, position: "relative" },
  featureImage: { width: "100%", height: "100%" },
  featureBadge: {
    position: "absolute",
    left: 8,
    top: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 999,
  },
  featureBadgeText: { color: "#FFFFFF", fontSize: 9, fontWeight: "800" },
  featureHeart: {
    position: "absolute",
    right: 8,
    top: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  featureInfo: { padding: 9, gap: 3 },
  featureTitle: { fontSize: 11, fontWeight: "800", lineHeight: 15 },
  featurePrice: { fontSize: 12, fontWeight: "900" },

  tabs: { flexDirection: "row", flex: 1, borderRadius: 10, padding: 3, gap: 3 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 7, alignItems: "center" },
  tabText: { fontSize: 13, fontWeight: "600" },

  viewToggle: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  viewToggleBtn: {
    width: 36,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  productCard: {
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  imageContainer: { width: "100%", aspectRatio: 1, position: "relative" },
  productImage: { width: "100%", height: "100%" },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  boostedBadge: {
    position: "absolute",
    top: 6,
    left: 6,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 6,
    padding: 4,
  },
  wishlistButton: {
    position: "absolute",
    bottom: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  productInfo: { padding: 8, gap: 6 },
  productTitle: {
    fontSize: 12,
    fontWeight: "800",
    lineHeight: 16,
    minHeight: 32,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  conditionBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
  conditionText: { fontSize: 9, fontWeight: "700" },
  smallPill: {
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 999,
  },
  smallPillText: { fontSize: 9, fontWeight: "800" },
  price: { fontSize: 13, fontWeight: "900" },
  priceLabel: { fontSize: 10, fontWeight: "600" },

  listRow: {
    flexDirection: "row",
    gap: 10,
    marginHorizontal: 12,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  listImageWrap: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
  },
  listImage: {
    width: "100%",
    height: "100%",
  },
  listImagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  listInfo: {
    flex: 1,
    minHeight: 80,
    justifyContent: "space-between",
  },
  listTitle: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: -0.2,
    lineHeight: 17,
  },
  listMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  listWishlistButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  listPrice: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: -0.2,
  },

  sellerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sellerAvatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  sellerName: { fontSize: 12, fontWeight: "700" },

  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 12, fontSize: 16 },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  errorIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  errorText: { fontSize: 14, textAlign: "center", marginBottom: 24 },
  retryButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  retryButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  bottomSpacing: { height: 100 },
});
