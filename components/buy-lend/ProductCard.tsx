import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { getImageUrl } from "@/lib/sanity";
import {
  Dimensions,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export type Product = {
  id: string;
  title: string;
  price: number;
  type: "sell" | "lend";
  condition: string;
  sellerName: string;
  sellerAvatar: string;
  images: string[];
  location: string;
  postedTime: string;
  category: string;
  description: string;
  isNegotiable: boolean;
  rentPeriod?: string;
  rating?: number;
  distance?: number;
  _id?: string;
  listingType?: string;
  rentalRate?: { amount: number; duration: string };
  isBoosted?: boolean;
  slug?: { current: string };
  _createdAt?: string;
  isAnonymous?: boolean;
  anonymousName?: string;
  seller?: { fullName: string };
};

interface ProductCardProps {
  product: Product;
  onPress?: () => void;
  cardWidth?: number;
  compact?: boolean;
}

export function ProductCard({ product, onPress, compact = false }: ProductCardProps) {
  const { colors, isDark } = useTheme();
  const { isInWishlist, toggleWishlist } = useWishlist();

  // Get the image URL
  const imageUrl =
    product.images && product.images.length > 0
      ? getImageUrl(product.images[0], 400, 400)
      : null;

  // Get display price based on listing type
  const displayPrice =
    product.listingType === "sell" ? product.price : product.rentalRate?.amount;
  const priceLabel =
    product.listingType === "sell"
      ? ""
      : `/${product.rentalRate?.duration || "day"}`;

  const inWishlist = isInWishlist(product._id || product.id);

  const handleWishlistToggle = () => {
    toggleWishlist(product._id || product.id);
  };

  const compactCardWidth = (width - 48) / 3;
  
  return (
    <TouchableOpacity 
      style={[
        styles.card, 
        compact && { width: compactCardWidth }
      ]} 
      onPress={onPress} 
      activeOpacity={0.7}
    >
      {/* Image Section */}
      <View style={[
        styles.imageContainer,
        compact && styles.compactImageContainer
      ]}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.productImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <IconSymbol name="bag.fill" size={32} color="#CCCCCC" />
          </View>
        )}

        {/* Wishlist Icon */}
        <TouchableOpacity
          style={styles.wishlistIcon}
          onPress={handleWishlistToggle}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <IconSymbol
            name={inWishlist ? "heart.fill" : "heart"}
            size={18}
            color={inWishlist ? "#FF6B9D" : "#FFFFFF"}
          />
        </TouchableOpacity>

        {/* Listing Type Badge */}
        <View
          style={[
            styles.typeBadge,
            {
              backgroundColor:
                product.listingType === "sell" ? "#10B981" : "#3B82F6",
            },
          ]}
        >
          <ThemedText style={styles.typeBadgeText}>
            {product.listingType === "sell" ? "SELL" : "LEND"}
          </ThemedText>
        </View>
      </View>

      {/* Content Section */}
      <View
        style={[
          styles.contentContainer,
          compact && styles.compactContentContainer
        ]}
      >
        <ThemedText 
          style={[
            styles.title,
            compact && styles.compactTitle
          ]} 
          numberOfLines={2}
        >
          {product.title}
        </ThemedText>

        {/* Condition & Location */}
        <View style={styles.metaRow}>
          <View style={styles.conditionBadge}>
            <ThemedText style={styles.conditionText}>
              {product.condition}
            </ThemedText>
          </View>
          {product.location && (
            <View style={styles.locationContainer}>
              <IconSymbol name="location.fill" size={10} color="#9CA3AF" />
              <ThemedText style={styles.locationText} numberOfLines={1}>
                {product.location}
              </ThemedText>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.priceContainer}>
            <ThemedText style={[
              styles.price,
              compact && styles.compactPrice
            ]}>
              ₹
              {displayPrice?.toLocaleString("en-IN") ||
                product.price.toLocaleString("en-IN")}
            </ThemedText>
            {priceLabel && (
              <ThemedText style={styles.priceLabel}>{priceLabel}</ThemedText>
            )}
          </View>
          {product.rating && (
            <View style={styles.ratingBadge}>
              <IconSymbol name="star.fill" size={12} color="#FFC107" />
              <ThemedText style={styles.ratingText}>
                {product.rating.toFixed(1)}
              </ThemedText>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: (width - 48) / 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 12,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: "#FFFFFF",
    position: "relative",
  },
  compactImageContainer: {
    aspectRatio: 1.1,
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
    backgroundColor: "#FFFFFF",
  },
  wishlistIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  typeBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  contentContainer: {
    padding: 10,
    gap: 6,
  },
  compactContentContainer: {
    padding: 8,
    gap: 4,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
    lineHeight: 18,
  },
  compactTitle: {
    fontSize: 12,
    lineHeight: 16,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  conditionBadge: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  conditionText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#6B7280",
    textTransform: "capitalize",
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    flex: 1,
  },
  locationText: {
    fontSize: 10,
    color: "#9CA3AF",
    fontWeight: "500",
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 3,
  },
  price: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },
  compactPrice: {
    fontSize: 14,
  },
  priceLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6B7280",
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#92400E",
  },
});
