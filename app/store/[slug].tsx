import { AddReviewModal } from "@/components/mini-stores/AddReviewModal";
import { ProductCard } from "@/components/mini-stores/ProductCard";
import { ReviewCard } from "@/components/mini-stores/ReviewCard";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useMiniStoreProducts } from "@/hooks/useMiniStoreProducts";
import {
    markReviewHelpful,
    useMiniStoreReviews,
} from "@/hooks/useMiniStoreReviews";
import { useMiniStoreBySlug } from "@/hooks/useMiniStores";
import { getImageUrl } from "@/lib/sanity";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type TabType = "products" | "reviews" | "about";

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
  const [activeTab, setActiveTab] = useState<TabType>("products");
  const [showAddReview, setShowAddReview] = useState(false);

  const {
    store,
    loading: storeLoading,
    error: storeError,
  } = useMiniStoreBySlug(slug as string);
  const { products: allProducts, loading: productsLoading } =
    useMiniStoreProducts();
  const {
    reviews,
    stats,
    loading: reviewsLoading,
  } = useMiniStoreReviews(store?._id);

  const storeProducts = useMemo(() => {
    if (!store) return [];
    return allProducts.filter((product) => product.store?._id === store._id);
  }, [allProducts, store]);

  const handleMarkHelpful = async (reviewId: string, currentCount: number) => {
    await markReviewHelpful(reviewId, currentCount);
  };

  const loading = storeLoading || productsLoading;

  if (loading) {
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
            color="#ff4444"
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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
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
          <TouchableOpacity
            style={styles.headerBackButton}
            onPress={() => router.back()}
          >
            <IconSymbol name="chevron.left" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Store Info with Logo */}
        <View style={[styles.storeInfo, { backgroundColor: colors.card }]}>
          {/* Logo Section */}
          <View style={styles.logoRow}>
            <View
              style={[
                styles.logoWrapper,
                { backgroundColor: colors.card, borderColor: colors.border },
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
              numberOfLines={3}
            >
              {store.description}
            </Text>
          )}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <View
                style={[
                  styles.statIconContainer,
                  { backgroundColor: isDark ? colors.neutral : "#FEF3C7" },
                ]}
              >
                <IconSymbol name="star.fill" size={20} color="#F59E0B" />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {stats.averageRating > 0
                  ? stats.averageRating.toFixed(1)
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
                  { backgroundColor: isDark ? colors.neutral : "#DBEAFE" },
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
                  { backgroundColor: isDark ? colors.neutral : "#DCFCE7" },
                ]}
              >
                <IconSymbol name="message.fill" size={20} color="#10B981" />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {stats.totalReviews || 0}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Reviews
              </Text>
            </View>
          </View>
        </View>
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
                  fontWeight: "600",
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
                  fontWeight: "600",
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
                  fontWeight: "600",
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
        <View style={styles.tabContent}>
          {activeTab === "products" && (
            <View style={styles.productsGrid}>
              {storeProducts.length > 0 ? (
                storeProducts.map((product) => (
                  <View key={product._id} style={styles.productCardWrapper}>
                    <ProductCard
                      product={product}
                      onPress={() =>
                        router.push(`/product/mini/${product._id}`)
                      }
                    />
                  </View>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <IconSymbol
                    name="bag.fill"
                    size={64}
                    color={colors.neutral}
                  />
                  <Text style={[styles.emptyTitle, { color: colors.text }]}>
                    No products yet
                  </Text>
                  <Text
                    style={[styles.emptyText, { color: colors.textSecondary }]}
                  >
                    This store has not listed any products yet.
                  </Text>
                </View>
              )}
            </View>
          )}
          {activeTab === "reviews" && (
            <View style={styles.reviewsSection}>
              {/* Reviews Stats */}
              {stats.totalReviews > 0 && (
                <View
                  style={[
                    styles.reviewsStats,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.statsLeft}>
                    <Text
                      style={[styles.averageRating, { color: colors.text }]}
                    >
                      {stats.averageRating.toFixed(1)}
                    </Text>
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <IconSymbol
                          key={star}
                          name="star.fill"
                          size={16}
                          color={
                            star <= Math.round(stats.averageRating)
                              ? "#F59E0B"
                              : colors.border
                          }
                        />
                      ))}
                    </View>
                    <Text
                      style={[
                        styles.totalReviews,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {stats.totalReviews}{" "}
                      {stats.totalReviews === 1 ? "review" : "reviews"}
                    </Text>
                  </View>
                  <View style={styles.statsRight}>
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <View key={rating} style={styles.ratingBar}>
                        <Text
                          style={[styles.ratingLabel, { color: colors.text }]}
                        >
                          {rating}
                        </Text>
                        <IconSymbol
                          name="star.fill"
                          size={12}
                          color="#F59E0B"
                        />
                        <View
                          style={[
                            styles.barBackground,
                            { backgroundColor: colors.border },
                          ]}
                        >
                          <View
                            style={[
                              styles.barFill,
                              {
                                backgroundColor: "#F59E0B",
                                width: `${stats.totalReviews > 0 ? (stats.ratingDistribution[rating as keyof typeof stats.ratingDistribution] / stats.totalReviews) * 100 : 0}%`,
                              },
                            ]}
                          />
                        </View>
                        <Text
                          style={[
                            styles.ratingCount,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {
                            stats.ratingDistribution[
                              rating as keyof typeof stats.ratingDistribution
                            ]
                          }
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Write Review Button */}
              <TouchableOpacity
                style={[
                  styles.writeReviewButton,
                  { backgroundColor: colors.tint },
                ]}
                onPress={() => setShowAddReview(true)}
              >
                <IconSymbol name="square.and.pencil" size={20} color="#fff" />
                <Text style={styles.writeReviewText}>Write a Review</Text>
              </TouchableOpacity>

              {/* Reviews List */}
              {reviewsLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={colors.tint} />
                </View>
              ) : reviews.length > 0 ? (
                <View style={styles.reviewsList}>
                  {reviews.map((review) => (
                    <ReviewCard
                      key={review._id}
                      review={review}
                      onHelpful={handleMarkHelpful}
                    />
                  ))}
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <IconSymbol
                    name="message.fill"
                    size={64}
                    color={colors.neutral}
                  />
                  <Text style={[styles.emptyTitle, { color: colors.text }]}>
                    No reviews yet
                  </Text>
                  <Text
                    style={[styles.emptyText, { color: colors.textSecondary }]}
                  >
                    Be the first to review this store!
                  </Text>
                </View>
              )}
            </View>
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
                  {store.paymentOptions.map((option) => (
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

      {/* Add Review Modal */}
      {store && (
        <AddReviewModal
          visible={showAddReview}
          onClose={() => setShowAddReview(false)}
          storeId={store._id}
          storeName={store.name}
        />
      )}
    </View>
  );
}

const { width } = Dimensions.get("window");
const cardWidth = (width - 48) / 2;

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 12, fontSize: 16 },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  errorTitle: { fontSize: 20, fontWeight: "600", marginTop: 16 },
  errorText: { fontSize: 14, marginTop: 8, textAlign: "center" },
  errorBackButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  header: { position: "relative" },
  banner: { width: "100%", height: 200 },
  headerBackButton: {
    position: "absolute",
    top: 16,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },

  storeInfo: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 20 },
  logoRow: {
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
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logo: { width: "100%", height: "100%" },
  logoPlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  storeHeaderInfo: { flex: 1 },
  storeName: { fontSize: 22, fontWeight: "700", marginBottom: 4 },
  storeCategory: { fontSize: 13, marginBottom: 0 },
  storeDescription: { fontSize: 14, marginBottom: 16, lineHeight: 20 },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 16,
  },
  statItem: { alignItems: "center" },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statValue: { fontSize: 18, fontWeight: "700", marginBottom: 2 },
  statLabel: { fontSize: 12 },
  tabsContainer: { flexDirection: "row", borderBottomWidth: 1, marginTop: 8 },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    position: "relative",
  },
  activeTab: {},
  tabText: { fontSize: 15 },
  tabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  tabContent: { paddingTop: 16 },
  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 8,
    gap: 12,
  },
  productCardWrapper: { width: cardWidth },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 32,
    width: "100%",
  },
  emptyTitle: { fontSize: 18, fontWeight: "600", marginTop: 16 },
  emptyText: { fontSize: 14, marginTop: 8, textAlign: "center" },
  reviewsSection: { paddingHorizontal: 16 },
  reviewsStats: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: 16,
  },
  statsLeft: {
    alignItems: "center",
    justifyContent: "center",
    paddingRight: 16,
    borderRightWidth: 1,
    borderRightColor: "rgba(0,0,0,0.1)",
  },
  averageRating: { fontSize: 48, fontWeight: "700", marginBottom: 4 },
  starsRow: { flexDirection: "row", gap: 2, marginBottom: 4 },
  totalReviews: { fontSize: 13 },
  statsRight: { flex: 1, gap: 6 },
  ratingBar: { flexDirection: "row", alignItems: "center", gap: 6 },
  ratingLabel: { fontSize: 12, fontWeight: "600", width: 12 },
  barBackground: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 3 },
  ratingCount: { fontSize: 12, width: 24, textAlign: "right" },
  writeReviewButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },
  writeReviewText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  reviewsList: { marginBottom: 16 },
  aboutSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
  },
  aboutItem: { marginBottom: 20 },
  aboutLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  aboutValue: { fontSize: 15, lineHeight: 22 },
  paymentOptions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  paymentChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  paymentChipText: { fontSize: 13, fontWeight: "500" },
});
