import { PromoCarousel } from '@/components/home/PromoCarousel';
import { CategoryFilter } from '@/components/mini-stores/CategoryFilter';
import { FeaturedStores } from '@/components/mini-stores/FeaturedStores';
import { ProductGrid } from '@/components/mini-stores/ProductGrid';
import { ProductSortBar } from '@/components/mini-stores/ProductSortBar';
import { SortByType } from '@/components/mini-stores/types';
import { useFilteredProducts } from '@/components/mini-stores/useFilteredProducts';
import { HomeHeader } from '@/components/shared/HomeHeader';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useMiniStoreCategories } from '@/hooks/useMiniStoreCategories';
import { useMiniStoreProducts } from '@/hooks/useMiniStoreProducts';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, RefreshControl, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MiniStoresScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<SortByType>('recent');
  const [isCondensed, setIsCondensed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch products from Sanity with real-time updates
  const { products, loading, error, refetch } = useMiniStoreProducts();

  // Get dynamic categories from products
  const categories = useMiniStoreCategories(products);

  const sortedProducts = useFilteredProducts(products, selectedCategory, sortBy);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch?.();
    setRefreshing(false);
  }, [refetch]);

  const handleSearchPress = useCallback(() => {
    router.push('/mini-store-search');
  }, [router]);

  const handleSelectCategory = useCallback((category: string) => {
    setSelectedCategory(category);
  }, []);

  const handleSortChange = useCallback((sortType: SortByType) => {
    setSortBy(sortType);
  }, []);

  const handleProductPress = useCallback((product: any) => {
    router.push(`/product/mini/${product._id}`);
  }, [router]);

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: false }
  );

  useEffect(() => {
    const listenerId = scrollY.addListener(({ value }) => {
      const shouldCondense = value > 80;
      setIsCondensed(prev => (prev === shouldCondense ? prev : shouldCondense));
    });
    return () => {
      scrollY.removeListener(listenerId);
    };
  }, [scrollY]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <HomeHeader 
        searchPlaceholder="Search mini stores..."
        onSearchPress={handleSearchPress}
      />

      <Animated.ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]} // Category filter becomes sticky
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.tint}
            colors={[colors.tint]}
          />
        }
      >
        {/* Top Spacing for Combined Header */}
        <View style={styles.headerSpacing} />

        {/* Promo banner like home page */}
        <PromoCarousel />

        {/* Category Filter - Now sticky */}
        <View
          style={[styles.categorySection, {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
            paddingVertical: isCondensed ? 6 : 12,
          }]}
        >
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
          />
        </View>

        {/* Loading State */}
        {loading && !refreshing && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.tint} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Loading products...
            </Text>
          </View>
        )}

        {/* Error State */}
        {error && !refreshing && (
          <View style={[styles.errorContainer, { backgroundColor: isDark ? colors.neutral : '#FEF2F2' }]}>
            <View style={[styles.errorIcon, { backgroundColor: '#FEE2E2' }]}>
              <IconSymbol name="exclamationmark.bubble.fill" size={32} color="#EF4444" />
            </View>
            <Text style={[styles.errorTitle, { color: colors.text }]}>
              Oops! Something went wrong
            </Text>
            <Text style={[styles.errorText, { color: colors.textSecondary }]}>
              {error?.message || 'An unexpected error occurred'}
            </Text>
            <Text style={[styles.errorHint, { color: colors.textSecondary }]}>
              Pull down to retry
            </Text>
          </View>
        )}

        {/* Content */}
        {!loading && !error && sortedProducts.length === 0 && (
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, { backgroundColor: isDark ? colors.neutral : '#F3F4F6' }]}>
              <IconSymbol name="bag.fill" size={48} color={colors.border} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No products found
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {selectedCategory === 'all' 
                ? "We couldn't find any products at the moment"
                : `No products found in "${selectedCategory}" category`}
            </Text>
          </View>
        )}

        {!loading && !error && sortedProducts.length > 0 && (
          <>
            {/* Featured Stores */}
            {selectedCategory === 'all' && <FeaturedStores />}

            {/* Sort Bar */}
            <ProductSortBar 
              productCount={sortedProducts.length}
              sortBy={sortBy}
              onSortByChange={handleSortChange}
            />

            {/* Products Grid */}
            <ProductGrid products={sortedProducts} onProductPress={handleProductPress} />
          </>
        )}

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  headerSpacing: {
    height: 160, // Height of the full header
  },
  categorySection: {
    borderBottomWidth: 1,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  errorContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    marginHorizontal: 20,
    marginTop: 20,
  },
  errorIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  errorHint: {
    fontSize: 13,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomSpacing: {
    height: 120,
  },
});