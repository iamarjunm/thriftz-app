import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { IconSymbol, type IconSymbolName } from '@/components/ui/icon-symbol';
import { SortByType } from './types';
import { useTheme } from '@/contexts/ThemeContext';

interface ProductSortBarProps {
  productCount: number;
  sortBy: SortByType;
  onSortByChange: (sortType: SortByType) => void;
}

export function ProductSortBar({ productCount, sortBy, onSortByChange }: ProductSortBarProps) {
  const { theme, colors } = useTheme();
  
  const sortOptions: { key: SortByType; label: string; icon: IconSymbolName }[] = [
    { key: 'recent', label: 'Recent', icon: 'sparkles' },
    { key: 'popular', label: 'Popular', icon: 'star.fill' },
    { key: 'price-low', label: 'Price Low', icon: 'tag.fill' },
    { key: 'price-high', label: 'Price High', icon: 'tag.fill' },
  ];
  
  return (
    <View style={[styles.sortBar, { 
      backgroundColor: colors.background,
      borderBottomColor: colors.border,
    }]}>
      <View style={styles.sortHeader}>
        <Text style={[styles.resultCount, { color: colors.text }]}>{productCount} products</Text>
        <View style={[styles.sortByLabel, { 
          backgroundColor: theme === 'dark' ? colors.neutral : '#F9FAFB' 
        }]}>
          <IconSymbol name="tag.fill" size={14} color={colors.textSecondary} />
          <Text style={[styles.sortByText, { color: colors.textSecondary }]}>Sort by</Text>
        </View>
      </View>
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sortOptions}
      >
        {sortOptions.map(opt => {
          const isActive = sortBy === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              style={[
                styles.sortChip, 
                { 
                  backgroundColor: isActive 
                    ? colors.tint 
                    : (theme === 'dark' ? colors.neutral : '#F9FAFB'),
                  borderColor: isActive 
                    ? colors.tint 
                    : (theme === 'dark' ? colors.border : '#F1F5F9'),
                },
                isActive && styles.sortChipActive
              ]}
              onPress={() => onSortByChange(opt.key)}
            >
              <IconSymbol 
                name={opt.icon} 
                size={14} 
                color={isActive ? '#FFFFFF' : colors.tint} 
              />
              <Text style={[
                styles.sortChipText, 
                { color: isActive ? '#FFFFFF' : colors.textSecondary },
                isActive && styles.sortChipTextActive
              ]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sortBar: {
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  sortHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  resultCount: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sortByLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  sortByText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  sortOptions: {
    gap: 10,
    paddingRight: 20,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 24,
    borderWidth: 2,
  },
  sortChipActive: {
    shadowColor: '#7B61FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  sortChipText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  sortChipTextActive: {
    fontWeight: '800',
  },
});
