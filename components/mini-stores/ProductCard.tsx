import { View, Text, StyleSheet, TouchableOpacity, Image, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { getImageUrl } from '@/lib/sanity';
import type { MiniStoreProduct } from '@/hooks/useMiniStoreProducts';
import { useWishlistAnimation } from '@/hooks/useWishlistAnimation';

interface ProductCardProps {
  product: MiniStoreProduct;
  onPress?: () => void;
}

export function ProductCard({ product, onPress }: ProductCardProps) {
  const { theme, colors } = useTheme();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { animatedStyle, playAnimation } = useWishlistAnimation();
  
  const price = product.discountedPrice || product.price;
  const originalPrice = product.discountedPrice ? product.price : undefined;
  const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  
  // Get the first image URL
  const imageUrl = product.images && product.images.length > 0 
    ? getImageUrl(product.images[0], 400, 400)
    : null;

  const inWishlist = isInWishlist(product._id);

  const handleWishlistToggle = () => {
    toggleWishlist(product._id);
    playAnimation();
  };

  return (
    <TouchableOpacity style={[styles.card, { 
      backgroundColor: colors.card,
      shadowColor: theme === 'dark' ? '#000000' : '#000000',
    }]} activeOpacity={0.7} onPress={onPress}>
      <View style={styles.imageContainer}>
        {imageUrl ? (
          <Image 
            source={{ uri: imageUrl }} 
            style={styles.productImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.imagePlaceholder, { 
            backgroundColor: theme === 'dark' ? colors.neutral : '#F3F4F6' 
          }]}>
            <IconSymbol name="bag.fill" size={40} color={theme === 'dark' ? colors.border : '#E5E7EB'} />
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
        {product.boosted && (
          <View style={styles.boostedBadge}>
            <IconSymbol name="bolt.fill" size={12} color="#FFD700" />
          </View>
        )}

        {/* Wishlist Button with Animation */}
        <TouchableOpacity style={styles.wishlistButton} onPress={handleWishlistToggle}>
          <Animated.View style={animatedStyle}>
            <IconSymbol name="heart.fill" size={16} color={inWishlist ? "#FF6B9D" : "#FFFFFF"} />
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* Product Info */}
      <View style={styles.infoContainer}>
        <View style={styles.infoTop}>
          <Text style={[styles.productName, { color: colors.text }]} numberOfLines={2}>
            {product.title}
          </Text>
          
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.tint }]}>₹{price}</Text>
            {originalPrice && (
              <Text style={[styles.originalPrice, { color: colors.textSecondary }]}>₹{originalPrice}</Text>
            )}
          </View>

          {/* Stock Info */}
          {product.stock <= 5 && product.stock > 0 && (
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
          <View style={styles.storeRow}>
            <View style={styles.storeInfo}>
              <IconSymbol name="storefront.fill" size={12} color={colors.textSecondary} />
              <Text style={[styles.storeName, { color: colors.textSecondary }]} numberOfLines={1}>
                {product.store.name}
              </Text>
              {product.store.isVerified && (
                <View style={styles.verifiedBadge}>
                  <IconSymbol name="star.fill" size={12} color={colors.tint} />
                </View>
              )}
            </View>
            {product.store.rating && (
              <View style={styles.ratingContainer}>
                <IconSymbol name="star.fill" size={12} color="#FFC371" />
                <Text style={[styles.rating, { color: colors.text }]}>{product.store.rating.toFixed(1)}</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productImage: {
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
  wishlistButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    padding: 12,
    minHeight: 140,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  infoTop: {
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 18,
    height: 36,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  originalPrice: {
    fontSize: 13,
    textDecorationLine: 'line-through',
  },
  storeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  storeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  storeName: {
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
  },
  verifiedBadge: {
    marginLeft: 2,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  rating: {
    fontSize: 11,
    fontWeight: '600',
  },
  stockWarning: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
  },
});
