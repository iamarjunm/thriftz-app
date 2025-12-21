import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import type { MiniStoreProduct } from '@/hooks/useMiniStoreProducts';
import { useWishlistAnimation } from '@/hooks/useWishlistAnimation';
import { getImageUrl } from '@/lib/sanity';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';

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

  // Dynamic styles
  const dynamicStyles = {
    card: {
      backgroundColor: colors.card,
      borderColor: colors.border,
    },
    imageContainer: {
      backgroundColor: theme === 'dark' ? '#2A2A3A' : '#F5F5F5',
    },
    discountBadge: {
      backgroundColor: colors.accentCoral,
      borderColor: theme === 'dark' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)'
    },
    wishlistButton: {
      backgroundColor: theme === 'dark' ? 'rgba(28, 28, 30, 0.9)' : 'rgba(255, 255, 255, 0.9)',
      shadowColor: theme === 'dark' ? '#000' : 'rgba(0,0,0,0.1)',
    },
    imagePlaceholder: {
      backgroundColor: theme === 'dark' ? colors.neutral : '#F5F5F7',
    },
    placeholderIcon: {
      color: theme === 'dark' ? colors.border : '#E5E5EA',
    },
    productName: {
      color: colors.text,
    },
    price: {
      color: colors.text,
    },
    originalPrice: {
      color: colors.textSecondary,
    },
    stockWarning: {
      color: product.stock === 0 ? colors.danger : colors.alert,
    },
    storeName: {
      color: colors.textSecondary,
    },
    rating: {
      color: colors.text,
    }
  };

  return (
    <View style={[styles.card, dynamicStyles.card]}>
      <Pressable 
        style={styles.pressableArea}
        onPress={onPress}
        android_ripple={{ color: 'rgba(0,0,0,0.05)', borderless: false }}
      >
        <View style={[styles.imageContainer, dynamicStyles.imageContainer]}>
          {imageUrl ? (
            <Image 
              source={{ uri: imageUrl }} 
              style={styles.productImage}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.imagePlaceholder, dynamicStyles.imagePlaceholder]}>
              <IconSymbol name="bag.fill" size={28} color={dynamicStyles.placeholderIcon.color} />
            </View>
          )}
          
          {/* Wishlist Button with Animation */}
          <Pressable 
            style={({ pressed }) => [
              styles.wishlistButton, 
              dynamicStyles.wishlistButton,
              { opacity: pressed ? 0.8 : 1 }
            ]} 
            onPress={handleWishlistToggle}
          >
            <Animated.View style={animatedStyle}>
              <IconSymbol 
                name="heart.fill" 
                size={16} 
                color={inWishlist ? colors.accentCoral : colors.textSecondary} 
              />
            </Animated.View>
          </Pressable>

          {/* Discount Badge */}
          {discount > 0 && (
            <View style={[styles.discountBadge, dynamicStyles.discountBadge]}>
              <Text style={styles.discountText}>-{discount}%</Text>
            </View>
          )}
        </View>

        {/* Product Info */}
        <View style={styles.infoContainer}>
          <Text style={[styles.productName, dynamicStyles.productName]} numberOfLines={2}>
            {product.title}
          </Text>
          
          <View style={styles.priceRow}>
            <Text style={[styles.price, dynamicStyles.price]}>₹{price}</Text>
            {originalPrice && (
              <Text style={[styles.originalPrice, dynamicStyles.originalPrice]}>
                ₹{originalPrice}
              </Text>
            )}
          </View>

          {/* Stock Info */}
          {product.stock <= 5 && product.stock > 0 && (
            <Text style={[styles.stockWarning, dynamicStyles.stockWarning]}>
              {product.stock} left
            </Text>
          )}
          {product.stock === 0 && (
            <Text style={[styles.stockWarning, dynamicStyles.stockWarning]}>
              Out of stock
            </Text>
          )}
        </View>

        {/* Store Info */}
        {product.store && (
          <View style={styles.storeRow}>
            <View style={styles.storeInfo}>
              <IconSymbol name="storefront.fill" size={12} color={colors.textSecondary} />
              <Text style={[styles.storeName, dynamicStyles.storeName]} numberOfLines={1}>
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
                <Text style={[styles.rating, dynamicStyles.rating]}>
                  {product.store.rating.toFixed(1)}
                </Text>
              </View>
            )}
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pressableArea: {
    flex: 1,
    paddingBottom: 8,
  },
  card: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
    transform: [{ scale: 1 }],
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    position: 'relative',
    overflow: 'hidden',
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
    top: 6,
    left: 6,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 3,
    zIndex: 2,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    fontFamily: 'Inter-Bold',
  },
  wishlistButton: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    borderWidth: 1,
  },
  infoContainer: {
    padding: 8,
  },
  productName: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
    fontFamily: 'Inter-Medium',
    lineHeight: 14,
    minHeight: 28,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  price: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
  },
  originalPrice: {
    fontSize: 10,
    textDecorationLine: 'line-through',
    fontFamily: 'Inter-Regular',
    opacity: 0.8,
    marginLeft: 4,
  },
  stockWarning: {
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    opacity: 0.9,
    marginTop: 2,
  },
  storeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  storeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  storeName: {
    fontSize: 10,
    marginLeft: 4,
    fontFamily: 'Inter-Medium',
    flexShrink: 1,
  },
  verifiedBadge: {
    marginLeft: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 4,
  },
  rating: {
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    marginLeft: 2,
  },
});