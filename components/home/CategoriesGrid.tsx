import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

export function CategoriesGrid() {
  const cats = [
    { icon: 'tshirt.fill', label: 'Fashion', gradient: ['#000000', '#333333'] as const },
    { icon: 'book.fill', label: 'Books', gradient: ['#1a1a1a', '#4a4a4a'] as const },
    { icon: 'laptopcomputer', label: 'Gadgets', gradient: ['#000000', '#666666'] as const },
    { icon: 'person.2.fill', label: 'Roommates', gradient: ['#1a1a1a', '#5a5a5a'] as const },
    { icon: 'bicycle', label: 'Vehicles', gradient: ['#43E97B', '#38F9D7'] as const },
    { icon: 'paintpalette.fill', label: 'Art & Craft', gradient: ['#FA709A', '#FEE140'] as const },
    { icon: 'leaf.fill', label: 'Decor', gradient: ['#000000', '#2a2a2a'] as const },
    { icon: 'sparkles', label: 'Misc', gradient: ['#333333', '#666666'] as const },
  ];
  
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContainer}
      style={styles.scrollView}
    >
      {cats.map((c, i) => (
        <TouchableOpacity key={i} activeOpacity={0.8} style={styles.gridItemWrapper}>
          <LinearGradient
            colors={c.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gridItem}
          >
            <IconSymbol size={32} name={c.icon as any} color="#FFFFFF" />
            <ThemedText style={styles.gridLabel}>{c.label}</ThemedText>
          </LinearGradient>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    marginHorizontal: -16, // Extend to edges
    paddingHorizontal: 16,
  },
  scrollContainer: {
    gap: 12,
    paddingRight: 16,
  },
  gridItemWrapper: {
    width: 120,
  },
  gridItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 12,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  gridLabel: {
    marginTop: 8,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    textAlign: 'center',
  },
});




