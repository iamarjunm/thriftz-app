import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useProductListings } from '@/hooks/useProductListings';
import { useRouter } from 'expo-router';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

export function WishlistPreview() {
  const { colors } = useTheme();
  const { wishlistIds } = useWishlist();
  const { products: listings } = useProductListings();
  const router = useRouter();

  // Get wishlist items from listings
  const wishlistItems = listings.filter(listing => wishlistIds.has(listing._id)).slice(0, 4);

  const handleProductPress = (productId: string) => {
    router.push(`/buy-lend/product/${productId}` as any);
  };

  if (wishlistItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <IconSymbol name="heart" size={32} color={colors.textSecondary} />
        <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
          Your wishlist is empty
        </ThemedText>
        <ThemedText style={[styles.emptySubtext, { color: colors.textSecondary }]}>
          Add products you love to see them here
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={[styles.title, { color: colors.text }]}>Wishlist</ThemedText>
        <TouchableOpacity onPress={() => router.push('/wishlist')}>
          <ThemedText style={[styles.seeAll, { color: colors.tint }]}>See all</ThemedText>
        </TouchableOpacity>
      </View>
      
      <View style={styles.wishlistGrid}>
        {wishlistItems.map((item) => (
          <TouchableOpacity
            key={item._id}
            style={[styles.wishlistItem, { backgroundColor: colors.card }]}
            onPress={() => handleProductPress(item._id)}
          >
            {item.images && item.images.length > 0 ? (
              <View style={styles.imageContainer}>
                <ThemedText style={styles.placeholderText}>📷</ThemedText>
              </View>
            ) : (
              <View style={styles.imageContainer}>
                <ThemedText style={styles.placeholderText}>📷</ThemedText>
              </View>
            )}
            <View style={styles.itemInfo}>
              <ThemedText style={[styles.itemTitle, { color: colors.text }]} numberOfLines={2}>
                {item.title}
              </ThemedText>
              <ThemedText style={[styles.itemPrice, { color: colors.tint }]}>
                ${item.price || 'Price on request'}
              </ThemedText>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
  },
  wishlistGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  wishlistItem: {
    width: '48%',
    height: 140,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 80,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 24,
  },
  itemInfo: {
    padding: 8,
    gap: 4,
  },
  itemTitle: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '800',
  },
});




