import { useTheme } from '@/contexts/ThemeContext';
import { useMiniStores } from '@/hooks/useMiniStores';
import { getImageUrl } from '@/lib/sanity';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StoreCard } from './StoreCard';

// Category mapping
const CATEGORY_MAP: Record<string, string> = {
  'clothing-fashion': 'Fashion & Apparel',
  'electronics': 'Electronics',
  'books': 'Books & Stationery',
  'accessories': 'Accessories',
  'home-garden': 'Home & Garden',
  'sports-outdoors': 'Sports Equipment',
  'beauty-health': 'Beauty & Health',
  'flowers': 'Flowers',
  'other': 'Other'
};

export function FeaturedStores() {
  const router = useRouter();
  const { colors } = useTheme();
  const { stores, loading } = useMiniStores();

  const scrollRef = useRef<ScrollView | null>(null);
  const [contentWidth, setContentWidth] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const offsetRef = useRef(0);

  // Show only premium stores, sorted by product count or rating
  const featuredStores = useMemo(
    () =>
      stores
        .filter((store) => store.subscriptionPlan === 'premium')
        .sort((a, b) => (b.productCount || 0) - (a.productCount || 0))
        .slice(0, 6),
    [stores]
  );

  useEffect(() => {
    if (loading) return;
    if (!featuredStores.length) return;
    if (!contentWidth || !containerWidth) return;

    const maxOffset = Math.max(0, contentWidth - containerWidth);
    if (maxOffset <= 0) return;

    const id = setInterval(() => {
      const next = offsetRef.current + 0.6;
      offsetRef.current = next >= maxOffset ? 0 : next;
      scrollRef.current?.scrollTo({ x: offsetRef.current, animated: false });
    }, 16);

    return () => clearInterval(id);
  }, [containerWidth, contentWidth, featuredStores.length, loading]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>✨ Featured Stores</Text>
        <TouchableOpacity onPress={() => router.push('/all-stores')}>
          <Text style={[styles.seeAll, { color: colors.tint }]}>View All</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.tint} />
        </View>
      ) : (
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storesContainer}
          onContentSizeChange={(w) => setContentWidth(w)}
          onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
        >
          {featuredStores.map((store) => (
            <View key={store._id} style={styles.storeCardWrapper}>
              <StoreCard
                id={store._id}
                name={store.name}
                category={CATEGORY_MAP[store.categories] || store.categories}
                productsCount={store.productCount || 0}
                rating={store.rating || 0}
                logo={(store.logo ? getImageUrl(store.logo, 100, 100) : 'https://via.placeholder.com/100') || ''}
                banner={(store.coverImage ? getImageUrl(store.coverImage, 400, 150) : 'https://via.placeholder.com/400x150') || ''}
                slug={store.slug?.current}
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
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  storesContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  storeCardWrapper: {
    width: 260,
    marginRight: 16,
  },
});
