import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { getImageUrl } from '@/lib/sanity';
import { Alert, Dimensions, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

export type Product = {
  id: string;
  title: string;
  price: number;
  type: 'sell' | 'lend';
  condition: string;
  sellerName: string;
  sellerAvatar: string;
  images: string[];
  location: string;
  postedTime: string;
  category: string;
  description: string;
  isNegotiable: boolean;
  rentPeriod?: string;
  rating?: number;
  distance?: number;
  _id?: string;
  listingType?: string;
  rentalRate?: { amount: number; duration: string };
  isBoosted?: boolean;
  slug?: { current: string };
  _createdAt?: string;
  isAnonymous?: boolean;
  anonymousName?: string;
  seller?: { fullName: string };
};

interface ProductCardProps {
  product: Product;
  onPress?: () => void;
  cardWidth?: number;
}

export function ProductCard({ product, onPress }: ProductCardProps) {
  const { colors, isDark } = useTheme();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const router = useRouter();
  
  // Theme styling based on mode
  const theme = {
    cardBg: isDark ? '#1A1A1A' : '#FFFFFF',
    textPrimary: isDark ? '#FFFFFF' : '#000000',
    textSecondary: isDark ? '#A1A1A1' : '#666666',
    priceText: isDark ? '#FFFFFF' : '#000000',
    discountGreen: '#28a745',
    buttonBorder: isDark ? '#333' : '#EAEAEA',
    primaryButton: '#5D3FD3',
  };

  // Get the image URL
  const imageUrl = product.images && product.images.length > 0 
    ? getImageUrl(product.images[0], 400, 400)
    : null;

  // Get display price based on listing type
  const displayPrice = product.listingType === 'sell' ? product.price : product.rentalRate?.amount;
  const priceLabel = product.listingType === 'sell' ? '' : `/${product.rentalRate?.duration || 'day'}`;
  
  const inWishlist = isInWishlist(product._id || product.id);

  const handleChat = () => {
    // Navigate to chat with seller
    router.push({
      pathname: '/chat/[sellerId]',
      params: { sellerId: product.sellerName || 'unknown' }
    } as any);
  };

  const handleWishlistToggle = () => {
    toggleWishlist(product._id || product.id);
  };

  const handleShare = () => {
    // Share functionality
    Alert.alert('Share', 'Share functionality coming soon!');
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
      {/* Top Image Section */}
      <TouchableOpacity style={styles.imageWrapper} onPress={onPress}>
        {imageUrl ? (
          <Image 
            source={{ uri: imageUrl }} 
            style={styles.productImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: theme.buttonBorder }]}>
            <IconSymbol name="bag.fill" size={32} color={isDark ? "#666666" : "#999999"} />
          </View>
        )}
        
        {/* Floating Icons */}
        <TouchableOpacity style={[styles.iconCircle, styles.leftIcon]} onPress={handleShare}>
          <IconSymbol name="paperplane.fill" size={16} color="#666" />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.iconCircle, styles.rightIcon]} onPress={handleWishlistToggle}>
          <IconSymbol name="heart.fill" size={16} color={inWishlist ? "#FF6B9D" : "#666"} />
        </TouchableOpacity>

        {/* Rating Badge */}
        {product.rating && (
          <View style={styles.ratingBadge}>
            <IconSymbol name="star.fill" size={14} color="#FFD700" />
            <ThemedText style={styles.ratingText}>{product.rating.toFixed(1)}</ThemedText>
          </View>
        )}
      </TouchableOpacity>

      {/* Product Info Section */}
      <View style={styles.infoContainer}>
        {/* Title spans full width */}
        <ThemedText style={[styles.title, { color: '#000', fontWeight: '800' }]} numberOfLines={2}>
          {product.title}
        </ThemedText>

        {/* Price Display */}
        <View style={styles.priceContainer}>
          <ThemedText style={[styles.price, { color: theme.priceText }]}>
            ₹{displayPrice?.toLocaleString('en-IN') || product.price.toLocaleString('en-IN')}
            {priceLabel && (
              <ThemedText style={[styles.priceLabel, { color: theme.textSecondary }]}>
                {priceLabel}
              </ThemedText>
            )}
          </ThemedText>
          {product.isNegotiable && (
            <ThemedText style={[styles.discount, { color: theme.discountGreen }]}>Negotiable</ThemedText>
          )}
        </View>

        {/* Buttons at Bottom */}
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={[styles.secondaryButton, { borderColor: theme.buttonBorder }]} 
            onPress={handleChat}
          >
            <IconSymbol name="message.fill" size={18} color={theme.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.primaryButton, { 
              backgroundColor: '#000',
              borderWidth: 1,
              borderColor: '#000'
            }]}
            onPress={onPress}
          >
            <ThemedText style={[styles.primaryButtonText, { color: '#FFF' }]}>
              ₹{displayPrice?.toLocaleString('en-IN') || product.price.toLocaleString('en-IN')}
              {priceLabel && (
                <ThemedText style={[styles.priceLabel, { color: '#FFF' }]}>
                  {priceLabel}
                </ThemedText>
              )}
            </ThemedText>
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
  ratingBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 3,
    color: '#333',
  },
  infoContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    flex: 1,
    paddingBottom: 15, // Increased from 16 to give more space for buttons
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end', // Changed from 'flex-start' to 'flex-end' to match buttonRow alignment
    marginBottom: 14, // Increased from 10 to give more space
  },
  titleContainer: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 11, // Reduced from 14
    fontWeight: '800', // Extra bold
    color: '#000', // Black color
  },
  subTitle: {
    fontSize: 8, // Reduced from 11
    marginTop: 1,
    color: '#666',
  },
  priceContainer: {
    alignItems: 'flex-end',
    minWidth: 60,
  },
  price: {
    fontSize: 11, // Reduced from 14
    fontWeight: 'bold',
  },
  priceLabel: {
    fontSize: 8, // Reduced from 10
    fontWeight: '500',
  },
  discount: {
    fontSize: 8, // Reduced from 10
    fontWeight: '600',
  },
  secondaryButton: {
    flex: 1,
    height: 36, // Slightly taller for better touch targets
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#5D3FD3',
    fontWeight: '600',
    fontSize: 11,
  },
  btnIcon: {
    marginLeft: 4,
  },
  primaryButton: {
    flex: 1,
    height: 36, // Slightly taller for better touch targets
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    fontWeight: '600',
    fontSize: 11,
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
});
