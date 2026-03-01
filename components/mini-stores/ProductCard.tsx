import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCart } from "@/contexts/CartContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useWishlist } from "@/contexts/WishlistContext";
import type { MiniStoreProduct } from "@/hooks/useMiniStoreProducts";
import { useWishlistAnimation } from "@/hooks/useWishlistAnimation";
import { getImageUrl } from "@/lib/sanity";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

const { width } = Dimensions.get("window");

interface ProductCardProps {
  product: MiniStoreProduct;
  onPress?: () => void;
  cardWidth?: number;
}

export function ProductCard({ product, onPress, cardWidth }: ProductCardProps) {
  const { theme, colors, isDark } = useTheme();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const { animatedStyle, playAnimation } = useWishlistAnimation();
  const router = useRouter();
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Theme styling based on mode
  const cardTheme = {
    cardBg: isDark ? "#1A1A1A" : "#FFFFFF",
    textPrimary: isDark ? "#FFFFFF" : "#000000",
    textSecondary: isDark ? "#A1A1A1" : "#666666",
    priceText: isDark ? "#FFFFFF" : "#000000",
    discountGreen: "#28a745",
    buttonBorder: isDark ? "#333" : "#EAEAEA",
    primaryButton: "#5D3FD3",
  };

  const price = product.discountedPrice || product.price;
  const originalPrice = product.discountedPrice ? product.price : undefined;
  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  // Get the first image URL
  const imageUrl =
    product.images && product.images.length > 0
      ? getImageUrl(product.images[0], 400, 400)
      : null;

  const inWishlist = isInWishlist(product._id);

  const handleWishlistToggle = () => {
    toggleWishlist(product._id);
    playAnimation();
  };

  const handleAddToCart = async () => {
    if (isAddingToCart) return; // Prevent multiple clicks

    try {
      setIsAddingToCart(true);
      await addItem({
        productId: product._id,
        quantity: 1,
        selectedSize: null,
      });

      router.push('/(tabs)/cart'); // Redirect to cart directly
    } catch (error) {
      console.error("Error adding to cart:", error);
      Alert.alert("Error", "Failed to add item to cart. Please try again.");
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <Pressable
      style={[
        styles.card,
        {
          backgroundColor: cardTheme.cardBg,
          width: cardWidth || (width - 48) / 2,
        },
      ]}
      onPress={onPress}
    >
      {/* Image Container */}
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
              { backgroundColor: isDark ? "#2a2a2a" : "#f0f0f0" },
            ]}
          >
            <IconSymbol
              name="bag.fill"
              size={40}
              color={isDark ? "#555" : "#bbb"}
            />
          </View>
        )}

        {/* Discount Badge - Top Left */}
        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{discount}%</Text>
          </View>
        )}

        {/* Action Icons - Top Right */}
        <View style={styles.actionIcons}>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: "#fff" }]}
            onPress={handleWishlistToggle}
          >
            <Animated.View style={animatedStyle}>
              <IconSymbol
                name="heart.fill"
                size={14}
                color={inWishlist ? "#FF6B9D" : "#999"}
              />
            </Animated.View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content Container */}
      <View style={styles.contentContainer}>
        {/* Title */}
        <Text
          style={[styles.title, { color: isDark ? "#fff" : "#000" }]}
          numberOfLines={2}
        >
          {product.title}
        </Text>

        {/* Store Info and Badge */}
        {product.store && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text
              style={[styles.storeName, { color: colors.textSecondary, flexShrink: 1 }]}
              numberOfLines={1}
            >
              {product.store.name}
            </Text>
            <View style={[styles.sellerLevelBadge, { backgroundColor: `${colors.tint}15` }]}>
              <Text style={[styles.sellerLevelText, { color: colors.tint }]}>
                Verified
              </Text>
            </View>
          </View>
        )}

        {/* Stock Status */}
        {product.stock <= 5 && product.stock > 0 && (
          <Text style={[styles.stockWarning, { color: "#FF6B35" }]}>
            Only {product.stock} left
          </Text>
        )}
        {product.stock === 0 && (
          <Text style={[styles.stockWarning, { color: "#E53E3E" }]}>
            Out of stock
          </Text>
        )}

        {/* Price and Actions */}
        <View style={styles.footer}>
          <View style={styles.priceSection}>
            <Text style={[styles.price, { color: isDark ? "#fff" : "#000" }]}>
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
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    overflow: "hidden",
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: "#f8f8f8",
    position: "relative",
    overflow: "hidden",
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
  discountBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#28a745",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    zIndex: 10,
  },
  discountText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  actionIcons: {
    position: "absolute",
    top: 8,
    right: 8,
    zIndex: 10,
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  contentContainer: {
    padding: 10,
    gap: 5,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: -0.2,
    lineHeight: 16,
  },
  storeName: {
    fontSize: 11,
    fontWeight: "500",
  },
  sellerLevelBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sellerLevelText: {
    fontSize: 9,
    fontWeight: "700",
  },
  stockWarning: {
    fontSize: 10,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    marginTop: 2,
  },
  priceSection: {
    flex: 1,
  },
  price: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  originalPrice: {
    fontSize: 10,
    fontWeight: "500",
    textDecorationLine: "line-through",
    marginTop: 1,
  },
});
