import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';

export interface StoreCardProps {
  id: string;
  name: string;
  category: string;
  productsCount: number;
  rating: number;
  logo?: string;
  banner?: string;
  slug?: string;
  onPress?: () => void;
}

export function StoreCard({
  id,
  name,
  category,
  productsCount,
  rating,
  logo,
  banner,
  slug,
  onPress,
}: StoreCardProps) {
  const router = useRouter();
  const { theme, colors } = useTheme();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      // Use slug if available, otherwise fall back to id
      const route = slug || id;
      router.push(`/store/${route}`);
    }
  };

  return (
    <TouchableOpacity style={[styles.card, { 
      backgroundColor: colors.card,
      shadowColor: theme === 'dark' ? '#000000' : '#000',
    }]} onPress={handlePress}>
      {/* Store Banner */}
      <View style={styles.bannerContainer}>
        <Image 
          source={{ uri: banner }}
          style={styles.bannerImage}
          resizeMode="cover"
        />
        <View style={[styles.logoContainer, { 
          backgroundColor: colors.card,
          borderColor: colors.card,
        }]}>
          <Image 
            source={{ uri: logo }}
            style={styles.logoImage}
            resizeMode="cover"
          />
        </View>
      </View>
      
      {/* Store Info */}
      <View style={styles.storeInfo}>
        <View style={styles.storeTextContainer}>
          <ThemedText style={[styles.storeName, { color: colors.text }]} numberOfLines={1}>{name}</ThemedText>
          <ThemedText style={[styles.storeCategory, { color: colors.textSecondary }]}>{category}</ThemedText>
        </View>
        <View style={[styles.ratingContainer, { 
          backgroundColor: theme === 'dark' ? colors.neutral : '#F3F4F6' 
        }]}>
          <IconSymbol name="star.fill" size={14} color="#F59E0B" />
          <ThemedText style={[styles.ratingText, { color: colors.text }]}>{rating}</ThemedText>
        </View>
      </View>
      
      <View style={[styles.storeFooter, { borderTopColor: colors.border }]}>
        <ThemedText style={[styles.productsCount, { color: colors.textSecondary }]}>{productsCount} products</ThemedText>
        <View style={[styles.visitButton, { 
          backgroundColor: theme === 'dark' 
            ? 'rgba(167, 139, 250, 0.2)' 
            : '#F5F3FF' 
        }]}>
          <ThemedText style={[styles.visitText, { color: colors.tint }]}>Visit</ThemedText>
          <IconSymbol name="chevron.right" size={12} color={colors.tint} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: 12, // Reduced from 16
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 0, // Remove bottom margin (handled by grid)
  },
  bannerContainer: {
    height: 80, // Reduced from 120 for smaller cards
    position: 'relative',
    backgroundColor: '#F3F4F6',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  logoContainer: {
    position: 'absolute',
    bottom: -20, // Adjusted from -24
    left: 12, // Reduced from 16
    width: 48, // Reduced from 64
    height: 48, // Reduced from 64
    borderRadius: 12, // Reduced from 16
    borderWidth: 3,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  storeInfo: {
    padding: 12, // Reduced from 16
    paddingTop: 28, // Adjusted from 32
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  storeTextContainer: {
    flex: 1,
    marginRight: 6, // Reduced from 8
  },
  storeName: {
    fontSize: 14, // Reduced from 16
    fontWeight: '700',
    marginBottom: 2, // Reduced from 4
  },
  storeCategory: {
    fontSize: 11, // Reduced from 12
  },
  storeFooter: {
    padding: 12, // Reduced from 16
    paddingTop: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
  },
  productsCount: {
    fontSize: 11, // Reduced from 13
    fontWeight: '500',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6, // Reduced from 8
    paddingVertical: 3, // Reduced from 4
    borderRadius: 10, // Reduced from 12
  },
  ratingText: {
    fontSize: 11, // Reduced from 12
    fontWeight: '600',
    marginLeft: 3, // Reduced from 4
  },
  visitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10, // Reduced from 12
    paddingVertical: 5, // Reduced from 6
    borderRadius: 12, // Reduced from 16
  },
  visitText: {
    fontSize: 11, // Reduced from 12
    fontWeight: '600',
    marginRight: 3, // Reduced from 4
  },
});
