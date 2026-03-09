import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, Dimensions, Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useMiniStoreProducts, type MiniStoreProduct } from '@/hooks/useMiniStoreProducts';
import { useProductListings, type ProductListing } from '@/hooks/useProductListings';
import { getImageUrl } from '@/lib/sanity';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;

// Extend the imported types to include additional properties if needed
type ExtendedMiniStoreProduct = MiniStoreProduct & {
  _type: 'miniStoreProduct';
  isBoosted?: boolean;
  store?: {
    name: string;
    isVerified?: boolean;
  };
};

type ExtendedProductListing = ProductListing & {
  _type: 'productListing';
  isAnonymous?: boolean;
  anonymousName?: string;
  seller?: {
    fullName?: string;
  };
};

// Union type for wishlist products
type WishlistProduct = ExtendedMiniStoreProduct | ExtendedProductListing;

export default function WishlistScreen() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { wishlistIds, toggleWishlist, clearWishlist } = useWishlist();
  const isGuestMode = !authLoading && (!user || user.isAnonymous);

  useEffect(() => {
    if (isGuestMode) {
      router.replace('/(auth)/login');
    }
  }, [isGuestMode, router]);

  if (isGuestMode) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  if (authLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  // Fetch products from both sources
  const { products: miniProducts } = useMiniStoreProducts();
  const { products: buyLendProducts } = useProductListings();

  // Filter products that are in wishlist
  const wishlistItems = useMemo(() => {
    const miniItems: ExtendedMiniStoreProduct[] = miniProducts
      .filter(p => wishlistIds.has(p._id))
      .map(p => ({ ...p, _type: 'miniStoreProduct' as const }));
    const buyLendItems: ExtendedProductListing[] = buyLendProducts
      .filter(p => wishlistIds.has(p._id))
      .map(p => ({ ...p, _type: 'productListing' as const }));
    return [...miniItems, ...buyLendItems];
  }, [miniProducts, buyLendProducts, wishlistIds]);

  if (wishlistItems.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <IconSymbol name="chevron.left" size={24} color={colors.text} />
            </TouchableOpacity>
            <View>
              <Text style={[styles.headerTitle, { color: colors.text }]}>My Wishlist</Text>
              <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                0 items
              </Text>
            </View>
          </View>
        </View>

        {/* Empty State */}
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIcon, { backgroundColor: isDark ? colors.neutral : '#FEE2E2' }]}>
            <IconSymbol name="heart.fill" size={64} color="#FF6B9D" />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Your wishlist is empty</Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Save items you love to find them easily later
          </Text>
          <TouchableOpacity
            style={[styles.browseButton, { backgroundColor: colors.tint }]}
            onPress={() => router.push('/(tabs)/mini-stores')}
          >
            <Text style={styles.browseButtonText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const renderMiniStoreCard = (product: ExtendedMiniStoreProduct) => {
    const price = product.discountedPrice || product.price;
    const originalPrice = product.discountedPrice ? product.price : undefined;
    const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
    const imageUrl = product.images && product.images.length > 0
      ? getImageUrl(product.images[0], 400, 400)
      : null;

    return (
      <TouchableOpacity
        key={product._id}
        style={[styles.miniStoreCard, { backgroundColor: colors.card }]}
        onPress={() => router.push(`/product/mini/${product._id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.miniImageContainer}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.miniProductImage}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: isDark ? colors.neutral : '#F3F4F6' }]}>
              <IconSymbol name="bag.fill" size={40} color={isDark ? colors.border : '#E5E7EB'} />
            </View>
          )}

          {/* Discount Badge */}
          {discount > 0 && (
            <LinearGradient
              colors={['#FF6B9D', '#FFC371']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.discountBadge}
            >
              <Text style={styles.discountText}>-{discount}%</Text>
            </LinearGradient>
          )}

          {/* Boosted Badge */}
          {product.isBoosted && (
            <View style={styles.boostedBadge}>
              <IconSymbol name="bolt.fill" size={12} color="#FFD700" />
            </View>
          )}

          {/* Remove button */}
          <TouchableOpacity
            style={styles.miniRemoveButton}
            onPress={(e) => {
              e.stopPropagation();
              toggleWishlist(product._id);
            }}
          >
            <IconSymbol name="heart.fill" size={16} color="#FF6B9D" />
          </TouchableOpacity>
        </View>

        <View style={styles.miniProductInfo}>
          <View style={styles.miniInfoTop}>
            <Text style={[styles.miniProductName, { color: colors.text }]} numberOfLines={2}>
              {product.title}
            </Text>

            <View style={styles.miniPriceRow}>
              <Text style={[styles.miniPrice, { color: colors.tint }]}>₹{price}</Text>
              {originalPrice && (
                <Text style={[styles.miniOriginalPrice, { color: colors.textSecondary }]}>₹{originalPrice}</Text>
              )}
            </View>

            {/* Stock Info */}
            {product.stock !== undefined && product.stock > 0 && product.stock <= 5 && (
              <Text style={[styles.stockWarning, { color: '#FF6B6B' }]}>
                Only {product.stock} left!
              </Text>
            )}
            {product.stock === 0 && (
              <Text style={[styles.stockWarning, { color: '#FF6B6B' }]}>
                Out of stock
              </Text>
            )}
          </View>

          {/* Store Info */}
          {product.store && (
            <View style={styles.miniStoreRow}>
              <View style={styles.miniStoreInfo}>
                <IconSymbol name="storefront.fill" size={12} color={colors.textSecondary} />
                <Text style={[styles.miniStoreName, { color: colors.textSecondary }]} numberOfLines={1}>
                  {product.store.name}
                </Text>
                {product.store.isVerified && (
                  <View style={styles.verifiedBadge}>
                    <IconSymbol name="star.fill" size={12} color={colors.tint} />
                  </View>
                )}
              </View>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderBuyLendCard = (product: ExtendedProductListing) => {
    const imageUrl = (product.images && product.images.length > 0)
      ? getImageUrl(product.images[0], 400, 400)
      : null;
    const conditionInfo = CONDITION_MAP[product.condition as keyof typeof CONDITION_MAP];
    const displayPrice = product.listingType === 'sell' ? product.price : product.rentalRate?.amount;
    const priceLabel = product.listingType === 'sell' ? '' : `/${product.rentalRate?.duration || 'day'}`;

    return (
      <TouchableOpacity
        key={product._id}
        style={[styles.buyLendCard, { backgroundColor: colors.card }]}
        onPress={() => {
          router.push({
            pathname: '/product/buy-lend/[slug]',
            params: { slug: product.slug?.current }
          } as any);
        }}
        activeOpacity={0.7}
      >
        <View style={styles.buyLendImageContainer}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.buyLendProductImage}
              resizeMode="cover"
            />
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

          <View style={[styles.typeBadge, {
            backgroundColor: product.listingType === 'sell' ? colors.tint : '#3B82F6'
          }]}
          >
            <Text style={styles.typeBadgeText}>
              {product.listingType === 'sell' ? 'SELL' : 'RENT'}
            </Text>
          </View>

          {/* Remove button */}
          <TouchableOpacity
            style={styles.buyLendRemoveButton}
            onPress={(e) => {
              e.stopPropagation();
              toggleWishlist(product._id);
            }}
          >
            <IconSymbol name="heart.fill" size={14} color="#FF6B9D" />
          </TouchableOpacity>
        </View>

        <View style={styles.buyLendProductInfo}>
          <View style={styles.buyLendInfoTop}>
            <Text style={[styles.buyLendProductTitle, { color: colors.text }]} numberOfLines={2}>
              {product.title}
            </Text>

            <View style={styles.buyLendProductMeta}>
              <View style={[styles.conditionBadge, { backgroundColor: `${conditionInfo.color}15` }]}
              >
                <Text style={[styles.conditionText, { color: conditionInfo.color }]}>
                  {conditionInfo.label}
                </Text>
              </View>
            </View>

            <View style={styles.buyLendPriceRow}>
              <Text style={[styles.buyLendPrice, { color: colors.tint }]}>
                ₹{displayPrice?.toLocaleString('en-IN')}
                {priceLabel && (
                  <Text style={[styles.buyLendPriceLabel, { color: colors.textSecondary }]}>
                    {priceLabel}
                  </Text>
                )}
              </Text>
            </View>
          </View>

          <View style={styles.buyLendSellerRow}>
            <View style={[styles.sellerAvatar, { backgroundColor: colors.neutral }]}>
              <IconSymbol name="person.fill" size={12} color={colors.textSecondary} />
            </View>
            <Text style={[styles.sellerName, { color: colors.textSecondary }]} numberOfLines={1}>
              {product.isAnonymous
                ? (product.anonymousName || 'Anonymous')
                : (product.seller?.fullName || 'Unknown User')}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderProductCard = (item: WishlistProduct, index: number) => {
    // Type guard to check if the item is a MiniStoreProduct
    const isMiniStoreProduct = (item: WishlistProduct): item is ExtendedMiniStoreProduct => {
      return item._type === 'miniStoreProduct';
    };

    if (isMiniStoreProduct(item)) {
      return renderMiniStoreCard(item);
    } else {
      return renderBuyLendCard(item);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <IconSymbol name="chevron.left" size={24} color={colors.text} />
          </TouchableOpacity>
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>My Wishlist</Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'}
            </Text>
          </View>
        </View>

        {wishlistItems.length > 0 && (
          <TouchableOpacity
            style={[styles.clearButton, { backgroundColor: isDark ? colors.neutral : '#FEE2E2' }]}
            onPress={clearWishlist}
          >
            <Text style={[styles.clearButtonText, { color: '#EF4444' }]}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Products Grid */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.productsGrid}>
          {wishlistItems.map((item, index) => renderProductCard(item, index))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const CONDITION_MAP = {
  'new': { label: 'Brand New', color: '#10B981' },
  'like-new': { label: 'Like New', color: '#3B82F6' },
  'good': { label: 'Good', color: '#F59E0B' },
  'fair': { label: 'Fair', color: '#F97316' },
  'poor': { label: 'Poor', color: '#EF4444' },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  clearButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },

  // Mini Store Card Styles
  miniStoreCard: {
    width: '48%',
    borderRadius: 16,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  miniImageContainer: {
    width: '100%',
    aspectRatio: 1,
    position: 'relative',
  },
  miniProductImage: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    shadowColor: '#FF6B9D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  discountText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  boostedBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  miniRemoveButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  miniProductInfo: {
    padding: 12,
    minHeight: 140,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  miniInfoTop: {
    flex: 1,
  },
  miniProductName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 18,
    height: 36,
  },
  miniPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  miniPrice: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  miniOriginalPrice: {
    fontSize: 13,
    textDecorationLine: 'line-through',
  },
  miniStoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  miniStoreInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  miniStoreName: {
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
  },
  verifiedBadge: {
    marginLeft: 2,
  },

  // Buy/Lend Card Styles
  buyLendCard: {
    width: '48%',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  buyLendImageContainer: {
    width: '100%',
    aspectRatio: 0.85,
    position: 'relative',
  },
  buyLendProductImage: {
    width: '100%',
    height: '100%',
  },
  typeBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  buyLendRemoveButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buyLendProductInfo: {
    padding: 12,
    minHeight: 120,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  buyLendInfoTop: {
    flex: 1,
  },
  buyLendProductTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 18,
    height: 36,
  },
  buyLendProductMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  conditionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  conditionText: {
    fontSize: 11,
    fontWeight: '600',
  },
  buyLendPriceRow: {
    marginBottom: 8,
  },
  buyLendPrice: {
    fontSize: 18,
    fontWeight: '800',
  },
  buyLendPriceLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  buyLendSellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 'auto',
  },
  sellerAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sellerName: {
    fontSize: 12,
    flex: 1,
  },

  // Shared Styles
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stockWarning: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
  },

  // Empty state styles remain the same
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  browseButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  browseButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
