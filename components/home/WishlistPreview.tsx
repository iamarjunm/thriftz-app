import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useProductListings } from "@/hooks/useProductListings";
import { getImageUrl } from "@/lib/sanity";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo } from "react";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

function WishlistPreviewComponent() {
  const { colors } = useTheme();
  const { wishlistIds } = useWishlist();
  const { products: listings } = useProductListings();
  const router = useRouter();

  // Memoize wishlist items to prevent unnecessary re-renders
  const wishlistItems = useMemo(
    () =>
      listings.filter((listing) => wishlistIds.has(listing._id)).slice(0, 4),
    [listings, wishlistIds],
  );

  const handleProductPress = useCallback(
    (productId: string) => {
      const product = listings.find((p) => p._id === productId);
      if (product?.slug?.current) {
        router.push(`/product/buy-lend/${product.slug.current}`);
      }
    },
    [listings, router],
  );

  if (wishlistItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <IconSymbol name="heart" size={32} color={colors.textSecondary} />
        <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
          Your wishlist is empty
        </ThemedText>
        <ThemedText
          style={[styles.emptySubtext, { color: colors.textSecondary }]}
        >
          Add products you love to see them here
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={[styles.title, { color: colors.text }]}>
          Wishlist
        </ThemedText>
        <TouchableOpacity onPress={() => router.push("/wishlist")}>
          <ThemedText style={[styles.seeAll, { color: colors.tint }]}>
            See all
          </ThemedText>
        </TouchableOpacity>
      </View>

      <View style={styles.wishlistGrid}>
        {wishlistItems.map((item) => (
          <TouchableOpacity
            key={item._id}
            style={[styles.wishlistItem, { backgroundColor: colors.card }]}
            onPress={() => handleProductPress(item._id)}
          >
            {item.images && item.images.length > 0 ? (
              <Image
                source={{ uri: getImageUrl(item.images[0], 200, 200) || "" }}
                style={styles.productImage}
                resizeMode="cover"
              />
            ) : (
              <View
                style={[
                  styles.imageContainer,
                  { backgroundColor: colors.background },
                ]}
              >
                <IconSymbol
                  name="heart"
                  size={20}
                  color={colors.textSecondary}
                />
              </View>
            )}
            <View style={styles.itemInfo}>
              <ThemedText
                style={[styles.itemTitle, { color: colors.text }]}
                numberOfLines={2}
              >
                {item.title}
              </ThemedText>
              <ThemedText style={[styles.itemPrice, { color: colors.tint }]}>
                ₹{item.price || "Price on request"}
              </ThemedText>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export const WishlistPreview = React.memo(WishlistPreviewComponent);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 12,
    fontWeight: "700",
  },
  seeAll: {
    fontSize: 10,
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  emptyText: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 10,
    marginTop: 1,
    textAlign: "center",
  },
  wishlistGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  wishlistItem: {
    width: "48%",
    height: 100,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    overflow: "hidden",
  },
  imageContainer: {
    width: "100%",
    height: 60,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },
  productImage: {
    width: "100%",
    height: 60,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  placeholderText: {
    fontSize: 14,
  },
  itemInfo: {
    padding: 3,
    gap: 1,
  },
  itemTitle: {
    fontSize: 9,
    fontWeight: "600",
    lineHeight: 11,
  },
  itemPrice: {
    fontSize: 10,
    fontWeight: "700",
  },
});
