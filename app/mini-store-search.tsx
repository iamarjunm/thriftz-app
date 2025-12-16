import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Colors } from '@/constants/theme';

const CATEGORIES = [
  { id: 'books', label: 'Books', icon: 'book.fill' as const },
  { id: 'cycles', label: 'Cycles', icon: 'bicycle' as const },
  { id: 'fashion', label: 'Fashion', icon: 'tshirt.fill' as const },
  { id: 'electronics', label: 'Electronics', icon: 'laptopcomputer' as const },
  { id: 'sports', label: 'Sports', icon: 'sportscourt.fill' as const },
];

const STORES = [
  { id: 'bookhub', label: 'BookHub MUJ' },
  { id: 'techdeals', label: 'TechDeals' },
  { id: 'fashion-junction', label: 'Fashion Junction' },
  { id: 'cycle-hub', label: 'Cycle Hub' },
  { id: 'sports-arena', label: 'Sports Arena' },
];

const PRICE_RANGES = [
  { id: 'under-500', label: 'Under ₹500' },
  { id: '500-1000', label: '₹500 - ₹1000' },
  { id: '1000-2000', label: '₹1000 - ₹2000' },
  { id: '2000-5000', label: '₹2000 - ₹5000' },
  { id: 'above-5000', label: 'Above ₹5000' },
];

const OPTIONS = [
  { id: 'verified', label: 'Verified Stores Only' },
  { id: 'new', label: 'New Condition' },
  { id: 'discounted', label: 'Discounted Items' },
  { id: 'available', label: 'In Stock' },
];

const SORT_OPTIONS = [
  { id: 'recent', label: 'Most Recent' },
  { id: 'popular', label: 'Most Popular' },
  { id: 'price-low', label: 'Price: Low to High' },
  { id: 'price-high', label: 'Price: High to Low' },
  { id: 'rating', label: 'Highest Rated' },
];

