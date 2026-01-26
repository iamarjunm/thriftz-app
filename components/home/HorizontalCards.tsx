import { ProductCard as MiniStoreCard } from "@/components/mini-stores/ProductCard";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useMiniStoreProducts } from "@/hooks/useMiniStoreProducts";
import { useProductListings } from "@/hooks/useProductListings";
import { getImageUrl } from "@/lib/sanity";
import { useRouter } from "expo-router";
import {
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";

export function HorizontalCards({
  kind,
}: {
  kind: "trending" | "borrow" | "buy_sell";
}) {
  const router = useRouter();
  const { colors } = useTheme();
  const { isInWishlist, toggleWishlist } = useWishlist();

  // For trending, show mini-store products from Sanity
  if (kind === "trending") {
    const { products, loading } = useMiniStoreProducts();
    const displayProducts = products.slice(0, 6);

    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.tint} />
        </View>
      );
    }

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.hList}
      >
        {displayProducts.map((product) => (
          <View key={product._id} style={styles.miniStoreCardWrapper}>
            <MiniStoreCard
              product={product}
              onPress={() =>
                router.push({
                  pathname: "/product/mini/[id]",
                  params: { id: product._id },
                })
              }
            />
          </View>
        ))}
      </ScrollView>
    );
  }

  // For buy_sell and borrow, show product listings from Sanity
  const { products: allProducts, loading } = useProductListings();

  const products = allProducts
    .filter((product) => {
      if (kind === "borrow") return product.listingType === "lend";
      if (kind === "buy_sell") return product.listingType === "sell";
      return true;
    })
    .filter((product) => product.isBoosted || true) // Prioritize boosted items
    .slice(0, 6);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={colors.tint} />
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.hList}
    >
      {products.map((product) => {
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
            style={[styles.productCard, { backgroundColor: colors.card }]}
            onPress={() =>
              router.push({
                pathname: "/product/buy-lend/[slug]",
                params: { slug: product.slug.current },
              })
            }
          >
            <View style={styles.imageContainer}>
              {imageUrl ? (
                <Image
                  source={{ uri: imageUrl }}
                  style={styles.productImage}
                  resizeMode="cover"
                />
              ) : (
                <View
                  style={[
                    styles.imagePlaceholder,
                    { backgroundColor: "#FFFFFF" },
                  ]}
                >
                  <IconSymbol name="bag.fill" size={32} color={colors.border} />
                </View>
              )}
              {product.isBoosted && (
                <View style={styles.boostedBadge}>
                  <IconSymbol name="star.fill" size={10} color="#FFD700" />
                </View>
              )}
              <View
                style={[
                  styles.typeBadge,
                  {
                    backgroundColor:
                      product.listingType === "sell" ? colors.tint : "#3B82F6",
                  },
                ]}
              >
                <ThemedText style={styles.typeBadgeText}>
                  {product.listingType === "sell" ? "SELL" : "RENT"}
                </ThemedText>
              </View>
              <TouchableOpacity
                style={styles.wishlistButton}
                onPress={(e) => {
                  e.stopPropagation();
                  toggleWishlist(product._id);
                }}
              >
                <IconSymbol
                  name="heart.fill"
                  size={12}
                  color={inWishlist ? "#FF6B9D" : "#FFFFFF"}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.productInfo}>
              <View style={styles.productInfoTop}>
                <ThemedText
                  style={[styles.productTitle, { color: colors.text }]}
                  numberOfLines={2}
                >
                  {product.title}
                </ThemedText>
                <ThemedText style={[styles.price, { color: colors.tint }]}>
                  ₹{displayPrice?.toLocaleString("en-IN")}
                  {priceLabel && (
                    <ThemedText
                      style={[
                        styles.priceLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {priceLabel}
                    </ThemedText>
                  )}
                </ThemedText>
              </View>
              <View style={styles.sellerRow}>
                <View
                  style={[styles.sellerAvatar, { backgroundColor: "#FFFFFF" }]}
                >
                  <IconSymbol
                    name="person.fill"
                    size={10}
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
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hList: {
    gap: 12,
    paddingVertical: 10,
  },
  loadingContainer: {
    padding: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  miniStoreCardWrapper: {
    width: 160,
  },
  productCard: {
    width: 160,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  imageContainer: {
    width: "100%",
    height: 180,
    position: "relative",
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  boostedBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 8,
    padding: 6,
  },
  typeBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  wishlistButton: {
    position: "absolute",
    bottom: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  productInfo: {
    padding: 12,
    minHeight: 110,
    flexDirection: "column",
    justifyContent: "space-between",
  },
  productInfoTop: {
    flex: 1,
  },
  productTitle: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
    lineHeight: 18,
    height: 36,
  },
  price: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 6,
  },
  priceLabel: {
    fontSize: 11,
    fontWeight: "500",
  },
  sellerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: "auto",
  },
  sellerAvatar: {
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  sellerName: {
    fontSize: 11,
    flex: 1,
  },
});
