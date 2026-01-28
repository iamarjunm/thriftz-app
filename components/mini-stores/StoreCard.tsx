import { useSanityStoreReviewStats } from "@/hooks/useSanityReviews";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export interface StoreCardProps {
  id: string;
  name: string;
  category: string;
  productsCount: number;
  rating?: number;
  averageRating?: number;
  totalReviews?: number;
  logo?: string;
  banner?: string;
  slug?: string;
  onPress?: () => void;
  hideVisitButton?: boolean;
  hideProductCount?: boolean;
  showReviewStats?: boolean;
}

export function StoreCard({
  id,
  name,
  category,
  productsCount,
  rating,
  averageRating,
  totalReviews,
  logo,
  banner,
  slug,
  onPress,
  hideVisitButton = false,
  hideProductCount = false,
  showReviewStats = false,
}: StoreCardProps) {
  const router = useRouter();
  const { theme, colors } = useTheme();
  const { stats } = useSanityStoreReviewStats(showReviewStats ? id : undefined);
  
  const displayRating = showReviewStats ? stats.averageRating : (averageRating || rating || 0);
  const reviewCount = showReviewStats ? stats.totalReviews : (totalReviews || 0);

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      // Use slug if available, otherwise fall back to id
      const route = slug || id;
      router.push(`/store/${route}`);
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          shadowColor: theme === "dark" ? "#000000" : "#000",
          borderColor: colors.border,
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {/* Store Banner */}
      <View style={styles.bannerContainer}>
        {banner ? (
          <Image
            source={{ uri: banner }}
            style={styles.bannerImage}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.bannerPlaceholder,
              {
                backgroundColor: theme === "dark" ? colors.neutral : "#E5E7EB",
              },
            ]}
          />
        )}

        {/* Logo Badge */}
        <View
          style={[
            styles.logoContainer,
            {
              backgroundColor: colors.card,
              borderColor: colors.card,
            },
          ]}
        >
          {logo ? (
            <Image
              source={{ uri: logo }}
              style={styles.logoImage}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[styles.logoPlaceholder, { backgroundColor: colors.tint }]}
            >
              <IconSymbol name="storefront.fill" size={24} color="#FFFFFF" />
            </View>
          )}
        </View>
      </View>

      {/* Store Info */}
      <View style={styles.storeInfo}>
        <View style={styles.storeTextContainer}>
          <Text
            style={[styles.storeName, { color: colors.text }]}
            numberOfLines={1}
          >
            {name}
          </Text>
          <Text
            style={[styles.storeCategory, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {category}
          </Text>
        </View>

        {/* Rating Badge */}
        <View
          style={[
            styles.ratingContainer,
            {
              backgroundColor:
                theme === "dark"
                  ? "rgba(251, 191, 36, 0.15)"
                  : "rgba(251, 191, 36, 0.1)",
            },
          ]}
        >
          <IconSymbol name="star.fill" size={12} color="#F59E0B" />
          <Text style={[styles.ratingText, { color: "#F59E0B" }]}>
            {displayRating.toFixed(1)}
          </Text>
          {showReviewStats && reviewCount > 0 && (
            <Text style={[styles.reviewCountText, { color: colors.textSecondary }]}>
              ({reviewCount})
            </Text>
          )}
        </View>
      </View>

      {/* Store Footer */}
      <View style={[styles.storeFooter, { borderTopColor: colors.border }]}>
        {!hideProductCount && (
          <View style={styles.statsRow}>
            <IconSymbol
              name="tag.fill"
              size={13}
              color={colors.textSecondary}
            />
            <Text
              style={[styles.productsCount, { color: colors.textSecondary }]}
            >
              {productsCount || 0}{" "}
              {productsCount === 1 ? "product" : "products"}
            </Text>
          </View>
        )}
        {!hideVisitButton && (
          <View
            style={[
              styles.visitButton,
              {
                backgroundColor: colors.tint,
              },
            ]}
          >
            <Text style={styles.visitText}>Visit</Text>
            <IconSymbol name="chevron.right" size={12} color="#FFFFFF" />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    borderRadius: 14,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    marginBottom: 0,
    borderWidth: 1,
  },
  bannerContainer: {
    height: 88,
    position: "relative",
    backgroundColor: "#E5E7EB",
  },
  bannerImage: {
    width: "100%",
    height: "100%",
  },
  bannerPlaceholder: {
    width: "100%",
    height: "100%",
  },
  logoContainer: {
    position: "absolute",
    bottom: -20,
    left: 12,
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  logoImage: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
  },
  logoPlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  storeInfo: {
    padding: 16,
    paddingTop: 28,
    paddingBottom: 12,
  },
  storeTextContainer: {
    marginBottom: 8,
  },
  storeName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  storeCategory: {
    fontSize: 13,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "600",
  },
  reviewCountText: {
    fontSize: 11,
  },
  storeFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  productsCount: {
    fontSize: 12,
  },
  visitButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  visitText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});
