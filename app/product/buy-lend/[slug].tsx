import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useWishlist } from "@/contexts/WishlistContext";
import {
  useProductBySlug,
  useProductListings,
} from "@/hooks/useProductListings";
import { sanityCreate, getImageUrl } from "@/lib/sanity";
import Constants from "expo-constants";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Image, Modal, ScrollView, Share, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { ReportModal } from "@/components/ReportModal";

const CONDITION_MAP = {
  new: { label: "Brand New", color: "#10B981" },
  "like-new": { label: "Like New", color: "#3B82F6" },
  good: { label: "Good", color: "#F59E0B" },
  fair: { label: "Fair", color: "#F97316" },
  poor: { label: "Poor", color: "#EF4444" },
} as const;

export default function BuyLendProductScreen() {
  const { alert: showAlert } = useCustomAlert();
  const router = useRouter();
  const { user: authUser } = useAuth();
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const { colors, isDark } = useTheme();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const insets = useSafeAreaInsets();

  const [startingChat, setStartingChat] = useState(false);
  const [imagePreviewVisible, setImagePreviewVisible] = useState(false);
  const [reportModalVisible, setReportModalVisible] = useState(false);

  const { product, loading, error } = useProductBySlug(slug || "");
  const { products: allProducts } = useProductListings();

  const suggestedProducts = useMemo(() => {
    if (!product) return [];
    return allProducts
      .filter(
        (item) =>
          item &&
          item._id !== product._id &&
          item.category === product.category,
      )
      .slice(0, 4);
  }, [product, allProducts]);

  const handleShare = async () => {
    if (!product) return;

    try {
      const productUrl = `https://mujthriftz.in/product/buy-lend/${product.slug}`;
      const message = `Check out this product: ${product.title}\nPrice: ₹${(product.price || 0).toLocaleString("en-IN")}\n\n${productUrl}`;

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

  const submitReport = async (reason: string, description: string) => {
    if (!product) return;
    
    try {
      await sanityCreate('report', {
        targetType: 'listing',
        targetListing: {
          _type: 'reference',
          _ref: product._id
        },
        reporter: authUser ? {
          uid: authUser.uid,
          email: authUser.email,
          displayName: authUser.displayName
        } : undefined,
        reason,
        description,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      
      setReportModalVisible(false);
      showAlert(
        "Report Submitted",
        "Thank you for your report. Our moderation team will review this listing shortly.",
        [{ text: "OK" }]
      );
    } catch (err) {
      console.error("Error submitting report:", err);
      throw err; // Re-throw to be handled by modal
    }
  };

  const bottomPadding = Math.max(insets.bottom, 18) + 100;
  const inWishlist = product ? isInWishlist(product._id) : false;

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return "today";
    if (diffInDays === 1) return "yesterday";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return `${Math.floor(diffInDays / 30)} months ago`;
  };

  const apiBaseUrl = () => {
    const url = Constants.expoConfig?.extra?.apiUrl;
    if (!url || typeof url !== "string") return null;
    return url.replace(/\/$/, "");
  };

  const startChatWithSeller = async () => {
    if (!product) return;

    if (product.isAnonymous) {
      alert("You cannot message anonymous listings.");
      return;
    }

    const sellerUid = product.seller?.uid ? String(product.seller.uid) : "";
    if (!sellerUid) {
      alert("Seller account is missing.");
      return;
    }

    if (!authUser || authUser.isAnonymous) {
      showAlert("Sign in required", "Please sign in to message the seller.");
      router.push("/(auth)/login");
      return;
    }

    if (String(authUser.uid) === sellerUid) {
      alert("This is your own listing.");
      return;
    }

    const base = apiBaseUrl();
    if (!base) {
      alert("Configuration error: API URL is missing.");
      return;
    }

    setStartingChat(true);
    try {
      const token = await authUser.getIdToken();
      const res = await fetch(`${base}/create-conversation`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          participants: [String(authUser.uid), sellerUid],
          productId: product._id,
          type: "product",
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.conversationId) {
        throw new Error(json?.error || "Failed to start chat");
      }

      // Navigate to messages screen first (which will reload), then to the chat
      router.push("/(tabs)/messages");
      setTimeout(() => {
        router.push({
          pathname: "/chat/[conversationId]",
          params: { conversationId: String(json.conversationId) },
        } as any);
      }, 500);
    } catch (e: any) {
      alert(e?.message || "Could not start chat");
    } finally {
      setStartingChat(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading product...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.emptyState}>
          <View
            style={[
              styles.emptyIcon,
              { backgroundColor: isDark ? colors.neutral : "#FEE2E2" },
            ]}
          >
            <IconSymbol
              name="exclamationmark.bubble.fill"
              size={40}
              color="#EF4444"
            />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Listing unavailable
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            {error ||
              "This product listing might have been removed or is no longer available."}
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

  if (
    !product.images ||
    !Array.isArray(product.images) ||
    product.images.length === 0 ||
    !product.condition ||
    !product.listingType
  ) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.emptyState}>
          <View
            style={[
              styles.emptyIcon,
              { backgroundColor: isDark ? colors.neutral : "#FEE2E2" },
            ]}
          >
            <IconSymbol
              name="exclamationmark.bubble.fill"
              size={40}
              color="#EF4444"
            />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Incomplete data
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            This product listing has incomplete information.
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

  const isRental = product.listingType === "lend";
  const conditionInfo =
    CONDITION_MAP[product.condition as keyof typeof CONDITION_MAP] ||
    CONDITION_MAP.good;
  const displayPrice = isRental ? product.rentalRate?.amount : product.price;
  const imageUrl = getImageUrl(product.images[0], 800, 800);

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

        {/* Wishlist and Report icons */}
        <View style={{ flexDirection: "row", gap: 12 }}>
          <TouchableOpacity
            style={[
              styles.headerIcon,
              { backgroundColor: isDark ? colors.neutral : "#F3F4F6" },
            ]}
            onPress={() => setReportModalVisible(true)}
          >
            <IconSymbol name="flag.fill" size={20} color={colors.danger} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.headerIcon,
              { backgroundColor: isDark ? colors.neutral : "#F3F4F6" },
            ]}
            onPress={() => toggleWishlist(product._id)}
          >
            <IconSymbol
              name={inWishlist ? "heart.fill" : "heart"}
              size={20}
              color={inWishlist ? colors.tint : colors.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomPadding },
        ]}
      >
        <View
          style={[
            styles.mediaContainer,
            { backgroundColor: isDark ? colors.neutral : "#F5F5F5" },
          ]}
        >
          {imageUrl ? (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => setImagePreviewVisible(true)}
            >
              <Image
                source={{ uri: imageUrl }}
                style={styles.productImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ) : (
            <View style={styles.mediaPlaceholder}>
              <IconSymbol
                name="bag.fill"
                size={56}
                color={isDark ? colors.border : "#D1D5DB"}
              />
            </View>
          )}
          <View
            style={[
              styles.typeBadge,
              { backgroundColor: isRental ? "#2563EB" : colors.tint },
            ]}
          >
            <Text style={styles.typeBadgeText}>
              {isRental ? "FOR RENT" : "FOR SALE"}
            </Text>
          </View>
          {product.isBoosted && (
            <View style={styles.boostedBadge}>
              <IconSymbol name="star.fill" size={16} color="#FFD700" />
              <Text style={styles.boostedText}>Boosted</Text>
            </View>
          )}
          <TouchableOpacity
            style={styles.wishlistIconButton}
            onPress={() => toggleWishlist(product._id)}
            activeOpacity={0.8}
          >
            <IconSymbol
              name={inWishlist ? "heart.fill" : "heart"}
              size={20}
              color={colors.tint}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.text, flex: 1 }]}>
              {product.title}
            </Text>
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
          <View style={styles.metaRow}>
            {product.location && (
              <View
                style={[
                  styles.metaPill,
                  { backgroundColor: `${colors.tint}15` },
                ]}
              >
                <IconSymbol
                  name="location.fill"
                  size={14}
                  color={colors.tint}
                />
                <Text style={[styles.metaText, { color: colors.tint }]}>
                  {product.location.lat.toFixed(2)},{" "}
                  {product.location.lng.toFixed(2)}
                </Text>
              </View>
            )}
            <View
              style={[
                styles.metaPill,
                { backgroundColor: isDark ? colors.neutral : "#F3F4F6" },
              ]}
            >
              <IconSymbol name="clock" size={14} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {formatTimeAgo(product._createdAt)}
              </Text>
            </View>
          </View>

          <View style={styles.priceBlock}>
            <Text style={[styles.price, { color: colors.tint }]}>
              ₹{displayPrice?.toLocaleString("en-IN")}
            </Text>
            {isRental && product.rentalRate && (
              <Text style={[styles.period, { color: colors.textSecondary }]}>
                /{product.rentalRate.duration}
              </Text>
            )}
          </View>

          <View style={styles.tagRow}>
            <View
              style={[
                styles.tag,
                { backgroundColor: `${conditionInfo.color}15` },
              ]}
            >
              <Text style={[styles.tagText, { color: conditionInfo.color }]}>
                {conditionInfo.label}
              </Text>
            </View>
            {product.category && (
              <View
                style={[
                  styles.tag,
                  { backgroundColor: isDark ? colors.neutral : "#F3F4F6" },
                ]}
              >
                <Text style={[styles.tagText, { color: colors.textSecondary }]}>
                  {product.category.charAt(0).toUpperCase() +
                    product.category.slice(1)}
                </Text>
              </View>
            )}
          </View>

          {isRental && product.rentalRate?.deposit && (
            <View
              style={[
                styles.rentalInfo,
                {
                  backgroundColor: isDark ? colors.neutral : colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <IconSymbol name="shield.fill" size={20} color={colors.tint} />
              <View style={styles.rentalInfoText}>
                <Text
                  style={[
                    styles.rentalInfoLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  Security deposit
                </Text>
                <Text style={[styles.rentalInfoValue, { color: colors.text }]}>
                  ₹{product.rentalRate.deposit.toLocaleString("en-IN")}
                </Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Description
          </Text>
          <Text style={[styles.sectionBody, { color: colors.textSecondary }]}>
            {product.description}
          </Text>
        </View>

        {product.productAge &&
          (product.productAge.years || product.productAge.months) && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Product Age
              </Text>
              <Text
                style={[styles.sectionBody, { color: colors.textSecondary }]}
              >
                {(() => {
                  const parts = [];
                  if (product.productAge.years) {
                    parts.push(
                      `${product.productAge.years} year${product.productAge.years > 1 ? "s" : ""}`,
                    );
                  }
                  if (product.productAge.months) {
                    parts.push(
                      `${product.productAge.months} month${product.productAge.months > 1 ? "s" : ""}`,
                    );
                  }
                  return parts.join(" and ");
                })()}
              </Text>
            </View>
          )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Seller information
          </Text>
          <View
            style={[
              styles.sellerCard,
              {
                backgroundColor: isDark ? colors.neutral : colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.sellerAvatar,
                { backgroundColor: `${colors.tint}26` },
              ]}
            >
              <Text style={[styles.sellerAvatarText, { color: colors.tint }]}>
                {product.isAnonymous
                  ? (product.anonymousName || "Anonymous")[0]
                  : product.seller?.fullName?.[0] || "U"}
              </Text>
            </View>
            <View style={styles.sellerMeta}>
              <Text style={[styles.sellerName, { color: colors.text }]}>
                {product.isAnonymous
                  ? product.anonymousName || "Anonymous"
                  : product.seller?.fullName || "Unknown User"}
              </Text>
              <Text style={[styles.sellerSub, { color: colors.textSecondary }]}>
                Active {formatTimeAgo(product._createdAt)}
              </Text>
            </View>
            {!product.isAnonymous && product.seller?._id && (
              <TouchableOpacity
                style={[styles.viewProfile, { borderColor: colors.border }]}
                onPress={() =>
                  router.push({
                    pathname: "/user/[uid]",
                    params: { uid: product.seller.uid },
                  } as any)
                }
              >
                <Text
                  style={[
                    styles.viewProfileText,
                    { color: colors.textSecondary },
                  ]}
                >
                  View profile
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Listing details
          </Text>
          <View style={[styles.detailGrid, { borderColor: colors.border }]}>
            <View style={[styles.detailItem, { borderColor: colors.border }]}>
              <Text
                style={[styles.detailLabel, { color: colors.textSecondary }]}
              >
                Type
              </Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {isRental ? "Rental listing" : "Buy outright"}
              </Text>
            </View>
            <View style={[styles.detailItem, { borderColor: colors.border }]}>
              <Text
                style={[styles.detailLabel, { color: colors.textSecondary }]}
              >
                Category
              </Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {product.category.charAt(0).toUpperCase() +
                  product.category.slice(1)}
              </Text>
            </View>
            <View style={[styles.detailItem, { borderColor: colors.border }]}>
              <Text
                style={[styles.detailLabel, { color: colors.textSecondary }]}
              >
                Condition
              </Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {conditionInfo.label}
              </Text>
            </View>
            <View style={[styles.detailItem, { borderColor: colors.border }]}>
              <Text
                style={[styles.detailLabel, { color: colors.textSecondary }]}
              >
                Boosted
              </Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {product.isBoosted ? "Yes" : "No"}
              </Text>
            </View>
          </View>
        </View>

        {product.tags && product.tags.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Tags
            </Text>
            <View style={styles.tagsContainer}>
              {product.tags.map((tag, index) => (
                <View
                  key={index}
                  style={[
                    styles.tagChip,
                    { backgroundColor: isDark ? colors.neutral : "#F3F4F6" },
                  ]}
                >
                  <Text
                    style={[
                      styles.tagChipText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {suggestedProducts.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              More like this
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.suggestedRow}
            >
              {suggestedProducts.map((item) => {
                const itemImageUrl =
                  item.images && item.images.length > 0
                    ? getImageUrl(item.images[0], 400, 400)
                    : null;
                const itemPrice =
                  item.listingType === "sell"
                    ? item.price
                    : item.rentalRate?.amount;

                return (
                  <TouchableOpacity
                    key={item._id}
                    style={[
                      styles.suggestedCard,
                      { backgroundColor: colors.card },
                    ]}
                    onPress={() =>
                      router.push({
                        pathname: "/product/buy-lend/[slug]",
                        params: { slug: item.slug.current },
                      })
                    }
                  >
                    <View
                      style={[
                        styles.suggestedImage,
                        {
                          backgroundColor: isDark ? colors.neutral : "#F5F5F5",
                        },
                      ]}
                    >
                      {itemImageUrl ? (
                        <Image
                          source={{ uri: itemImageUrl }}
                          style={styles.suggestedImageFill}
                          resizeMode="cover"
                        />
                      ) : (
                        <IconSymbol
                          name="bag.fill"
                          size={24}
                          color={colors.border}
                        />
                      )}
                    </View>
                    <View style={styles.suggestedInfo}>
                      <Text
                        style={[styles.suggestedTitle, { color: colors.text }]}
                        numberOfLines={2}
                      >
                        {item.title}
                      </Text>
                      <Text
                        style={[styles.suggestedPrice, { color: colors.tint }]}
                      >
                        ₹{itemPrice?.toLocaleString("en-IN")}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 18),
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.footerAction,
            {
              borderColor: colors.border,
              backgroundColor: inWishlist ? `${colors.tint}12` : "transparent",
            },
          ]}
          onPress={() => toggleWishlist(product._id)}
        >
          <IconSymbol
            name={inWishlist ? "heart.fill" : "heart"}
            size={20}
            color={colors.tint}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.footerPrimary, { backgroundColor: colors.tint }]}
          onPress={startChatWithSeller}
          disabled={startingChat}
        >
          {startingChat ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.footerPrimaryText}>Chat with seller</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Full-screen Image Preview Modal */}
      <Modal
        visible={imagePreviewVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImagePreviewVisible(false)}
      >
        <View style={styles.modalBackground}>
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => setImagePreviewVisible(false)}
          >
            <IconSymbol name="xmark" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          {imageUrl && (
            <Image
              source={{ uri: imageUrl }}
              style={styles.fullImage}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>

      <ReportModal
        visible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        onSubmit={async (reason, description) => {
          await submitReport(reason, description);
          setReportModalVisible(false);
        }}
        title="Report Listing"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: "500",
  },
  imageButton: {
    // No fixed height here to allow child Image to determine height
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCloseButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  fullImage: {
    width: "100%",
    height: "100%",
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingTop: 56,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  headerRightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  wishlistIconButton: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scrollContent: {
    paddingTop: 70,
  },
  mediaContainer: {
    marginHorizontal: 16,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 20,
    position: "relative",
    minHeight: 300,
  },
  productImage: {
    width: "100%",
    height: 300,
  },
  mediaPlaceholder: {
    height: 300,
    justifyContent: "center",
    alignItems: "center",
  },
  typeBadge: {
    position: "absolute",
    top: 16,
    left: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  typeBadgeText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12,
  },
  boostedBadge: {
    position: "absolute",
    top: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  boostedText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 12,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    lineHeight: 32,
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  shareButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  metaRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  metaText: {
    fontSize: 13,
    fontWeight: "600",
  },
  priceBlock: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
  },
  price: {
    fontSize: 32,
    fontWeight: "800",
  },
  period: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
  tagRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "600",
  },
  rentalInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  rentalInfoText: {
    flex: 1,
  },
  rentalInfoLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  rentalInfoValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  sectionBody: {
    fontSize: 15,
    lineHeight: 22,
  },
  sellerCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 16,
  },
  sellerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  sellerAvatarText: {
    fontSize: 20,
    fontWeight: "700",
  },
  sellerMeta: {
    flex: 1,
  },
  sellerName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  sellerSub: {
    fontSize: 13,
  },
  viewProfile: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  viewProfileText: {
    fontSize: 13,
    fontWeight: "600",
  },
  detailGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderWidth: 1,
    borderRadius: 18,
    overflow: "hidden",
  },
  detailItem: {
    width: "50%",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  detailLabel: {
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 6,
    fontWeight: "600",
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  tagChipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  suggestedRow: {
    gap: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  suggestedCard: {
    width: 128,
    borderRadius: 16,
    overflow: "hidden",
  },
  suggestedImage: {
    width: "100%",
    height: 130,
    justifyContent: "center",
    alignItems: "center",
  },
  suggestedImageFill: {
    width: "100%",
    height: "100%",
  },
  suggestedInfo: {
    padding: 12,
    gap: 6,
  },
  suggestedTitle: {
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  suggestedPrice: {
    fontSize: 16,
    fontWeight: "800",
  },
  footer: {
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
  footerAction: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  footerPrimary: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  footerPrimaryText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 16,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },
});
