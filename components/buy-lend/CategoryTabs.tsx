import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

type TabType = 'all' | 'buy' | 'lend';

interface CategoryTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export function CategoryTabs({ activeTab, onTabChange }: CategoryTabsProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.tabsSection, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsContainer}
      >
        <TouchableOpacity 
          style={[
            styles.tab, 
            { backgroundColor: colors.neutral, borderColor: colors.border },
            activeTab === 'all' && { backgroundColor: colors.tint, borderColor: colors.tint }
          ]}
          onPress={() => onTabChange('all')}
          activeOpacity={0.7}
        >
          <IconSymbol 
            size={20} 
            name="storefront.fill" 
            color={activeTab === 'all' ? '#FFFFFF' : '#000000'} 
          />
          <ThemedText style={[
            styles.tabText,
            { color: activeTab === 'all' ? '#FFFFFF' : '#000000' }
          ]}>
            All Items
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[
            styles.tab,
            { backgroundColor: colors.neutral, borderColor: colors.border },
            activeTab === 'buy' && { backgroundColor: colors.tint, borderColor: colors.tint }
          ]}
          onPress={() => onTabChange('buy')}
          activeOpacity={0.7}
        >
          <IconSymbol 
            size={20} 
            name="bag.fill" 
            color={activeTab === 'buy' ? '#FFFFFF' : '#000000'} 
          />
          <ThemedText style={[
            styles.tabText,
            { color: activeTab === 'buy' ? '#FFFFFF' : '#000000' }
          ]}>
            Buy & Sell
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[
            styles.tab,
            { backgroundColor: colors.neutral, borderColor: colors.border },
            activeTab === 'lend' && { backgroundColor: colors.tint, borderColor: colors.tint }
          ]}
          onPress={() => onTabChange('lend')}
          activeOpacity={0.7}
        >
          <IconSymbol 
            size={20} 
            name="arrow.left.arrow.right" 
            color={activeTab === 'lend' ? '#FFFFFF' : '#000000'} 
          />
          <ThemedText style={[
            styles.tabText,
            { color: activeTab === 'lend' ? '#FFFFFF' : '#000000' }
          ]}>
            Lend & Borrow
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabsSection: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  tabsContainer: {
    gap: 10,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
