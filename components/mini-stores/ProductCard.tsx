import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import type { MiniStoreProduct } from '@/hooks/useMiniStoreProducts';
import { useWishlistAnimation } from '@/hooks/useWishlistAnimation';
import { getImageUrl } from '@/lib/sanity';
import { Animated, Image, Pressable, StyleSheet, Text, View, TouchableOpacity, Dimensions, Share, Alert, ActivityIndicator } from 'react-native';
import { useState } from 'react';

const { width } = Dimensions.get('window');

interface ProductCardProps {
  product: MiniStoreProduct;
  onPress?: () => void;
  cardWidth?: number;
}

export function ProductCard({ product, onPress, cardWidth }: ProductCardProps) {
  const { theme, colors, isDark } = useTheme();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const { animatedStyle, playAnimation } = useWishlistAnimation();
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  
  // Theme styling based on mode
  const cardTheme = {
    cardBg: isDark ? '#1A1A1A' : '#FFFFFF',
    textPrimary: isDark ? '#FFFFFF' : '#000000',
    textSecondary: isDark ? '#A1A1A1' : '#666666',
    priceText: isDark ? '#FFFFFF' : '#000000',
    discountGreen: '#28a745',
    buttonBorder: isDark ? '#333' : '#EAEAEA',
    primaryButton: '#5D3FD3',
  };
  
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

  const handleShare = async () => {
    try {
      const productUrl = `https://mujthriftz.in/product/mini/${product._id}`;
      const message = `Check out this product: ${product.title}\nPrice: ₹${(product.discountedPrice || product.price).toLocaleString('en-IN')}\n\n${productUrl}`;
      
      const result = await Share.share({
        message: message,
        url: productUrl,
        title: product.title,
      });
      
      if (result.action === Share.sharedAction) {
        console.log('Product shared successfully');
      }
    } catch (error) {
      console.error('Error sharing product:', error);
      Alert.alert('Share Error', 'Unable to share product. Please try again.');
    }
  };

  const handleAddToCart = async () => {
    if (isAddingToCart) return; // Prevent multiple clicks
    
    try {
      setIsAddingToCart(true);
      await addItem({
        productId: product._id,
        quantity: 1,
        selectedSize: null
      });
      
      Alert.alert('Added to Cart', `${product.title} has been added to your cart.`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      Alert.alert('Error', 'Failed to add item to cart. Please try again.');
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <View style={[styles.card, { 
      backgroundColor: cardTheme.cardBg,
      width: cardWidth || (width - 48) / 2,
      height: (cardWidth || (width - 48) / 2) + 55,
    }]}>
      {/* Top Image Section */}
      <TouchableOpacity style={styles.imageWrapper} onPress={onPress}>
        {imageUrl ? (
          <Image 
            source={{ uri: imageUrl }} 
            style={styles.productImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: cardTheme.buttonBorder }]}>
            <IconSymbol name="bag.fill" size={32} color={isDark ? "#666666" : "#999999"} />
          </View>
        )}
        
        {/* Floating Icons */}
        <TouchableOpacity style={[styles.iconCircle, styles.leftIcon]} onPress={handleShare}>
          <IconSymbol name="paperplane.fill" size={16} color="#666" />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.iconCircle, styles.rightIcon]} onPress={handleWishlistToggle}>
          <Animated.View style={animatedStyle}>
            <IconSymbol name="heart.fill" size={16} color={inWishlist ? "#FF6B9D" : "#666"} />
          </Animated.View>
        </TouchableOpacity>

        {/* Discount Badge */}
        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{discount}%</Text>
          </View>
        )}

        {/* Rating Badge */}
        {product.store?.rating && (
          <View style={styles.ratingBadge}>
            <IconSymbol name="star.fill" size={14} color="#FFD700" />
            <Text style={styles.ratingText}>{product.store.rating.toFixed(1)}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Product Info Section */}
      <View style={styles.infoContainer}>
        {/* Title spans full width */}
        <Text style={[styles.title, { color: '#000', fontWeight: '800' }]} numberOfLines={2}>
          {product.title}
        </Text>

        {/* Stock Info */}
        <>
          {product.stock <= 5 && product.stock > 0 && (
            <Text style={[styles.stockWarning, { color: colors.alert }]}>
              {product.stock} left
            </Text>
          )}
          {product.stock === 0 && (
            <Text style={[styles.stockWarning, { color: colors.danger }]}>
              Out of stock
            </Text>
          )}
        </>

        {/* Buttons at Bottom */}
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={[styles.secondaryButton, { borderColor: cardTheme.buttonBorder }]} 
            onPress={handleAddToCart}
            disabled={isAddingToCart}
          >
            {isAddingToCart ? (
              <ActivityIndicator size={16} color={cardTheme.textSecondary} />
            ) : (
              <IconSymbol name="cart.fill" size={18} color={cardTheme.textSecondary} />
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.primaryButton, { 
              backgroundColor: '#000',
              borderWidth: 1,
              borderColor: '#000'
            }]}
            onPress={onPress}
          >
            <Text style={[styles.primaryButtonText, { color: '#FFF' }]}>
              ₹{price}
              {discount > 0 && (
                <Text style={[styles.discount, { color: '#FFF' }]}>-{discount}%</Text>
              )}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    padding: 8,
    alignSelf: 'center',
    // Shadow for iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    // Shadow for Android
    elevation: 3,
    marginBottom: 12,
  },
  imageWrapper: {
    width: '100%',
    height: '65%', // Increased for better image visibility
    borderRadius: 15,
    backgroundColor: '#F7F8FA',
    position: 'relative',
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    position: 'absolute',
    top: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    // Subtle shadow for icons
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1,
  },
  leftIcon: { left: 8 },
  rightIcon: { right: 8 },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#28a745',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 6,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '600',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 6,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 2,
    color: '#333',
  },
  infoContainer: {
    paddingVertical: 6,
    paddingHorizontal: 4,
    flex: 1,
    paddingBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12, // Increased from 8 to give more space
  },
  titleContainer: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 10,
    fontWeight: '800',
    color: '#000',
    marginBottom: 5,
  },
  subTitle: {
    fontSize: 7, // Reduced from 8
    marginTop: 1,
    color: '#666',
  },
  priceContainer: {
    alignItems: 'flex-end',
    minWidth: 50,
  },
  price: {
    fontSize: 10, // Reduced from 11
    fontWeight: 'bold',
  },
  discount: {
    fontSize: 7, // Reduced from 8
    fontWeight: '600',
  },
  stockWarning: {
    fontSize: 7, // Reduced from 8
    fontWeight: '600',
    marginBottom: 6,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 2,
  },
  priceButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  chatButtonContainer: {
    alignSelf: 'center',
    marginTop: 8,
  },
  secondaryButton: {
    flex: 1,
    height: 32, // Slightly taller for better touch targets
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#5D3FD3',
    fontWeight: '600',
    fontSize: 9,
  },
  btnIcon: {
    marginLeft: 3,
  },
  primaryButton: {
    flex: 1,
    height: 32, // Slightly taller for better touch targets
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    fontWeight: '600',
    fontSize: 9,
  },
});
