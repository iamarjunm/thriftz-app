import { ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';

export function CategoriesGrid() {
  const cats = [
    { icon: 'book.fill', label: 'Textbooks', gradient: ['#FF6B6B', '#FF8E53'] as const },
    { icon: 'tshirt.fill', label: 'Clothing', gradient: ['#4FACFE', '#00F2FE'] as const },
    { icon: 'laptopcomputer', label: 'Gadgets', gradient: ['#667EEA', '#764BA2'] as const },
    { icon: 'person.2.fill', label: 'Roommates', gradient: ['#F093FB', '#F5576C'] as const },
    { icon: 'bicycle', label: 'Vehicles', gradient: ['#43E97B', '#38F9D7'] as const },
    { icon: 'paintpalette.fill', label: 'Art & Craft', gradient: ['#FA709A', '#FEE140'] as const },
    { icon: 'leaf.fill', label: 'Decor', gradient: ['#30CFD0', '#330867'] as const },
    { icon: 'sparkles', label: 'Misc', gradient: ['#A8EDEA', '#FED6E3'] as const },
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




