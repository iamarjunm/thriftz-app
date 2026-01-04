import { HomeHeader } from '@/components/shared/HomeHeader';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { ProductListing, useProductListings } from '@/hooks/useProductListings';
import { getImageUrl } from '@/lib/sanity';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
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

  useFocusEffect(
    useCallback(() => {
      refetch().catch(() => {});
    }, [refetch])
  );

  const handleSearchPress = useCallback(() => {
    router.push('/buy-lend-search');
  }, [router]);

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

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleProductPress = (product: ProductListing) => {
    router.push({ pathname: '/product/buy-lend/[slug]', params: { slug: product.slug.current } } as any);
  };

  const gridLayout = useMemo(() => {
    const horizontalPadding = 12;
    const columnGap = 12;
    const minimumCardWidth = 80;

    const availableWidth = width - horizontalPadding * 2;
    // Always use 4 columns if possible, otherwise fall back to 3 or 2
    const columns = Math.min(4, Math.max(2, Math.floor((availableWidth + columnGap) / (minimumCardWidth + columnGap))));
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
          <View style={styles.productInfoTop}>
            <ThemedText style={[styles.productTitle, { color: colors.text }]} numberOfLines={2}>{product.title}</ThemedText>
            <View style={styles.productMeta}>
              <View style={[styles.conditionBadge, { backgroundColor: `${conditionInfo.color}15` }]}>
                <ThemedText style={[styles.conditionText, { color: conditionInfo.color }]}>{conditionInfo.label}</ThemedText>
              </View>
            </View>
            <View style={styles.priceRow}>
              <ThemedText style={[styles.price, { color: colors.tint }]}>
                ₹{displayPrice?.toLocaleString('en-IN')}
                {priceLabel && <ThemedText style={[styles.priceLabel, { color: colors.textSecondary }]}>{priceLabel}</ThemedText>}
              </ThemedText>
            </View>
          </View>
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
            <HomeHeader onSearchPress={handleSearchPress} />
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
                    { value: 'recent', label: 'Recent', icon: 'clock' },
                    { value: 'boosted', label: 'Boosted', icon: 'star.fill' },
                    { value: 'price-low', label: 'Price ↑', icon: 'chevron.right' },
                    { value: 'price-high', label: 'Price ↓', icon: 'chevron.left' },
                  ].map((sort) => (
                    <TouchableOpacity
                      key={sort.value}
                      style={[styles.sortButton, { backgroundColor: sortBy === sort.value ? `${colors.tint}20` : 'transparent' }]}
                      onPress={() => setSortBy(sort.value as SortType)}
                    >
                      <IconSymbol name={sort.icon as any} size={14} color={sortBy === sort.value ? colors.tint : colors.textSecondary} />
                      <ThemedText style={[styles.sortButtonText, { color: sortBy === sort.value ? colors.tint : colors.textSecondary }]}>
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
            ? () => <View style={{ height: 10 }} />
            : undefined
        }
        ListFooterComponent={<View style={styles.bottomSpacing} />}
      />
    </SafeAreaView>
  );
}

 const styles = StyleSheet.create({
   container: { flex: 1 },
   scrollContent: {
     paddingBottom: 20,
   },
   filtersContainer: {
     paddingTop: 20,
     paddingBottom: 12,
   },
   marketHeaderRow: {
     flexDirection: 'row',
     alignItems: 'center',
     justifyContent: 'space-between',
     paddingHorizontal: 16,
     marginBottom: 16,
     gap: 12,
   },
   createListingBtn: {
     flexDirection: 'row',
     alignItems: 'center',
     gap: 8,
     paddingHorizontal: 12,
     paddingVertical: 9,
     borderRadius: 999,
     borderWidth: 1,
   },
   createListingText: {
     fontSize: 12,
     fontWeight: '800',
   },
   loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
   loadingText: { marginTop: 12, fontSize: 16 },
   errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
   errorIcon: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
   errorTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
   errorText: { fontSize: 14, textAlign: 'center', marginBottom: 24 },
   retryButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
   retryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
   title: { fontSize: 28, fontWeight: 'bold', paddingHorizontal: 16, marginBottom: 16 },
   tabs: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 16, borderRadius: 12, padding: 4, gap: 4 },
   tab: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
   tabText: { fontSize: 14, fontWeight: '600' },
   categoriesScroll: { paddingHorizontal: 16, gap: 8, marginBottom: 12 },
   categoryChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, gap: 6, borderWidth: 1 },
   categoryChipText: { fontSize: 13, fontWeight: '600' },
   sortBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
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
    shadowOpacity: 0.08, 
    shadowRadius: 10, 
    shadowOffset: { width: 0, height: 4 }, 
    elevation: 3,
    // Remove aspectRatio to allow natural height
  },
   imageContainer: { width: '100%', aspectRatio: 1, position: 'relative' },
   productImage: { width: '100%', height: '100%' },
   imagePlaceholder: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
   boostedBadge: { position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(0, 0, 0, 0.6)', borderRadius: 8, padding: 6 },
   typeBadge: { position: 'absolute', top: 8, right: 8, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
   typeBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
   wishlistButton: { position: 'absolute', bottom: 8, right: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center' },
   productInfo: { padding: 8, minHeight: 100, flexDirection: 'column', justifyContent: 'space-between' },
   productInfoTop: { flex: 1 },
   productTitle: { fontSize: 12, fontWeight: '700', marginBottom: 4, lineHeight: 16, height: 32 },
   productMeta: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
   conditionBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
   conditionText: { fontSize: 11, fontWeight: '600' },
   priceRow: { marginBottom: 4 },
   price: { fontSize: 14, fontWeight: '800' },
   priceLabel: { fontSize: 12, fontWeight: '500' },
   sellerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 'auto' },
   sellerAvatar: { width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
   sellerName: { fontSize: 12, flex: 1 },
   listRow: {
     flexDirection: 'row',
     gap: 12,
     marginHorizontal: 16,
     padding: 12,
     borderRadius: 16,
     borderWidth: 1,
   },
   listImageWrap: {
     width: 96,
     height: 96,
     borderRadius: 14,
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
     left: 8,
     top: 8,
     paddingHorizontal: 8,
     paddingVertical: 4,
     borderRadius: 8,
   },
   listInfo: {
     flex: 1,
     minHeight: 96,
     justifyContent: 'space-between',
   },
   listTitle: {
     fontSize: 14,
     fontWeight: '800',
     letterSpacing: -0.2,
     lineHeight: 18,
   },
   listMetaRow: {
     flexDirection: 'row',
     alignItems: 'center',
     justifyContent: 'space-between',
     marginTop: 8,
   },
   listWishlistButton: {
     width: 32,
     height: 32,
     borderRadius: 16,
     alignItems: 'center',
     justifyContent: 'center',
   },
   listPrice: {
     marginTop: 6,
     fontSize: 16,
     fontWeight: '900',
     letterSpacing: -0.2,
   },
   emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, paddingHorizontal: 32 },
   emptyIcon: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
   emptyTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
   emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
   bottomSpacing: { height: 100 },
 });