export default function MiniStoreSearchScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSort, setSelectedSort] = useState('recent');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  const toggleCategory = (id: string) => {
    setSelectedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const toggleStore = (id: string) => {
    setSelectedStores(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const togglePriceRange = (id: string) => {
    setSelectedPriceRanges(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const toggleOption = (id: string) => {
    setSelectedOptions(prev =>
      prev.includes(id) ? prev.filter(o => o !== id) : [...prev, id]
    );
  };

  const clearAllFilters = () => {
    setSelectedSort('recent');
    setSelectedCategories([]);
    setSelectedStores([]);
    setSelectedPriceRanges([]);
    setSelectedOptions([]);
  };

  const activeFiltersCount = selectedCategories.length + selectedStores.length + 
                            selectedPriceRanges.length + selectedOptions.length +
                            (selectedSort !== 'recent' ? 1 : 0);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color="#1F2937" />
        </TouchableOpacity>
        
        <View style={styles.searchBarContainer}>
          <View style={styles.searchBar}>
            <IconSymbol size={20} name="magnifyingglass" color={Colors.light.textSecondary} />
            <TextInput
              placeholder="Search mini store products..."
              placeholderTextColor={Colors.light.textSecondary}
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={styles.clearText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <IconSymbol size={20} name="line.3.horizontal.decrease" color={Colors.light.tint} />
          {activeFiltersCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Active Filters */}
      {activeFiltersCount > 0 && (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.activeFiltersContainer}
          contentContainerStyle={styles.activeFiltersContent}
        >
          {selectedSort !== 'recent' && (
            <View style={styles.activeFilterChip}>
              <Text style={styles.activeFilterText}>
                {SORT_OPTIONS.find(s => s.id === selectedSort)?.label}
              </Text>
              <TouchableOpacity onPress={() => setSelectedSort('recent')}>
                <Text style={styles.chipClose}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
          {selectedCategories.map(catId => {
            const cat = CATEGORIES.find(c => c.id === catId);
            return (
              <View key={catId} style={styles.activeFilterChip}>
                <Text style={styles.activeFilterText}>{cat?.label}</Text>
                <TouchableOpacity onPress={() => toggleCategory(catId)}>
                  <Text style={styles.chipClose}>✕</Text>
                </TouchableOpacity>
              </View>
            );
          })}
          {selectedStores.map(storeId => {
            const store = STORES.find(s => s.id === storeId);
            return (
              <View key={storeId} style={styles.activeFilterChip}>
                <Text style={styles.activeFilterText}>{store?.label}</Text>
                <TouchableOpacity onPress={() => toggleStore(storeId)}>
                  <Text style={styles.chipClose}>✕</Text>
                </TouchableOpacity>
              </View>
            );
          })}
          {selectedPriceRanges.map(priceId => {
            const price = PRICE_RANGES.find(p => p.id === priceId);
            return (
              <View key={priceId} style={styles.activeFilterChip}>
                <Text style={styles.activeFilterText}>{price?.label}</Text>
                <TouchableOpacity onPress={() => togglePriceRange(priceId)}>
                  <Text style={styles.chipClose}>✕</Text>
                </TouchableOpacity>
              </View>
            );
          })}
          {selectedOptions.map(optId => {
            const opt = OPTIONS.find(o => o.id === optId);
            return (
              <View key={optId} style={styles.activeFilterChip}>
                <Text style={styles.activeFilterText}>{opt?.label}</Text>
                <TouchableOpacity onPress={() => toggleOption(optId)}>
                  <Text style={styles.chipClose}>✕</Text>
                </TouchableOpacity>
              </View>
            );
          })}
          <TouchableOpacity onPress={clearAllFilters} style={styles.clearAllButton}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* Search Results */}
      <ScrollView style={styles.content}>
        {searchQuery.length === 0 ? (
          <View style={styles.emptyContainer}>
            <LinearGradient
              colors={['#7B61FF', '#9C8BFF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.emptyIconContainer}
            >
              <IconSymbol name="magnifyingglass" size={60} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.emptyTitle}>Search Mini Stores</Text>
            <Text style={styles.emptyText}>Find products from student-run stores</Text>
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No results found</Text>
            <Text style={styles.emptyText}>Try different keywords or filters</Text>
          </View>
        )}
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowFilters(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Sort By */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Sort By</Text>
              <View style={styles.filterList}>
                {SORT_OPTIONS.map(sort => (
                  <TouchableOpacity
                    key={sort.id}
                    style={[
                      styles.filterChip,
                      selectedSort === sort.id && styles.filterChipActive
                    ]}
                    onPress={() => setSelectedSort(sort.id)}
                  >
                    <Text style={[
                      styles.filterChipText,
                      selectedSort === sort.id && styles.filterChipTextActive
                    ]}>
                      {sort.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Categories */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Categories</Text>
              <View style={styles.filterGrid}>
                {CATEGORIES.map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.filterCard,
                      selectedCategories.includes(category.id) && styles.filterCardActive
                    ]}
                    onPress={() => toggleCategory(category.id)}
                  >
                    <IconSymbol 
                      name={category.icon} 
                      size={24} 
                      color={selectedCategories.includes(category.id) ? '#FFFFFF' : '#7B61FF'} 
                    />
                    <Text style={[
                      styles.filterCardText,
                      selectedCategories.includes(category.id) && styles.filterCardTextActive
                    ]}>
                      {category.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Stores */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Stores</Text>
              <View style={styles.filterList}>
                {STORES.map(store => (
                  <TouchableOpacity
                    key={store.id}
                    style={[
                      styles.filterChip,
                      selectedStores.includes(store.id) && styles.filterChipActive
                    ]}
                    onPress={() => toggleStore(store.id)}
                  >
                    <Text style={[
                      styles.filterChipText,
                      selectedStores.includes(store.id) && styles.filterChipTextActive
                    ]}>
                      {store.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Price Range */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Price Range</Text>
              <View style={styles.filterList}>
                {PRICE_RANGES.map(price => (
                  <TouchableOpacity
                    key={price.id}
                    style={[
                      styles.filterChip,
                      selectedPriceRanges.includes(price.id) && styles.filterChipActive
                    ]}
                    onPress={() => togglePriceRange(price.id)}
                  >
                    <Text style={[
                      styles.filterChipText,
                      selectedPriceRanges.includes(price.id) && styles.filterChipTextActive
                    ]}>
                      {price.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Options */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Options</Text>
              <View style={styles.filterList}>
                {OPTIONS.map(option => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.filterChip,
                      selectedOptions.includes(option.id) && styles.filterChipActive
                    ]}
                    onPress={() => toggleOption(option.id)}
                  >
                    <Text style={[
                      styles.filterChipText,
                      selectedOptions.includes(option.id) && styles.filterChipTextActive
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* Modal Footer */}
          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.clearButton} onPress={clearAllFilters}>
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={() => setShowFilters(false)}
            >
              <LinearGradient
                colors={['#7B61FF', '#9C8BFF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.applyButtonGradient}
              >
                <Text style={styles.applyButtonText}>
                  Apply Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBarContainer: {
    flex: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
  },
  clearText: {
    fontSize: 18,
    color: '#9CA3AF',
    fontWeight: 'bold',
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  filterBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  activeFiltersContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  activeFiltersContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    marginRight: 8,
  },
  activeFilterText: {
    fontSize: 13,
    color: '#1F2937',
    fontWeight: '600',
  },
  chipClose: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: 'bold',
  },
  clearAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#7B61FF',
  },
  clearAllText: {
    fontSize: 13,
    color: '#7B61FF',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#7B61FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  closeButton: {
    fontSize: 28,
    color: '#1F2937',
    fontWeight: '300',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  filterSection: {
    marginBottom: 32,
  },
  filterSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  filterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  filterCard: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  filterCardActive: {
    backgroundColor: '#7B61FF',
    borderColor: '#7B61FF',
  },
  filterCardText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  filterCardTextActive: {
    color: '#FFFFFF',
  },
  filterList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  filterChip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  filterChipActive: {
    backgroundColor: '#7B61FF',
    borderColor: '#7B61FF',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 12,
  },
  clearButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#7B61FF',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#7B61FF',
  },
  applyButton: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  applyButtonGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
