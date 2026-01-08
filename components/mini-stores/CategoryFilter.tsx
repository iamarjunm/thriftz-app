import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import type { Category } from '@/hooks/useMiniStoreCategories';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

export function CategoryFilter({ categories, selectedCategory, onSelectCategory }: CategoryFilterProps) {
  const { theme, colors } = useTheme();
  
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {categories.map((category) => {
        const isSelected = selectedCategory === category.id;
        
        return (
          <TouchableOpacity
            key={category.id}
            onPress={() => onSelectCategory(category.id)}
            activeOpacity={0.7}
          >
            {isSelected ? (
              <LinearGradient
                colors={theme === 'dark' 
                  ? [colors.tint, colors.accent] 
                  : [colors.tint, colors.accent]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.categoryActive, { shadowColor: colors.tint }]}
              >
                <View style={[styles.iconContainer, { 
                  backgroundColor: theme === 'dark' 
                    ? 'rgba(255, 255, 255, 0.15)' 
                    : 'rgba(255, 255, 255, 0.25)' 
                }]}>
                  <IconSymbol name={category.icon} size={20} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.categoryTextActive}>{category.name}</Text>
                  <Text style={styles.countTextActive}>{category.count} items</Text>
                </View>
              </LinearGradient>
            ) : (
              <View style={[styles.category, { 
                backgroundColor: colors.card,
                borderColor: colors.border,
              }]}>
                <View style={[styles.iconContainerInactive, { 
                  backgroundColor: theme === 'dark' ? colors.neutral : colors.card
                }]}>
                  <IconSymbol name={category.icon} size={20} color={colors.tint} />
                </View>
                <View>
                  <Text style={[styles.categoryText, { color: colors.text }]}>{category.name}</Text>
                  <Text style={[styles.countText, { color: colors.textSecondary }]}>{category.count} items</Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  category: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 2,
    minWidth: 140,
  },
  categoryActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    minWidth: 140,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerInactive: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '700',
  },
  categoryTextActive: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  countText: {
    fontSize: 11,
    marginTop: 2,
  },
  countTextActive: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
});
