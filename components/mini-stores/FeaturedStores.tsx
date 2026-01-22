import { useTheme } from '@/contexts/ThemeContext';
import { useMiniStores } from '@/hooks/useMiniStores';
import { getImageUrl } from '@/lib/sanity';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, Dimensions, Image } from 'react-native';
import { StoreCard } from './StoreCard';

const { width } = Dimensions.get('window');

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

  // Show only premium stores, sorted by product count or rating
  const featuredStores = useMemo(
    () =>
      stores
        .filter((store) => store.subscriptionPlan === 'premium')
        .sort((a, b) => (b.productCount || 0) - (a.productCount || 0))
        .slice(0, 6),
    [stores]
  );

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
      ) : !featuredStores.length ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No featured stores found</Text>
        </View>
      ) : (
        <View style={styles.collageGrid}>
          {featuredStores.map((store, index) => (
            <TouchableOpacity 
              key={store._id} 
              style={[
                styles.storeCardWrapper,
                index % 2 === 0 ? styles.leftCard : styles.rightCard
              ]}
              onPress={() => router.push(`/store/${store.slug?.current}`)}
            >
              <View style={styles.miniStoreCard}>
                {store.coverImage ? (
                  <Image 
                    source={{ uri: getImageUrl(store.coverImage, 200, 100) || undefined }} 
                    style={styles.storeBanner}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.storeBannerPlaceholder, { backgroundColor: colors.neutral }]}>
                    <Text style={styles.placeholderText}>{store.name?.charAt(0) || 'S'}</Text>
                  </View>
                )}
                <View style={styles.storeInfo}>
                  <Text style={[styles.storeName, { color: colors.text }]} numberOfLines={1}>
                    {store.name}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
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
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  collageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  storeCardWrapper: {
    width: (width - 48) / 4, // 4 cards per row (half of previous size)
    marginBottom: 12,
  },
  miniStoreCard: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  storeBanner: {
    width: '100%',
    height: 60,
  },
  storeBannerPlaceholder: {
    width: '100%',
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#9CA3AF',
  },
  storeInfo: {
    padding: 8,
  },
  storeName: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  leftCard: {
    marginRight: 4,
  },
  rightCard: {
    marginLeft: 4,
  },
});
