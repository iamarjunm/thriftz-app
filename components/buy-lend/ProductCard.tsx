import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { Alert, Dimensions, StyleSheet, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export type Product = {
  id: string;
  title: string;
  price: number;
  type: 'sell' | 'lend';
  condition: string;
  seller: string;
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
};

interface ProductCardProps {
  product: Product;
  onPress?: () => void;
  cardWidth?: number;
}

export function ProductCard({ product, onPress }: ProductCardProps) {
  const { colors } = useTheme();
  
  return (
    <TouchableOpacity 
      style={[
        styles.productCard,
        { backgroundColor: colors.card },
      ]}
      activeOpacity={0.9}
      onPress={onPress}
    >
      {/* Product Image */}
      <View style={styles.productImageContainer}>
        <View style={[styles.productImagePlaceholder, { backgroundColor: '#1A1A1A' }]}> 
          <IconSymbol name="tag.fill" size={32} color="#333333" />
        </View>
        
        {/* Type Badge */}
        <View style={[
          styles.typeBadge,
          product.type === 'sell' 
            ? { backgroundColor: '#7C3AED' } 
            : { backgroundColor: '#9333EA' }
        ]}>
          <ThemedText style={styles.typeBadgeText}>
            {product.type === 'sell' ? 'SELL' : 'RENT'}
          </ThemedText>
        </View>

        {/* Add to Cart Button */}
        <TouchableOpacity
          style={styles.addToCartButton}
          activeOpacity={0.7}
          onPress={() => {
            Alert.alert('Cart not available', 'Cart currently supports mini-store products only.');
          }}
        >
          <IconSymbol name="cart.fill" size={16} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Negotiable Tag */}
        {product.isNegotiable && (
          <View style={styles.negotiableTag}>
            <ThemedText style={styles.negotiableText}>Negotiable</ThemedText>
          </View>
        )}
      </View>

      {/* Product Info */}
      <View style={styles.productInfo}>
        <ThemedText style={[styles.productTitle, { color: colors.text }]} numberOfLines={1}>
          {product.title}
        </ThemedText>
        
        <View style={styles.priceRow}>
          <ThemedText style={[styles.productPrice, { color: '#7C3AED' }]}> 
            ₹{product.price.toLocaleString('en-IN')}
            {product.rentPeriod && (
              <ThemedText style={[styles.rentPeriod, { color: colors.textSecondary }]}>/{product.rentPeriod}</ThemedText>
            )}
          </ThemedText>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  productCard: {
    width: (width - 48) / 3, // Adjust for 3-column grid
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
    backgroundColor: '#121212', // Dark card background
  },
  productImageContainer: {
    width: '100%',
    aspectRatio: 1,
    position: 'relative',
  },
  productImagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  addToCartButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#7C3AED', // Royal purple
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  negotiableTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#7C3AED', // Royal purple
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  negotiableText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  productInfo: {
    padding: 12,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    color: '#FFFFFF',
    lineHeight: 18,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '700',
  },
  rentPeriod: {
    fontSize: 12,
    fontWeight: '500',
  },
});
