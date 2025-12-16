import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  FlatList,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { ProductCard } from '@/components/buy-lend';
import type { Product } from '@/components/buy-lend';
import { MARKETPLACE_PRODUCTS } from '@/constants/marketplace-data';
import { FilterModal, FilterOptions } from '@/components/buy-lend/FilterModal';

export default function BuyLendSearchScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    sortBy: 'recent',
    categories: [],
    type: 'all',
    priceRange: { min: '', max: '' },
    rentalPriceRange: { min: '', max: '' },
    condition: [],
    negotiable: 'all',
    location: [],
  });

  // Apply all filters and search
  const filteredProducts = useMemo(() => {
    let results = [...MARKETPLACE_PRODUCTS];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      results = results.filter(
        product =>
          product.title.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.seller.toLowerCase().includes(query)
      );
    }

    // Type filter (sell/lend)
    if (filters.type !== 'all') {
      results = results.filter(product => product.type === filters.type);
    }

    // Category filter
    if (filters.categories.length > 0) {
      results = results.filter(product => filters.categories.includes(product.category));
    }

    // Price range filter (for sale items)
    if (filters.priceRange.min || filters.priceRange.max) {
      results = results.filter(product => {
        if (product.type !== 'sell') return true;
        const min = parseFloat(filters.priceRange.min) || 0;
        const max = parseFloat(filters.priceRange.max) || Infinity;
        return product.price >= min && product.price <= max;
      });
    }

    // Rental price range filter (for rent items)
    if (filters.rentalPriceRange.min || filters.rentalPriceRange.max) {
      results = results.filter(product => {
        if (product.type !== 'lend') return true;
        const min = parseFloat(filters.rentalPriceRange.min) || 0;
        const max = parseFloat(filters.rentalPriceRange.max) || Infinity;
        return product.price >= min && product.price <= max;
      });
    }

    // Condition filter
    if (filters.condition.length > 0) {
      results = results.filter(product => filters.condition.includes(product.condition));
    }

    // Negotiable filter
    if (filters.negotiable !== 'all') {
      const isNegotiable = filters.negotiable === 'yes';
      results = results.filter(product => product.isNegotiable === isNegotiable);
    }

    // Location filter
    if (filters.location.length > 0) {
      results = results.filter(product => filters.location.includes(product.location));
    }

    // Sort
    switch (filters.sortBy) {
      case 'price-low':
        results.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        results.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        results.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'recent':
      default:
        // Already in recent order
        break;
    }

    return results;
  }, [searchQuery, filters]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.type !== 'all') count++;
    if (filters.categories.length > 0) count += filters.categories.length;
    if (filters.priceRange.min || filters.priceRange.max) count++;
    if (filters.rentalPriceRange.min || filters.rentalPriceRange.max) count++;
    if (filters.condition.length > 0) count += filters.condition.length;
    if (filters.negotiable !== 'all') count++;
    if (filters.location.length > 0) count += filters.location.length;
    if (filters.sortBy !== 'recent') count++;
    return count;
  }, [filters]);

  const handleApplyFilters = (newFilters: FilterOptions) => {
    setFilters(newFilters);
  };

  const handleProductPress = (product: Product) => {
    router.push({ pathname: '/product/buy-lend/[id]', params: { id: product.id } });
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <View style={styles.productWrapper}>
      <ProductCard product={item} onPress={() => handleProductPress(item)} />
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>

        <View style={[styles.searchBar, { backgroundColor: isDark ? colors.neutral : '#f5f5f5' }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search marketplace..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={[styles.clearText, { color: colors.textSecondary }]}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[styles.filterButton, { backgroundColor: isDark ? colors.neutral : '#f5f5f5' }]}
          onPress={() => setShowFilters(true)}
        >
          <IconSymbol name="line.3.horizontal.decrease" size={24} color={colors.text} />
          {activeFiltersCount > 0 && (
            <View style={[styles.filterBadge, { backgroundColor: colors.tint }]}>
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Active Filters Summary */}
      {activeFiltersCount > 0 && (
        <View style={[styles.activeFiltersSummary, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Text style={[styles.activeFiltersText, { color: colors.textSecondary }]}>
            {activeFiltersCount} filter{activeFiltersCount > 1 ? 's' : ''} active
          </Text>
          <TouchableOpacity
            onPress={() =>
              setFilters({
                sortBy: 'recent',
                categories: [],
                type: 'all',
                priceRange: { min: '', max: '' },
                rentalPriceRange: { min: '', max: '' },
                condition: [],
                negotiable: 'all',
                location: [],
              })
            }
          >
            <Text style={[styles.clearFiltersText, { color: colors.tint }]}>Clear all</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Results */}
      <View style={styles.resultsHeader}>
        <Text style={[styles.resultsCount, { color: colors.text }]}>
          {filteredProducts.length} {filteredProducts.length === 1 ? 'result' : 'results'}
        </Text>
      </View>

      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        numColumns={2}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <IconSymbol name="magnifyingglass" size={64} color={isDark ? colors.neutral : '#ccc'} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No products found</Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Try adjusting your search or filters
            </Text>
          </View>
        }
      />

      {/* Filter Modal */}
      <FilterModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onApplyFilters={handleApplyFilters}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  clearText: {
    fontSize: 20,
    fontWeight: '300',
  },
  filterButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  activeFiltersSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  activeFiltersText: {
    fontSize: 13,
    fontWeight: '500',
  },
  clearFiltersText: {
    fontSize: 13,
    fontWeight: '600',
  },
  resultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  resultsCount: {
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  row: {
    gap: 12,
  },
  productWrapper: {
    flex: 1,
    marginBottom: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
});
