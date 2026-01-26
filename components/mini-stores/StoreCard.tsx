import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useRouter } from "expo-router";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

export interface StoreCardProps {
  id: string;
  name: string;
  category: string;
  productsCount: number;
  rating: number;
  logo?: string;
  banner?: string;
  slug?: string;
  onPress?: () => void;
  hideVisitButton?: boolean;
  hideProductCount?: boolean;
}

export function StoreCard({
  id,
  name,
  category,
  productsCount,
  rating,
  logo,
  banner,
  slug,
  onPress,
  hideVisitButton = false,
  hideProductCount = false,
}: StoreCardProps) {
  const router = useRouter();
  const { theme, colors } = useTheme();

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
          <ThemedText
            style={[styles.storeName, { color: colors.text }]}
            numberOfLines={1}
          >
            {name}
          </ThemedText>
          <ThemedText
            style={[styles.storeCategory, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {category}
          </ThemedText>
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
          <ThemedText style={[styles.ratingText, { color: "#F59E0B" }]}>
            {(rating ?? 0).toFixed(1)}
          </ThemedText>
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
            <ThemedText
              style={[styles.productsCount, { color: colors.textSecondary }]}
            >
              {productsCount || 0}{" "}
              {productsCount === 1 ? "product" : "products"}
            </ThemedText>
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
            <ThemedText style={styles.visitText}>Visit</ThemedText>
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
    bottom: -24,
    left: 14,
    width: 52,
    height: 52,
    borderRadius: 14,
    borderWidth: 3,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 5,
  },
  logoImage: {
    width: "100%",
    height: "100%",
  },
  logoPlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  storeInfo: {
    padding: 14,
    paddingTop: 32,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  storeTextContainer: {
    flex: 1,
    marginRight: 8,
  },
  storeName: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  storeCategory: {
    fontSize: 12,
    fontWeight: "500",
  },
  storeFooter: {
    padding: 14,
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    borderTopWidth: 1,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  productsCount: {
    fontSize: 12,
    fontWeight: "600",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  ratingText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  visitButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 11,
    gap: 4,
  },
  visitText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
