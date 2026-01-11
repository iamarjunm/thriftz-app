import { HomeHeader } from '@/components/shared/HomeHeader';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { ProductListing, useProductListings } from '@/hooks/useProductListings';
import { getImageUrl } from '@/lib/sanity';
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, Pressable, RefreshControl, ScrollView, StatusBar, StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type TabType = 'all' | 'sell' | 'lend';
type SortType = 'recent' | 'price-low' | 'price-high' | 'boosted';
type ViewMode = 'grid' | 'list';

const CATEGORIES = [
  { value: 'all', label: 'All', icon: 'list.bullet' },
  { value: 'textbooks', label: 'Textbooks', icon: 'book.fill' },
  { value: 'electronics', label: 'Electronics', icon: 'laptopcomputer' },
  { value: 'furniture', label: 'Furniture', icon: 'house.fill' },
  { value: 'clothing', label: 'Clothing', icon: 'tshirt.fill' },
  { value: 'accessories', label: 'Accessories', icon: 'bag.fill' },
  { value: 'gaming', label: 'Gaming', icon: 'sportscourt.fill' },
  { value: 'vehicles', label: 'Vehicles', icon: 'bicycle' },
  { value: 'other', label: 'Other', icon: 'sparkles' },
] as const;

const CONDITION_MAP = {
  'new': { label: 'Brand New', color: '#10B981' },
  'like-new': { label: 'Like New', color: '#3B82F6' },
  'good': { label: 'Good', color: '#F59E0B' },
  'fair': { label: 'Fair', color: '#F97316' },
  'poor': { label: 'Poor', color: '#EF4444' },
};

