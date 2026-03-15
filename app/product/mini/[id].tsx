import { AddProductReviewModal } from "@/components/mini-stores/AddProductReviewModal";
import { ProductCard } from "@/components/mini-stores/ProductCard";
import { ProductReviewCard } from "@/components/mini-stores/ProductReviewCard";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useMiniStoreProductReviews } from "@/hooks/useMiniStoreProductReviews";
import {
  useMiniStoreProduct,
  useMiniStoreProducts,
} from "@/hooks/useMiniStoreProducts";
import { getImageUrl } from "@/lib/sanity";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, Image, ScrollView, Share, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

export default function MiniProductScreen() {
  const { alert: showAlert } = useCustomAlert();
  const router = useRouter();
  const { user } = useAuth();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { addItem } = useCart();

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);

  // Fetch single product
  const {
    product,
    loading: productLoading,
    error: productError,
  } = useMiniStoreProduct(id || "");

  // Fetch product reviews
  const {
    reviews,
    stats,
    loading: reviewsLoading,
    refetch: refetchReviews,
    refetchImmediately,
  } = useMiniStoreProductReviews(id || "");

  // Fetch all products for suggestions
  const { products } = useMiniStoreProducts();

  const suggestedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (item) =>
          item._id !== product._id && item.category === product.category,
      )
      .slice(0, 4);
  }, [product, products]);

  // Products from the same store
  const storeProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (item) =>
          item._id !== product._id && item.store?._id === product.store?._id,
      )
      .slice(0, 6);
  }, [product, products]);

  // Other products (different category, different store)
  const otherProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (item) =>
          item._id !== product._id &&
          item.category !== product.category &&
          item.store?._id !== product.store?._id,
      )
      .slice(0, 6);
  }, [product, products]);

  const handleShare = async () => {
    if (!product) return;

    try {
      const productUrl = `https://mujthriftz.in/product/mini/${product._id}`;
      const message = `Check out this product: ${product.title}\nPrice: ₹${(product.discountedPrice || product.price).toLocaleString("en-IN")}\n\n${productUrl}`;

      const result = await Share.share({
        message: message,
        url: productUrl,
        title: product.title,
      });

      if (result.action === Share.sharedAction) {
        console.log("Product shared successfully");
      }
    } catch (error) {
      console.error("Error sharing product:", error);
      showAlert("Share Error", "Unable to share product. Please try again.");
    }
  };

  const contentBottomPadding = Math.max(insets.bottom, 18) + 120;

  // Loading state
  if (productLoading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading product...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error or not found state
  if (productError || !product) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View style={styles.emptyState}>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Product unavailable
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            {productError
              ? "Failed to load product. Please try again."
              : "We couldn't find this item. It may have been removed or sold."}
          </Text>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: colors.tint }]}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const price = product.discountedPrice || product.price;
  const originalPrice = product.discountedPrice ? product.price : undefined;
  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : undefined;

  const imageUrl =
    product.images && product.images.length > 0
      ? getImageUrl(product.images[0], 800, 800)
      : null;

  const handleAddToCart = async () => {
    if (!product) return;

    if (!user || user.isAnonymous) {
      showAlert(
        "Sign in required",
        "Please sign in or create an account to add items to your cart.",
      );
      router.push("/(auth)/login");
      return;
    }

    if (product.hasSizes && !selectedSize) {
      showAlert(
        "Select a size",
        "Please select a size before adding this product to your cart.",
      );
      return;
    }

    setAddingToCart(true);
    try {
      await addItem({ productId: product._id, quantity: 1, selectedSize });
      router.push('/(tabs)/cart'); // Redirect to cart directly
    } catch (e) {
      showAlert(
        "Could not add to cart",
        e instanceof Error ? e.message : "Please try again.",
      );
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;

    if (!user || user.isAnonymous) {
      showAlert(
        "Sign in required",
        "Please sign in or create an account to purchase items.",
      );
      router.push("/(auth)/login");
      return;
    }

    if (product.hasSizes && !selectedSize) {
      showAlert("Select a size", "Please select a size before purchasing.");
      return;
    }

    setBuyingNow(true);
    try {
      await addItem({ productId: product._id, quantity: 1, selectedSize });
      router.push("/(tabs)/cart");
    } catch (e) {
      showAlert(
        "Could not process purchase",
        e instanceof Error ? e.message : "Please try again.",
      );
    } finally {
      setBuyingNow(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <View style={styles.header}>
        <TouchableOpacity
          style={[
            styles.headerIcon,
            { backgroundColor: isDark ? colors.neutral : "#F3F4F6" },
          ]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={22} color={colors.text} />
        </TouchableOpacity>
        {/* Single wishlist icon - top right */}
        <TouchableOpacity
          style={styles.wishlistIconButton}
          onPress={() => router.push("/wishlist")}
        >
          <IconSymbol name="heart.fill" size={20} color={colors.tint} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: contentBottomPadding },
        ]}
      >
        <View
          style={[
            styles.mediaContainer,
            { backgroundColor: isDark ? colors.neutral : "#F5F5F5" },
          ]}
        >
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.productImage}
              resizeMode="contain"
            />
          ) : (
            <LinearGradient
              colors={isDark ? ["#1F2937", "#111827"] : ["#E0E7FF", "#F8FAFC"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.mediaPlaceholder}
            >
              <IconSymbol
                name="bag.fill"
                size={48}
                color={isDark ? colors.border : "#C7D2FE"}
              />
            </LinearGradient>
          )}
          {discount && (
            <View
              style={[styles.discountPill, { backgroundColor: colors.tint }]}
            >
              <Text style={styles.discountText}>-{discount}%</Text>
            </View>
          )}
        </View>

        <View style={styles.contentSection}>
          <View style={styles.titleRow}>
            <Text
              style={[styles.productTitle, { color: colors.text, flex: 1 }]}
            >
              {product.title}
            </Text>
            <View style={styles.titleActions}>
              {stats.averageRating > 0 && (
                <View
                  style={[
                    styles.ratingPill,
                    { backgroundColor: `${colors.tint}15` },
                  ]}
                >
                  <IconSymbol name="star.fill" size={14} color={colors.tint} />
                  <Text style={[styles.ratingText, { color: colors.tint }]}>
                    {stats.averageRating.toFixed(1)}
                  </Text>
                </View>
              )}
              <TouchableOpacity
                style={[
                  styles.shareButton,
                  { backgroundColor: isDark ? colors.neutral : "#F3F4F6" },
                ]}
                onPress={handleShare}
              >
                <IconSymbol
                  name="paperplane.fill"
                  size={16}
                  color={colors.text}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Store Button - Linkable */}
          {product.store && product.store.slug?.current && (
            <TouchableOpacity
              style={styles.storeButton}
              onPress={() =>
                router.push(`/store/${product.store?.slug?.current}`)
              }
            >
              <IconSymbol
                name="storefront.fill"
                size={16}
                color={colors.tint}
              />
              <Text style={[styles.storeButtonText, { color: colors.tint }]}>
                {product.store.name}
              </Text>
              <IconSymbol name="chevron.right" size={14} color={colors.tint} />
            </TouchableOpacity>
          )}

          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.tint }]}>
              ₹{price.toLocaleString("en-IN")}
            </Text>
            {originalPrice && (
              <Text
                style={[styles.originalPrice, { color: colors.textSecondary }]}
              >
                ₹{originalPrice.toLocaleString("en-IN")}
              </Text>
            )}
          </View>

          <View style={styles.badgeRow}>
            {product.boosted && (
              <View
                style={[
                  styles.badge,
                  { backgroundColor: isDark ? colors.neutral : "#FFF9E6" },
                ]}
              >
                <IconSymbol name="bolt.fill" size={16} color="#FFD700" />
                <Text style={[styles.badgeText, { color: "#F59E0B" }]}>
                  Boosted
                </Text>
              </View>
            )}
            <View
              style={[
                styles.badge,
                { backgroundColor: isDark ? colors.neutral : "#EEF2FF" },
              ]}
            >
              <IconSymbol name="sparkles" size={16} color={colors.tint} />
              <Text style={[styles.badgeText, { color: colors.tint }]}>
                Stock: {product.stock > 0 ? product.stock : "Out of stock"}
              </Text>
            </View>
          </View>

          {/* Size Selector */}
          {product.hasSizes && product.sizes && product.sizes.length > 0 && (
            <View style={styles.sizeSection}>
              <Text style={[styles.sizeLabel, { color: colors.text }]}>
                Select Size
              </Text>
              <View style={styles.sizeGrid}>
                {product.sizes.map((sizeOption) => (
                  <TouchableOpacity
                    key={sizeOption._key}
                    style={[
                      styles.sizeOption,
                      {
                        backgroundColor:
                          selectedSize === sizeOption.size
                            ? colors.tint
                            : isDark
                              ? colors.neutral
                              : "#F3F4F6",
                        borderColor:
                          selectedSize === sizeOption.size
                            ? colors.tint
                            : "transparent",
                      },
                    ]}
                    onPress={() => setSelectedSize(sizeOption.size)}
                    disabled={sizeOption.stock === 0}
                  >
                    <Text
                      style={[
                        styles.sizeText,
                        {
                          color:
                            selectedSize === sizeOption.size
                              ? "#fff"
                              : sizeOption.stock === 0
                                ? colors.textSecondary
                                : colors.text,
                          textDecorationLine:
                            sizeOption.stock === 0 ? "line-through" : "none",
                        },
                      ]}
                    >
                      {sizeOption.size}
                    </Text>
                    {sizeOption.stock > 0 && sizeOption.stock < 5 && (
                      <Text
                        style={[
                          styles.sizeStock,
                          {
                            color:
                              selectedSize === sizeOption.size
                                ? "#fff"
                                : colors.textSecondary,
                          },
                        ]}
                      >
                        {sizeOption.stock} left
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>

        {product.description && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Product Details
            </Text>
            <Text style={[styles.sectionBody, { color: colors.textSecondary }]}>
              {product.description}
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Highlights
          </Text>
          <View style={styles.highlightGrid}>
            <View
              style={[
                styles.highlightCard,
                {
                  backgroundColor: isDark ? colors.neutral : "#F9FAFB",
                  borderColor: colors.border,
                },
              ]}
            >
              <IconSymbol
                name="checkmark.circle"
                size={20}
                color={colors.tint}
              />
              <Text style={[styles.highlightLabel, { color: colors.text }]}>
                Verified Seller
              </Text>
              <Text
                style={[styles.highlightValue, { color: colors.textSecondary }]}
              >
                Trusted campus partner
              </Text>
            </View>
            <View
              style={[
                styles.highlightCard,
                {
                  backgroundColor: isDark ? colors.neutral : "#F9FAFB",
                  borderColor: colors.border,
                },
              ]}
            >
              <IconSymbol name="clock" size={20} color={colors.tint} />
              <Text style={[styles.highlightLabel, { color: colors.text }]}>
                Fastest Delivery
              </Text>
              <Text
                style={[styles.highlightValue, { color: colors.textSecondary }]}
              >
                Quick campus delivery
              </Text>
            </View>
            <View
              style={[
                styles.highlightCard,
                {
                  backgroundColor: isDark ? colors.neutral : "#F9FAFB",
                  borderColor: colors.border,
                },
              ]}
            >
              <IconSymbol name="shield.fill" size={20} color={colors.tint} />
              <Text style={[styles.highlightLabel, { color: colors.text }]}>
                Quality Assured
              </Text>
              <Text
                style={[styles.highlightValue, { color: colors.textSecondary }]}
              >
                Verified by Thriftz
              </Text>
            </View>
          </View>
        </View>

        {/* Quality Assurance Note */}
        <View
          style={[
            styles.qualityNote,
            {
              backgroundColor: isDark ? colors.neutral : "#F0F9FF",
              borderColor: colors.tint + "30",
            },
          ]}
        >
          <View style={styles.qualityHeader}>
            <IconSymbol name="checkmark.circle" size={24} color={colors.tint} />
            <Text style={[styles.qualityTitle, { color: colors.text }]}>
              Thriftz Quality Guarantee
            </Text>
          </View>
          <Text style={[styles.qualityText, { color: colors.textSecondary }]}>
            All products sold on Thriftz are verified for quality and
            authenticity by our team. Every store owner has signed a quality
            assurance agreement, ensuring you receive genuine, high-quality
            products.
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Reviews {stats.total > 0 && `(${stats.total})`}
              </Text>
              {stats.averageRating > 0 && (
                <View style={styles.reviewStatsRow}>
                  <IconSymbol name="star.fill" size={16} color="#F59E0B" />
                  <Text
                    style={[styles.reviewStatsText, { color: colors.text }]}
                  >
                    {stats.averageRating.toFixed(1)} out of 5
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity
              style={[
                styles.writeReviewButton,
                { backgroundColor: colors.tint },
              ]}
              onPress={() => setShowReviewModal(true)}
            >
              <IconSymbol name="star.fill" size={16} color="#fff" />
              <Text style={styles.writeReviewText}>Write Review</Text>
            </TouchableOpacity>
          </View>

          {/* Rating Distribution */}
          {stats.hasReviews && (
            <View
              style={[
                styles.ratingDistribution,
                { backgroundColor: isDark ? colors.neutral : "#F9FAFB" },
              ]}
            >
              {[5, 4, 3, 2, 1].map((rating) => (
                <View key={rating} style={styles.distributionRow}>
                  <Text
                    style={[styles.distributionLabel, { color: colors.text }]}
                  >
                    {rating}★
                  </Text>
                  <View
                    style={[
                      styles.distributionBar,
                      { backgroundColor: colors.border },
                    ]}
                  >
                    <View
                      style={[
                        styles.distributionFill,
                        {
                          width: `${stats.ratingPercentages[rating as keyof typeof stats.ratingPercentages]}%`,
                          backgroundColor: colors.tint,
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[
                      styles.distributionCount,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {stats.ratings[rating as keyof typeof stats.ratings]}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Review List */}
          {reviewsLoading ? (
            <View style={styles.reviewsLoading}>
              <ActivityIndicator size="small" color={colors.tint} />
              <Text
                style={[
                  styles.reviewsLoadingText,
                  { color: colors.textSecondary },
                ]}
              >
                Loading reviews...
              </Text>
            </View>
          ) : reviews.length > 0 ? (
            <View style={styles.reviewsList}>
              {reviews.slice(0, 3).map((review) => (
                <ProductReviewCard
                  key={review._id}
                  review={review}
                  onHelpfulPress={refetchReviews}
                />
              ))}
              {reviews.length > 3 && (
                <TouchableOpacity style={styles.viewAllReviewsButton}>
                  <Text
                    style={[styles.viewAllReviewsText, { color: colors.tint }]}
                  >
                    View all {reviews.length} reviews
                  </Text>
                  <IconSymbol
                    name="chevron.right"
                    size={16}
                    color={colors.tint}
                  />
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={styles.noReviews}>
              <IconSymbol name="message.fill" size={40} color={colors.border} />
              <Text
                style={[styles.noReviewsText, { color: colors.textSecondary }]}
              >
                No reviews yet. Be the first to review this product!
              </Text>
              <TouchableOpacity
                style={[
                  styles.firstReviewButton,
                  { backgroundColor: colors.tint },
                ]}
                onPress={() => setShowReviewModal(true)}
              >
                <Text style={styles.firstReviewText}>Write First Review</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* More from same store */}
        {storeProducts.length > 0 && product.store && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                More from {product.store.name}
              </Text>
              <TouchableOpacity
                onPress={() =>
                  router.push(`/store/${product.store?.slug?.current}`)
                }
              >
                <Text style={[styles.viewAllText, { color: colors.tint }]}>
                  View all
                </Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.productsRow}
            >
              {storeProducts.map((item) => (
                <View key={item._id} style={styles.productCard}>
                  <ProductCard
                    product={item}
                    onPress={() =>
                      router.push({
                        pathname: "/product/mini/[id]",
                        params: { id: item._id },
                      })
                    }
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* You might also like (same category) */}
        {suggestedProducts.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              You might also like
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.productsRow}
            >
              {suggestedProducts.map((item) => (
                <View key={item._id} style={styles.productCard}>
                  <ProductCard
                    product={item}
                    onPress={() =>
                      router.push({
                        pathname: "/product/mini/[id]",
                        params: { id: item._id },
                      })
                    }
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Other products */}
        {otherProducts.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Other products you may like
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.productsRow}
            >
              {otherProducts.map((item) => (
                <View key={item._id} style={styles.productCard}>
                  <ProductCard
                    product={item}
                    onPress={() =>
                      router.push({
                        pathname: "/product/mini/[id]",
                        params: { id: item._id },
                      })
                    }
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 18),
          },
        ]}
      >
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.secondaryButton, { borderColor: colors.tint }]}
            onPress={handleAddToCart}
            disabled={addingToCart}
          >
            {addingToCart ? (
              <ActivityIndicator size="small" color={colors.tint} />
            ) : (
              <Text
                style={[styles.secondaryButtonText, { color: colors.tint }]}
              >
                Add to cart
              </Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: colors.tint }]}
            onPress={handleBuyNow}
            disabled={buyingNow}
          >
            {buyingNow ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>Buy now</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Review Modal */}
        {product.store && (
          <AddProductReviewModal
            visible={showReviewModal}
            onClose={() => setShowReviewModal(false)}
            productId={product._id}
            productName={product.title}
            storeId={product.store._id}
            storeName={product.store.name}
            onSuccess={refetchReviews}
            onImmediateRefetch={refetchImmediately}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingTop: 56, // Added padding at top
    flexDirection: "row",
    justifyContent: "space-between",
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerRightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  wishlistIconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingTop: 70,
  },
  mediaContainer: {
    marginHorizontal: 16,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 20,
  },
  mediaPlaceholder: {
    height: 280,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  productImage: {
    width: "100%",
    height: 280,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  discountPill: {
    position: "absolute",
    top: 16,
    left: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  discountText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12,
  },
  contentSection: {
    paddingHorizontal: 16,
    gap: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 8,
  },
  titleActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  shareButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  productTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 28,
  },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "600",
  },
  storeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
  },
  storeButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  storeName: {
    fontSize: 14,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  price: {
    fontSize: 24,
    fontWeight: "800",
  },
  originalPrice: {
    fontSize: 16,
    textDecorationLine: "line-through",
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  sizeSection: {
    marginTop: 16,
    gap: 12,
  },
  sizeLabel: {
    fontSize: 15,
    fontWeight: "600",
  },
  sizeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  sizeOption: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    minWidth: 70,
    alignItems: "center",
  },
  sizeText: {
    fontSize: 14,
    fontWeight: "600",
  },
  sizeStock: {
    fontSize: 10,
    marginTop: 2,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  sectionBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  highlightGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  highlightCard: {
    width: "48%",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 8,
  },
  highlightLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  highlightValue: {
    fontSize: 12,
  },
  qualityNote: {
    marginHorizontal: 16,
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  qualityHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  qualityTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  qualityText: {
    fontSize: 14,
    lineHeight: 20,
  },
  reviewStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  reviewStatsText: {
    fontSize: 14,
    fontWeight: "500",
  },
  writeReviewButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  writeReviewText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  ratingDistribution: {
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  distributionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  distributionLabel: {
    fontSize: 14,
    fontWeight: "600",
    width: 30,
  },
  distributionBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  distributionFill: {
    height: "100%",
    borderRadius: 4,
  },
  distributionCount: {
    fontSize: 13,
    width: 30,
    textAlign: "right",
  },
  reviewsLoading: {
    paddingVertical: 32,
    alignItems: "center",
    gap: 12,
  },
  reviewsLoadingText: {
    fontSize: 14,
  },
  reviewsList: {
    gap: 12,
  },
  viewAllReviewsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    marginTop: 8,
  },
  viewAllReviewsText: {
    fontSize: 15,
    fontWeight: "600",
  },
  noReviews: {
    paddingVertical: 40,
    alignItems: "center",
    gap: 12,
  },
  noReviewsText: {
    fontSize: 14,
    textAlign: "center",
    maxWidth: 280,
  },
  firstReviewButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  firstReviewText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  sectionAction: {
    fontSize: 14,
    fontWeight: "600",
  },
  reviewCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewAvatarText: {
    fontSize: 16,
    fontWeight: "700",
  },
  reviewMeta: {
    flex: 1,
    marginLeft: 12,
  },
  reviewName: {
    fontSize: 15,
    fontWeight: "600",
  },
  reviewDate: {
    fontSize: 13,
  },
  reviewRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  reviewRatingText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#F59E0B",
  },
  reviewComment: {
    fontSize: 14,
    lineHeight: 20,
  },
  suggestedRow: {
    gap: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  suggestedCard: {
    width: 200,
  },
  productsRow: {
    gap: 12,
    paddingTop: 8,
    paddingBottom: 4,
  },
  productCard: {
    width: 200,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: "600",
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  bottomLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  bottomPrice: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 4,
  },
  bottomActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  secondaryButton: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "700",
  },
  primaryButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
