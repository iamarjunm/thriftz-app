import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import type { MiniStoreProduct } from '@/hooks/useMiniStoreProducts';
import { useWishlistAnimation } from '@/hooks/useWishlistAnimation';
import { getImageUrl } from '@/lib/sanity';
import { Animated, Image, Pressable, StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

interface ProductCardProps {
  product: MiniStoreProduct;
  onPress?: () => void;
}

export function ProductCard({ product, onPress }: ProductCardProps) {
  const { theme, colors, isDark } = useTheme();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { animatedStyle, playAnimation } = useWishlistAnimation();
  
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

  const handleShare = () => {
    // Share functionality
    console.log('Share product:', product.title);
  };

  const handleChat = () => {
    // Chat with store owner
    console.log('Chat with store:', product.store?.name);
  };

  return (
    <View style={[styles.card, { backgroundColor: cardTheme.cardBg }]}>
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

        {/* Price Display */}
        <View style={styles.priceContainer}>
          <Text style={[styles.price, { color: cardTheme.priceText }]}>₹{price}</Text>
          {discount > 0 && (
            <Text style={[styles.discount, { color: cardTheme.discountGreen }]}>{discount}% off</Text>
          )}
        </View>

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
            onPress={handleChat}
          >
            <IconSymbol name="message.fill" size={18} color={cardTheme.textSecondary} />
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
    width: (width - 48) / 2, // Reduced spacing between cards
    height: (width - 48) / 2 + 55, // Increased by 15px (was 40)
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
    paddingBottom: 14, // Increased from 10 to give more space for buttons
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
    fontSize: 10, // Reduced from 11
    fontWeight: '800', // Extra bold
    color: '#000', // Black color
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
    marginTop: 'auto',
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