export default function BuyLendScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors, isDark } = useTheme();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { width } = useWindowDimensions();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortType>('recent');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [refreshing, setRefreshing] = useState(false);
  
  const { products, loading, error, refetch } = useProductListings();

  useEffect(() => {
    const incoming = typeof params?.category === 'string' ? params.category : null;
    if (!incoming) return;
    setSelectedCategory(incoming);
    setViewMode('grid');
  }, [params?.category]);

  useFocusEffect(
    useCallback(() => {
      refetch().catch(() => {});
    }, [refetch])
  );

  const handleSearchPress = useCallback(() => {
    router.push('/buy-lend-search');
  }, [router]);

  const togglePriceSort = useCallback(() => {
    setSortBy((prev) => (prev === 'price-low' ? 'price-high' : 'price-low'));
  }, []);

  const isPriceSort = sortBy === 'price-low' || sortBy === 'price-high';
  const priceSortLabel = sortBy === 'price-high' ? 'Price ↓' : 'Price ↑';
  const priceSortIcon = sortBy === 'price-high' ? 'chevron.down' : 'chevron.up';

  const filteredProducts = useMemo(() => {
    let filtered = [...products];
    if (activeTab !== 'all') {
      filtered = filtered.filter(p => p.listingType === activeTab);
    }
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }
    filtered.sort((a, b) => {
      if (sortBy === 'recent') {
        return new Date(b._createdAt).getTime() - new Date(a._createdAt).getTime();
      }
      if (sortBy === 'boosted') {
        if (a.isBoosted && !b.isBoosted) return -1;
        if (!a.isBoosted && b.isBoosted) return 1;
        return new Date(b._createdAt).getTime() - new Date(a._createdAt).getTime();
      }
      if (sortBy === 'price-low' || sortBy === 'price-high') {
        const priceA = a.listingType === 'sell' ? (a.price || 0) : (a.rentalRate?.amount || 0);
        const priceB = b.listingType === 'sell' ? (b.price || 0) : (b.rentalRate?.amount || 0);
        return sortBy === 'price-low' ? priceA - priceB : priceB - priceA;
      }
      return 0;
    });
    return filtered;
  }, [products, activeTab, selectedCategory, sortBy]);

  const featuredProducts = useMemo(() => {
    // Keep featured static: always top boosted/recent regardless of filters.
    const source = [...products];
    source.sort((a, b) => {
      if (a.isBoosted && !b.isBoosted) return -1;
      if (!a.isBoosted && b.isBoosted) return 1;
      return new Date(b._createdAt).getTime() - new Date(a._createdAt).getTime();
    });
    return source.slice(0, 10);
  }, [products]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleProductPress = (product: ProductListing) => {
    router.push({ pathname: '/product/buy-lend/[slug]', params: { slug: product.slug.current } } as any);
  };

  const gridLayout = useMemo(() => {
    // Always show at least 3 cards per row on marketplace
    const horizontalPadding = 8;
    const columnGap = 8;
    const columns = width < 900 ? 3 : 4;

    const availableWidth = width - horizontalPadding * 2;
    const cardWidth = (availableWidth - columnGap * (columns - 1)) / columns;

    return {
      columns,
      cardWidth,
      horizontalPadding,
      columnGap,
    };
  }, [width]);

  const renderGridProductCard = (product: ProductListing) => {
    const imageUrl = (product.images && product.images.length > 0) ? getImageUrl(product.images[0], 400, 400) : null;
    const conditionInfo = CONDITION_MAP[product.condition];
    const displayPrice = product.listingType === 'sell' ? product.price : product.rentalRate?.amount;
    const priceLabel = product.listingType === 'sell' ? '' : `/${product.rentalRate?.duration || 'day'}`;
    const inWishlist = isInWishlist(product._id);

    return (
      <Pressable
        style={[
          styles.productCard,
          {
            width: gridLayout.cardWidth,
            backgroundColor: colors.card,
          },
        ]}
        onPress={() => handleProductPress(product)}
      >
        <View style={styles.imageContainer}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.productImage} resizeMode="cover" />
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.neutral }]}>
              <IconSymbol name="bag.fill" size={32} color={colors.border} />
            </View>
          )}
          {product.isBoosted && (
            <View style={styles.boostedBadge}>
              <IconSymbol name="star.fill" size={12} color="#FFD700" />
            </View>
          )}
          <View style={[styles.typeBadge, { backgroundColor: product.listingType === 'sell' ? colors.tint : '#3B82F6' }]}>
            <ThemedText style={styles.typeBadgeText}>{product.listingType === 'sell' ? 'SELL' : 'RENT'}</ThemedText>
          </View>
          <TouchableOpacity 
            style={styles.wishlistButton} 
            onPress={(e) => {
              e.stopPropagation();
              toggleWishlist(product._id);
            }}
          >
            <IconSymbol name="heart.fill" size={14} color={inWishlist ? "#FF6B9D" : "#FFFFFF"} />
          </TouchableOpacity>
        </View>
        <View style={styles.productInfo}>
          <ThemedText style={[styles.productTitle, { color: colors.text }]} numberOfLines={2}>
            {product.title}
          </ThemedText>
          <View style={styles.metaRow}>
            <View style={[styles.conditionBadge, { backgroundColor: `${conditionInfo.color}14` }]}>
              <ThemedText style={[styles.conditionText, { color: conditionInfo.color }]}>{conditionInfo.label}</ThemedText>
            </View>
            <View style={[styles.smallPill, { borderColor: colors.border, backgroundColor: `${colors.text}08` }]}>
              <ThemedText style={[styles.smallPillText, { color: colors.textSecondary }]}>
                {product.listingType === 'sell' ? 'Buy' : 'Rent'}
              </ThemedText>
            </View>
          </View>
          <ThemedText style={[styles.price, { color: colors.tint }]}>
            ₹{displayPrice?.toLocaleString('en-IN')}
            {priceLabel && <ThemedText style={[styles.priceLabel, { color: colors.textSecondary }]}>{priceLabel}</ThemedText>}
          </ThemedText>
        </View>
      </Pressable>
    );
  };

  const renderFeaturedCard = (product: ProductListing) => {
    const imageUrl = (product.images && product.images.length > 0) ? getImageUrl(product.images[0], 400, 400) : null;
    const displayPrice = product.listingType === 'sell' ? product.price : product.rentalRate?.amount;
    const priceLabel = product.listingType === 'sell' ? '' : `/${product.rentalRate?.duration || 'day'}`;
    const inWishlist = isInWishlist(product._id);

    return (
      <Pressable
        key={product._id}
        style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => handleProductPress(product)}
      >
        <View style={[styles.featureImageWrap, { backgroundColor: colors.neutral }]}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.featureImage} resizeMode="cover" />
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.neutral }]}>
              <IconSymbol name="bag.fill" size={24} color={colors.border} />
            </View>
          )}
          {product.isBoosted && (
            <View style={[styles.featureBadge, { backgroundColor: colors.tint }]}>
              <ThemedText style={styles.featureBadgeText}>Featured</ThemedText>
            </View>
          )}
          <TouchableOpacity
            style={[styles.featureHeart, { backgroundColor: `${colors.card}CC`, borderColor: colors.border }]}
            onPress={(e) => {
              e.stopPropagation();
              toggleWishlist(product._id);
            }}
          >
            <IconSymbol name="heart.fill" size={14} color={inWishlist ? '#FF6B9D' : colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.featureInfo}>
          <ThemedText style={[styles.featureTitle, { color: colors.text }]} numberOfLines={2}>
            {product.title}
          </ThemedText>
          <ThemedText style={[styles.featurePrice, { color: colors.tint }]}>
            ₹{displayPrice?.toLocaleString('en-IN')}
            {priceLabel && <ThemedText style={[styles.priceLabel, { color: colors.textSecondary }]}>{priceLabel}</ThemedText>}
          </ThemedText>
        </View>
      </Pressable>
    );
  };

  const renderListProductRow = (product: ProductListing) => {
    const imageUrl = (product.images && product.images.length > 0) ? getImageUrl(product.images[0], 300, 300) : null;
    const conditionInfo = CONDITION_MAP[product.condition];
    const displayPrice = product.listingType === 'sell' ? product.price : product.rentalRate?.amount;
    const priceLabel = product.listingType === 'sell' ? '' : `/${product.rentalRate?.duration || 'day'}`;
    const inWishlist = isInWishlist(product._id);

    return (
      <Pressable
        style={[styles.listRow, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => handleProductPress(product)}
      >
        <View style={[styles.listImageWrap, { backgroundColor: colors.neutral }]}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.listImage} resizeMode="cover" />
          ) : (
            <View style={styles.listImagePlaceholder}>
              <IconSymbol name="bag.fill" size={22} color={colors.border} />
            </View>
          )}
          <View style={[styles.listTypeBadge, { backgroundColor: product.listingType === 'sell' ? colors.tint : '#3B82F6' }]}>
            <ThemedText style={styles.typeBadgeText}>{product.listingType === 'sell' ? 'SELL' : 'RENT'}</ThemedText>
          </View>
        </View>

        <View style={styles.listInfo}>
          <ThemedText style={[styles.listTitle, { color: colors.text }]} numberOfLines={2}>
            {product.title}
          </ThemedText>

          <View style={styles.listMetaRow}>
            <View style={[styles.conditionBadge, { backgroundColor: `${conditionInfo.color}15` }]}>
              <ThemedText style={[styles.conditionText, { color: conditionInfo.color }]}>{conditionInfo.label}</ThemedText>
            </View>

            <TouchableOpacity
              style={[styles.listWishlistButton, { backgroundColor: `${colors.text}0D` }]}
              onPress={(e) => {
                e.stopPropagation();
                toggleWishlist(product._id);
              }}
            >
              <IconSymbol name="heart.fill" size={14} color={inWishlist ? "#FF6B9D" : colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ThemedText style={[styles.listPrice, { color: colors.tint }]}>
            ₹{displayPrice?.toLocaleString('en-IN')}
            {priceLabel && <ThemedText style={[styles.priceLabel, { color: colors.textSecondary }]}>{priceLabel}</ThemedText>}
          </ThemedText>

          <View style={styles.sellerRow}>
            <View style={[styles.sellerAvatar, { backgroundColor: colors.neutral }]}>
              <IconSymbol name="person.fill" size={12} color={colors.textSecondary} />
            </View>
            <ThemedText style={[styles.sellerName, { color: colors.textSecondary }]} numberOfLines={1}>
              {product.isAnonymous ? (product.anonymousName || 'Anonymous') : (product.seller?.fullName || 'Unknown User')}
            </ThemedText>
          </View>
        </View>
      </Pressable>
    );
  };

  const renderItem = ({ item }: { item: ProductListing }) => {
    return viewMode === 'grid' ? renderGridProductCard(item) : renderListProductRow(item);
  };

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText style={[styles.loadingText, { color: colors.textSecondary }]}>Loading marketplace...</ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={styles.errorContainer}>
          <View style={[styles.errorIcon, { backgroundColor: isDark ? colors.neutral : '#FEE2E2' }]}>
            <IconSymbol name="exclamationmark.bubble.fill" size={32} color="#EF4444" />
          </View>
          <ThemedText style={[styles.errorTitle, { color: colors.text }]}>Oops! Something went wrong</ThemedText>
          <ThemedText style={[styles.errorText, { color: colors.textSecondary }]}>{error}</ThemedText>
          <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.tint }]} onPress={refetch}>
            <ThemedText style={styles.retryButtonText}>Try Again</ThemedText>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <Animated.FlatList
        key={viewMode === 'grid' ? `grid-${gridLayout.columns}` : 'list'}
        data={filteredProducts}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        numColumns={viewMode === 'grid' ? gridLayout.columns : 1}
        columnWrapperStyle={
          viewMode === 'grid'
            ? {
                paddingHorizontal: gridLayout.horizontalPadding,
                gap: gridLayout.columnGap,
                justifyContent: 'space-between',
              }
            : undefined
        }
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} colors={[colors.tint]} />}
        ListHeaderComponent={
          <>
            <HomeHeader 
        searchPlaceholder="Search marketplace..."
        onSearchPress={handleSearchPress}
      />
            <View style={[styles.filtersContainer, { backgroundColor: colors.background }]}>
              <View style={styles.marketHeaderRow}>
                <ThemedText style={[styles.title, { color: colors.text }]}>Marketplace</ThemedText>
                <TouchableOpacity
                  style={[styles.createListingBtn, { backgroundColor: `${colors.tint}12`, borderColor: `${colors.tint}40` }]}
                  onPress={() => router.push({ pathname: '/create-listing' } as any)}
                  activeOpacity={0.8}
                >
                  <IconSymbol name="tag.fill" size={16} color={colors.tint} />
                  <ThemedText style={[styles.createListingText, { color: colors.tint }]}>Create your listing</ThemedText>
                </TouchableOpacity>
              </View>

              {featuredProducts.length > 0 && (
                <>
                  <View style={styles.sectionRow}>
                    <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>Featured</ThemedText>
                    <ThemedText style={[styles.sectionHint, { color: colors.textSecondary }]}>Boosted + recent</ThemedText>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.featureRow}
                  >
                    {featuredProducts.map(renderFeaturedCard)}
                  </ScrollView>
                </>
              )}

              <View style={[styles.tabs, { backgroundColor: colors.card }]}>
                {(['all', 'sell', 'lend'] as TabType[]).map((tab) => (
                  <TouchableOpacity
                    key={tab}
                    style={[styles.tab, activeTab === tab && { backgroundColor: colors.tint }]}
                    onPress={() => setActiveTab(tab)}
                    activeOpacity={0.7}
                  >
                    <ThemedText style={[styles.tabText, { color: activeTab === tab ? '#FFFFFF' : colors.textSecondary }]}>
                      {tab === 'all' ? 'All' : tab === 'sell' ? 'Buy' : 'Rent'}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.value}
                    style={[
                      styles.categoryChip,
                      {
                        backgroundColor: selectedCategory === cat.value ? colors.tint : colors.background,
                        borderColor: selectedCategory === cat.value ? colors.tint : colors.border,
                      },
                    ]}
                    onPress={() => setSelectedCategory(cat.value)}
                    activeOpacity={0.7}
                  >
                    <IconSymbol name={cat.icon as any} size={16} color={selectedCategory === cat.value ? '#FFFFFF' : colors.text} />
                    <ThemedText style={[styles.categoryChipText, { color: selectedCategory === cat.value ? '#FFFFFF' : colors.text }]}>
                      {cat.label}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={[styles.sortBar, { borderTopColor: colors.border }]}>
                <View style={styles.sortButtons}>
                  {[
                    {
                      key: 'recent',
                      label: 'Recent',
                      icon: 'clock',
                      active: sortBy === 'recent',
                      onPress: () => setSortBy('recent'),
                    },
                    {
                      key: 'boosted',
                      label: 'Boosted',
                      icon: 'star.fill',
                      active: sortBy === 'boosted',
                      onPress: () => setSortBy('boosted'),
                    },
                    {
                      key: 'price',
                      label: priceSortLabel,
                      icon: priceSortIcon,
                      active: isPriceSort,
                      onPress: togglePriceSort,
                    },
                  ].map((sort) => (
                    <TouchableOpacity
                      key={sort.key}
                      style={[styles.sortButton, { backgroundColor: sort.active ? `${colors.tint}20` : 'transparent' }]}
                      onPress={sort.onPress}
                      activeOpacity={0.7}
                    >
                      <IconSymbol name={sort.icon as any} size={14} color={sort.active ? colors.tint : colors.textSecondary} />
                      <ThemedText style={[styles.sortButtonText, { color: sort.active ? colors.tint : colors.textSecondary }]}>
                        {sort.label}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={[styles.viewToggle, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <TouchableOpacity
                    style={[styles.viewToggleBtn, viewMode === 'grid' && { backgroundColor: `${colors.tint}18` }]}
                    onPress={() => setViewMode('grid')}
                    activeOpacity={0.7}
                  >
                    <IconSymbol
                      name="square.grid.2x2.fill"
                      size={16}
                      color={viewMode === 'grid' ? colors.tint : colors.textSecondary}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.viewToggleBtn, viewMode === 'list' && { backgroundColor: `${colors.tint}18` }]}
                    onPress={() => setViewMode('list')}
                    activeOpacity={0.7}
                  >
                    <IconSymbol
                      name="list.bullet"
                      size={16}
                      color={viewMode === 'list' ? colors.tint : colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, { backgroundColor: isDark ? colors.neutral : '#F3F4F6' }]}>
              <IconSymbol name="bag.fill" size={48} color={colors.border} />
            </View>
            <ThemedText style={[styles.emptyTitle, { color: colors.text }]}>No products found</ThemedText>
            <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>Try adjusting your filters or check back later</ThemedText>
          </View>
        }
        ItemSeparatorComponent={
          viewMode === 'list'
            ? () => <View style={{ height: 8 }} />
            : undefined
        }
        ListFooterComponent={<View style={styles.bottomSpacing} />}
      />
      
      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.tint }]}
        onPress={() => router.push({ pathname: '/create-listing' } as any)}
        activeOpacity={0.8}
      >
        <IconSymbol name="tag.fill" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 16, paddingTop: 4 },

  filtersContainer: {
    paddingTop: 6,
    paddingBottom: 10,
  },
  marketHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    marginBottom: 12,
    gap: 10,
  },
  title: { fontSize: 20, fontWeight: '900', paddingHorizontal: 12, marginBottom: 0, letterSpacing: -0.3 },
  createListingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  createListingText: {
    fontSize: 11,
    fontWeight: '800',
  },

  sectionRow: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 14, fontWeight: '900' },
  sectionHint: { fontSize: 11, fontWeight: '700' },

  featureRow: { paddingHorizontal: 12, paddingBottom: 6, gap: 8 },
  featureCard: {
    width: 150,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  featureImageWrap: { width: '100%', aspectRatio: 1, position: 'relative' },
  featureImage: { width: '100%', height: '100%' },
  featureBadge: {
    position: 'absolute',
    left: 8,
    top: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 999,
  },
  featureBadgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  featureHeart: {
    position: 'absolute',
    right: 8,
    top: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureInfo: { padding: 9, gap: 3 },
  featureTitle: { fontSize: 11, fontWeight: '800', lineHeight: 15 },
  featurePrice: { fontSize: 12, fontWeight: '900' },

  tabs: { flexDirection: 'row', marginHorizontal: 12, marginBottom: 12, borderRadius: 10, padding: 3, gap: 3 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 7, alignItems: 'center' },
  tabText: { fontSize: 13, fontWeight: '600' },

  categoriesScroll: { paddingHorizontal: 12, gap: 6, marginBottom: 10 },
  categoryChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 18, gap: 5, borderWidth: 1 },
  categoryChipText: { fontSize: 12, fontWeight: '600' },

  sortBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, paddingTop: 10, borderTopWidth: 1 },
  sortButtons: { flexDirection: 'row', gap: 6, flex: 1, paddingRight: 10 },
  sortButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8, gap: 4 },
  sortButtonText: { fontSize: 12, fontWeight: '600' },
  viewToggle: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  viewToggleBtn: {
    width: 36,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  productCard: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  imageContainer: { width: '100%', aspectRatio: 1, position: 'relative' },
  productImage: { width: '100%', height: '100%' },
  imagePlaceholder: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  boostedBadge: { position: 'absolute', top: 6, left: 6, backgroundColor: 'rgba(0, 0, 0, 0.6)', borderRadius: 6, padding: 4 },
  typeBadge: { position: 'absolute', top: 6, right: 6, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5 },
  typeBadgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800', letterSpacing: 0.3 },
  wishlistButton: { position: 'absolute', bottom: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center' },

  productInfo: { padding: 8, gap: 6 },
  productTitle: { fontSize: 12, fontWeight: '800', lineHeight: 16, minHeight: 32 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  conditionBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
  conditionText: { fontSize: 9, fontWeight: '700' },
  smallPill: { borderWidth: 1, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 999 },
  smallPillText: { fontSize: 9, fontWeight: '800' },
  price: { fontSize: 13, fontWeight: '900' },
  priceLabel: { fontSize: 10, fontWeight: '600' },

  listRow: {
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: 12,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  listImageWrap: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  listImage: {
    width: '100%',
    height: '100%',
  },
  listImagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listTypeBadge: {
    position: 'absolute',
    left: 6,
    top: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  listInfo: {
    flex: 1,
    minHeight: 80,
    justifyContent: 'space-between',
  },
  listTitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: -0.2,
    lineHeight: 17,
  },
  listMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  listWishlistButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listPrice: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: -0.2,
  },

  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sellerAvatar: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  sellerName: { fontSize: 12, fontWeight: '700' },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 16 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  errorIcon: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  errorTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  errorText: { fontSize: 14, textAlign: 'center', marginBottom: 24 },
  retryButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  retryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, paddingHorizontal: 32 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  bottomSpacing: { height: 100 },
});


