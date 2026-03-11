import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { getImageUrl } from "@/lib/sanity";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, View } from "react-native";

interface Props {
  title: string;
  data: any[];
  onSeeAll?: () => void;
  showRatings?: boolean;
}

interface ProductData {
  _id: string;
  _type: string;
  title: string;
  price?: number;
  discountedPrice?: number;
  images?: any[];
  slug?: {
    current: string;
  };
  store?: {
    _id: string;
    name: string;
    rating?: number;
    reviewCount?: number;
  };
  rating?: number;
  reviewCount?: number;
}

export function ProductCarousel({
  title,
  data,
  onSeeAll,
  showRatings = false,
}: Props) {
  const { colors } = useTheme();
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  if (!data || data.length === 0) {
    return null;
  }

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
          {title}
        </ThemedText>
        {onSeeAll && (
          <Pressable onPress={toggleDropdown} hitSlop={8}>
            <View style={styles.seeAllButton}>
              <ThemedText style={[styles.seeAllText, { color: colors.tint }]}>
                See All
              </ThemedText>
              <IconSymbol
                name={isDropdownOpen ? "chevron.up" : "chevron.down"}
                size={14}
                color={colors.tint}
              />
            </View>
          </Pressable>
        )}
      </View>

      {/* Dropdown Grid */}
      {isDropdownOpen && (
        <View style={[styles.dropdownContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.dropdownGrid}
          >
            {data.map((item: ProductData) => {
              const imageUrl =
                item.images && item.images.length > 0
                  ? getImageUrl(item.images[0], 400, 400)
                  : null;
              const price = item.discountedPrice || item.price;
              const hasDiscount =
                item.discountedPrice &&
                item.price &&
                item.discountedPrice < item.price;
              const rating = item.rating || item.store?.rating || 0;
              const reviewCount = item.reviewCount || item.store?.reviewCount || 0;

              return (
                <Pressable
                  key={item._id}
                  style={({ pressed }) => [
                    styles.dropdownCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                  onPress={() => {
                    // Handle mini store products
                    if (item._type === "miniStoreProduct") {
                      router.push({
                        pathname: "/product/mini/[id]",
                        params: { id: item._id },
                      });
                    } 
                    // Handle regular product listings
                    else if (item._type === "productListing") {
                      // Try to use slug if available, otherwise use ID
                      if (item.slug?.current) {
                        router.push(`/product/buy-lend/${item.slug.current}`);
                      } else {
                        // Fallback: try to construct slug from ID or use ID directly
                        router.push(`/product/buy-lend/${item._id}`);
                      }
                    }
                    // Handle any other product types
                    else {
                      // Default to buy-lend route with ID
                      router.push(`/product/buy-lend/${item._id}`);
                    }
                  }}
                >
                  <View style={styles.dropdownImageWrapper}>
                    {imageUrl ? (
                      <Image
                        source={{ uri: imageUrl }}
                        style={styles.dropdownImage}
                        contentFit="cover"
                        transition={200}
                      />
                    ) : (
                      <View
                        style={[
                          styles.dropdownImagePlaceholder,
                          { backgroundColor: colors.border },
                        ]}
                      >
                        <IconSymbol
                          name="paperplane.fill"
                          size={24}
                          color={colors.icon}
                        />
                      </View>
                    )}
                    {hasDiscount && (
                      <View style={styles.discountBadge}>
                        <ThemedText style={styles.discountText}>
                          {Math.round(
                            ((item.price! - item.discountedPrice!) / item.price!) *
                              100,
                          )}
                          % OFF
                        </ThemedText>
                      </View>
                    )}
                  </View>

                  <View style={styles.dropdownContent}>
                    <View style={styles.priceRow}>
                      <ThemedText style={[styles.price, { color: colors.tint }]}>
                        ₹{price?.toLocaleString("en-IN")}
                      </ThemedText>
                      {hasDiscount && (
                        <ThemedText
                          style={[
                            styles.originalPrice,
                            { color: colors.textSecondary },
                          ]}
                        >
                          ₹{item.price?.toLocaleString("en-IN")}
                        </ThemedText>
                      )}
                    </View>

                    <ThemedText
                      style={[styles.title, { color: colors.text }]}
                      numberOfLines={2}
                    >
                      {item.title}
                    </ThemedText>

                    {showRatings && rating > 0 && (
                      <View style={styles.ratingRow}>
                        <View style={styles.starsContainer}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <IconSymbol
                              key={star}
                              name={star <= rating ? "bolt.fill" : "bolt.fill"}
                              size={11}
                              color={star <= rating ? "#F59E0B" : colors.border}
                              style={{ opacity: star <= rating ? 1 : 0.3 }}
                            />
                          ))}
                        </View>
                        <ThemedText
                          style={[
                            styles.reviewCount,
                            { color: colors.textSecondary },
                          ]}
                        >
                          ({reviewCount})
                        </ThemedText>
                      </View>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Original Carousel (shown when dropdown is closed) */}
      {!isDropdownOpen && (
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          decelerationRate="fast"
          snapToInterval={146}
          snapToAlignment="start"
        >
          {data.map((item: ProductData) => {
            const imageUrl =
              item.images && item.images.length > 0
                ? getImageUrl(item.images[0], 400, 400)
                : null;
            const price = item.discountedPrice || item.price;
            const hasDiscount =
              item.discountedPrice &&
              item.price &&
              item.discountedPrice < item.price;
            const rating = item.rating || item.store?.rating || 0;
            const reviewCount = item.reviewCount || item.store?.reviewCount || 0;

            return (
              <Pressable
                key={item._id}
                style={({ pressed }) => [
                  styles.card,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
                onPress={() => {
                  // Handle mini store products
                  if (item._type === "miniStoreProduct") {
                    router.push({
                      pathname: "/product/mini/[id]",
                      params: { id: item._id },
                    });
                  } 
                  // Handle regular product listings
                  else if (item._type === "productListing") {
                    // Try to use slug if available, otherwise use ID
                    if (item.slug?.current) {
                      router.push(`/product/buy-lend/${item.slug.current}`);
                    } else {
                      // Fallback: try to construct slug from ID or use ID directly
                      router.push(`/product/buy-lend/${item._id}`);
                    }
                  }
                  // Handle any other product types
                  else {
                    // Default to buy-lend route with ID
                    router.push(`/product/buy-lend/${item._id}`);
                  }
                }}
              >
                <View style={styles.imageWrapper}>
                  {imageUrl ? (
                    <Image
                      source={{ uri: imageUrl }}
                      style={styles.image}
                      contentFit="cover"
                      transition={200}
                    />
                  ) : (
                    <View
                      style={[
                        styles.imagePlaceholder,
                        { backgroundColor: colors.border },
                      ]}
                    >
                      <IconSymbol
                        name="paperplane.fill"
                        size={32}
                        color={colors.icon}
                      />
                    </View>
                  )}
                  {hasDiscount && (
                    <View style={styles.discountBadge}>
                      <ThemedText style={styles.discountText}>
                        {Math.round(
                          ((item.price! - item.discountedPrice!) / item.price!) *
                            100,
                        )}
                        % OFF
                      </ThemedText>
                    </View>
                  )}
                </View>

                <View style={styles.content}>
                  <View style={styles.priceRow}>
                    <ThemedText style={[styles.price, { color: colors.tint }]}>
                      ₹{price?.toLocaleString("en-IN")}
                    </ThemedText>
                    {hasDiscount && (
                      <ThemedText
                        style={[
                          styles.originalPrice,
                          { color: colors.textSecondary },
                        ]}
                      >
                        ₹{item.price?.toLocaleString("en-IN")}
                      </ThemedText>
                    )}
                  </View>

                  <ThemedText
                    style={[styles.title, { color: colors.text }]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </ThemedText>

                  {showRatings && rating > 0 && (
                    <View style={styles.ratingRow}>
                      <View style={styles.starsContainer}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <IconSymbol
                            key={star}
                            name={star <= rating ? "bolt.fill" : "bolt.fill"}
                            size={11}
                            color={star <= rating ? "#F59E0B" : colors.border}
                            style={{ opacity: star <= rating ? 1 : 0.3 }}
                          />
                        ))}
                      </View>
                      <ThemedText
                        style={[
                          styles.reviewCount,
                          { color: colors.textSecondary },
                        ]}
                      >
                        ({reviewCount})
                      </ThemedText>
                    </View>
                  )}
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "600",
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dropdownContainer: {
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    maxHeight: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  dropdownGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingBottom: 8,
  },
  dropdownCard: {
    width: 128, // Fixed width for grid layout
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    marginBottom: 8,
  },
  dropdownImageWrapper: {
    width: "100%",
    height: 120, // Slightly smaller than carousel
    position: "relative",
    backgroundColor: "#F3F4F6",
  },
  dropdownImage: {
    width: "100%",
    height: "100%",
  },
  dropdownImagePlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  dropdownContent: {
    padding: 8,
    gap: 4,
  },
  scrollContent: {
    paddingLeft: 16,
    paddingRight: 12,
    gap: 10,
  },
  card: {
    width: 136,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageWrapper: {
    width: "100%",
    height: 136,
    position: "relative",
    backgroundColor: "#F3F4F6",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  discountBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "#EF4444",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
  },
  discountText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "700",
  },
  content: {
    padding: 10,
    gap: 5,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  price: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  originalPrice: {
    fontSize: 11,
    fontWeight: "600",
    textDecorationLine: "line-through",
  },
  title: {
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 15,
    minHeight: 30,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  starsContainer: {
    flexDirection: "row",
    gap: 1,
  },
  reviewCount: {
    fontSize: 11,
    fontWeight: "500",
  },
});
