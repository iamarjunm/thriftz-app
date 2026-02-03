import React from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";

const BRAND_THEME = {
  primary: "#2B0A3D",
  background: "#FFFFFF",
  border: "#E5E7EB",
};

export function HomeScreenSkeleton() {
  return (
    <ScrollView
      style={[styles.container, { backgroundColor: BRAND_THEME.background }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header placeholder */}
      <View style={styles.headerPlaceholder} />

      {/* Promo carousel placeholder */}
      <View style={styles.promoPlaceholder} />

      {/* Categories placeholder */}
      <View style={styles.sectionSpacing} />
      <View style={styles.categoriesPlaceholder}>
        {[1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={styles.categorySkeletonItem} />
        ))}
      </View>

      {/* Product carousel placeholders */}
      <View style={styles.carouselPlaceholder} />
      <View style={styles.carouselPlaceholder} />

      {/* Wishlist preview placeholder */}
      <View style={styles.wishlistPlaceholder} />

      {/* Center loader */}
      <View style={styles.loaderContainer}>
        <Image
          source={require("@/assets/thriftz.png")}
          style={styles.loaderImage}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BRAND_THEME.background,
  },
  headerPlaceholder: {
    height: 50,
    backgroundColor: BRAND_THEME.border,
    marginBottom: 16,
  },
  promoPlaceholder: {
    height: 180,
    backgroundColor: BRAND_THEME.border,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionSpacing: {
    height: 1,
    marginBottom: 16,
  },
  categoriesPlaceholder: {
    flexDirection: "row",
    paddingHorizontal: 8,
    marginBottom: 24,
    gap: 8,
  },
  categorySkeletonItem: {
    width: 70,
    height: 90,
    backgroundColor: BRAND_THEME.border,
    borderRadius: 8,
  },
  carouselPlaceholder: {
    height: 220,
    backgroundColor: BRAND_THEME.border,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 24,
  },
  wishlistPlaceholder: {
    height: 150,
    backgroundColor: BRAND_THEME.border,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 24,
  },
  loaderContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.8)",
  },
  loaderImage: {
    width: 70,
    height: 70,
    resizeMode: "contain",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 10,
  },
});
