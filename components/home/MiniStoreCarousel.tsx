import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { getImageUrl } from "@/lib/sanity";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

interface Props {
  title: string;
  data: any[];
  onSeeAll?: () => void;
  showRatings?: boolean;
}

interface StoreData {
  _id: string;
  _type: string;
  title: string;
  price?: number;
  discountedPrice?: number;
  images?: any[];
  store?: {
    _id: string;
    name: string;
    rating?: number;
    reviewCount?: number;
  };
  rating?: number;
  reviewCount?: number;
}

export function MiniStoreCarousel({
  title,
  data,
  onSeeAll,
  showRatings = false,
}: Props) {
  const { colors } = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const scrollX = useRef(new Animated.Value(0)).current;
  const [currentIndex, setCurrentIndex] = useState(0);

  const itemWidth = 140;
  const gap = 12;
  const padding = 16;
  const containerWidth = width - padding * 2;

  const scrollToIndex = (index: number) => {
    if (index < 0 || index >= data.length) return;
    setCurrentIndex(index);
    Animated.spring(scrollX, {
      toValue: index * (itemWidth + gap),
      useNativeDriver: true,
    }).start();
  };

  const handlePrev = () => scrollToIndex(currentIndex - 1);
  const handleNext = () => scrollToIndex(currentIndex + 1);

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
          {title}
        </ThemedText>
        {onSeeAll && (
          <Pressable onPress={onSeeAll}>
            <IconSymbol
              name="chevron.right"
              size={18}
              color={colors.textSecondary}
            />
          </Pressable>
        )}
      </View>

      <View style={styles.carouselContainer}>
        {currentIndex > 0 && (
          <Pressable
            style={[
              styles.navButton,
              styles.prevButton,
              { backgroundColor: colors.card },
            ]}
            onPress={handlePrev}
          >
            <IconSymbol name="chevron.left" size={16} color={colors.text} />
          </Pressable>
        )}

        <Animated.ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { width: data.length * (itemWidth + gap) - gap },
          ]}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false },
          )}
          scrollEventThrottle={16}
        >
          {data.map((item: StoreData, index) => {
            const imageUrl =
              item.images && item.images.length > 0
                ? getImageUrl(item.images[0], 300, 300)
                : null;
            const price = item.discountedPrice || item.price;
            const rating = item.rating || item.store?.rating || 0;
            const reviewCount =
              item.reviewCount || item.store?.reviewCount || 0;

            return (
              <Pressable
                key={item._id}
                style={[
                  styles.item,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                onPress={() => {
                  if (item._type === "miniStoreProduct") {
                    router.push({
                      pathname: "/product/mini/[id]",
                      params: { id: item._id },
                    });
                  } else {
                    router.push({
                      pathname: "/buy-lend",
                      params: { id: item._id },
                    });
                  }
                }}
              >
                <View style={styles.imageContainer}>
                  {imageUrl ? (
                    <Image
                      source={{ uri: imageUrl }}
                      style={styles.image}
                      resizeMode="cover"
                    />
                  ) : (
                    <View
                      style={[
                        styles.imagePlaceholder,
                        { backgroundColor: "#FFFFFF" },
                      ]}
                    />
                  )}
                </View>
                <ThemedText style={[styles.price, { color: colors.tint }]}>
                  ₹{price}
                </ThemedText>
                <ThemedText
                  style={[styles.name, { color: colors.text }]}
                  numberOfLines={2}
                >
                  {item.title}
                </ThemedText>
                {showRatings && rating > 0 && (
                  <View style={styles.ratingContainer}>
                    <View style={styles.starsContainer}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <IconSymbol
                          key={star}
                          name="star.fill"
                          size={12}
                          color={star <= rating ? "#F59E0B" : colors.border}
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
              </Pressable>
            );
          })}
        </Animated.ScrollView>

        {currentIndex < data.length - 1 && (
          <Pressable
            style={[
              styles.navButton,
              styles.nextButton,
              { backgroundColor: colors.card },
            ]}
            onPress={handleNext}
          >
            <IconSymbol name="chevron.right" size={16} color={colors.text} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  carouselContainer: {
    position: "relative",
  },
  scrollContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  item: {
    width: 140,
    height: 220,
    marginRight: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 8,
  },
  imageContainer: {
    width: "100%",
    height: 120,
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 8,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "#E5E7EB",
  },
  price: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  name: {
    fontSize: 12,
    lineHeight: 14,
  },
  navButton: {
    position: "absolute",
    top: "50%",
    marginTop: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  prevButton: {
    left: 8,
  },
  nextButton: {
    right: 8,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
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
