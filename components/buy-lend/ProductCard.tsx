import { View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';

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

export function ProductCard({ product, onPress, cardWidth }: ProductCardProps) {
  const { colors } = useTheme();
  
  return (
    <TouchableOpacity 
      style={[
        styles.productCard,
        { backgroundColor: colors.card, shadowColor: colors.tint },
        cardWidth ? { width: cardWidth } : undefined,
      ]}
      activeOpacity={0.9}
      onPress={onPress}
    >
      {/* Product Image */}
      <View style={styles.productImageContainer}>
        <View style={[styles.productImagePlaceholder, { backgroundColor: colors.neutral }]}>
          <IconSymbol name="tag.fill" size={40} color={colors.border} />
        </View>
        
        {/* Type Badge */}
        <View style={[
          styles.typeBadge,
          product.type === 'sell' 
            ? { backgroundColor: colors.tint } 
            : { backgroundColor: '#3B82F6' }
        ]}>
          <ThemedText style={styles.typeBadgeText}>
            {product.type === 'sell' ? 'SELL' : 'RENT'}
          </ThemedText>
        </View>

        {/* Wishlist Button */}
        <TouchableOpacity style={styles.wishlistButton} activeOpacity={0.7}>
          <IconSymbol name="heart.fill" size={16} color="#FFFFFF" />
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
        <ThemedText style={[styles.productTitle, { color: colors.text }]} numberOfLines={2}>
          {product.title}
        </ThemedText>
        
        <View style={styles.productMeta}>
          <View style={[styles.conditionBadge, { backgroundColor: `${colors.tint}20` }]}>
            <ThemedText style={[styles.conditionText, { color: colors.tint }]}>{product.condition}</ThemedText>
          </View>
          <ThemedText style={[styles.categoryText, { color: colors.textSecondary }]}>{product.category}</ThemedText>
        </View>

        <View style={styles.priceRow}>
          <View>
            <ThemedText style={[styles.productPrice, { color: colors.tint }]}>
              ₹{product.price.toLocaleString('en-IN')}
              {product.rentPeriod && (
                <ThemedText style={[styles.rentPeriod, { color: colors.textSecondary }]}>/{product.rentPeriod}</ThemedText>
              )}
            </ThemedText>
          </View>
        </View>

        <View style={[styles.sellerInfo, { borderTopColor: colors.border }]}>
          <View style={[styles.sellerAvatar, { backgroundColor: colors.neutral }]}>
            <IconSymbol name="person.fill" size={14} color={colors.textSecondary} />
          </View>
          <ThemedText style={[styles.sellerName, { color: colors.text }]} numberOfLines={1}>
            {product.seller}
          </ThemedText>
          <ThemedText style={[styles.postedTime, { color: colors.textSecondary }]}>{product.postedTime}</ThemedText>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  productCard: {
    width: (width - 48) / 2,
    borderRadius: 16,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 16,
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
  wishlistButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  negotiableTag: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: '#F59E0B',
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
    padding: 10,
  },
  productTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
    lineHeight: 16,
  },
  productMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  conditionBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  conditionText: {
    fontSize: 9,
    fontWeight: '600',
  },
  categoryText: {
    fontSize: 10,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  productPrice: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  rentPeriod: {
    fontSize: 11,
    fontWeight: 'normal',
  },
  sellerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 6,
    borderTopWidth: 1,
  },
  sellerAvatar: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerName: {
    fontSize: 10,
    fontWeight: '500',
    flex: 1,
  },
  postedTime: {
    fontSize: 9,
  },
});
