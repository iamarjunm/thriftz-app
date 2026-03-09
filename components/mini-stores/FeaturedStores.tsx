import { ThriftzLoader } from "@/components/ui/ThriftzLoader";
import { useTheme } from "@/contexts/ThemeContext";
import { useMiniStores } from "@/hooks/useMiniStores";
import { getImageUrl } from "@/lib/sanity";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { StoreCard } from "./StoreCard";

// Category mapping
const CATEGORY_MAP: Record<string, string> = {
  "clothing-fashion": "Fashion & Apparel",
  electronics: "Electronics",
  books: "Books & Stationery",
  accessories: "Accessories",
  "home-garden": "Home & Garden",
  "sports-outdoors": "Sports Equipment",
  "beauty-health": "Beauty & Health",
  flowers: "Flowers",
  other: "Other",
};

export function FeaturedStores() {
  const router = useRouter();
  const { colors } = useTheme();
  const { stores, loading } = useMiniStores();
  const premiumStores = useMemo(
    () => stores.filter((store) => store.subscriptionPlan === "premium"),
    [stores],
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Featured Stores
        </Text>
        <TouchableOpacity onPress={() => router.push("/all-stores")}>
          <Text style={[styles.seeAll, { color: colors.tint }]}>View All</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ThriftzLoader size="small" />
        </View>
      ) : !premiumStores.length ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No premium stores available yet
          </Text>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storesContainer}
        >
          {premiumStores.map((store) => (
            <View key={store._id} style={styles.storeCardWrapper}>
              <StoreCard
                id={store._id}
                name={store.name}
                category={CATEGORY_MAP[store.categories] || store.categories}
                productsCount={store.productCount || 0}
                rating={store.rating || 0}
                logo={
                  store.logo
                    ? (getImageUrl(store.logo, 100, 100) ?? undefined)
                    : undefined
                }
                banner={
                  store.coverImage
                    ? (getImageUrl(store.coverImage, 400, 150) ?? undefined)
                    : undefined
                }
                slug={store.slug?.current}
                hideVisitButton
                hideProductCount
              />
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  seeAll: {
    fontSize: 12,
    fontWeight: "600",
  },
  loadingContainer: {
    paddingVertical: 24,
    alignItems: "center",
  },
  emptyContainer: {
    paddingVertical: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  storesContainer: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  storeCardWrapper: {
    width: 180,
    marginRight: 12,
  },
});
