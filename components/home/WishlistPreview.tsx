import { View, StyleSheet } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

export function WishlistPreview() {
  const { colors } = useTheme();
  const items = [0, 1, 2, 3];
  
  return (
    <View style={styles.wishlistGrid}>
      {items.map((i) => (
        <View key={i} style={[styles.wishlistItem, { backgroundColor: colors.card }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wishlistGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  wishlistItem: {
    width: '48%',
    height: 120,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});




