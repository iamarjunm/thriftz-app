import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMiniStoreProducts } from '@/hooks/useMiniStoreProducts';
import { useProductListings } from '@/hooks/useProductListings';
import { imageUrlFor } from '@/lib/sanity';

// Predictive search suggestions
const SEARCH_SUGGESTIONS = [
  { keywords: ['phone', 'mobile', 'smartphone'], category: 'electronics', title: 'Mobile Phones' },
  { keywords: ['laptop', 'computer', 'pc'], category: 'electronics', title: 'Laptops & Computers' },
  { keywords: ['book', 'textbook', 'notes'], category: 'textbooks', title: 'Books & Study Material' },
  { keywords: ['cycle', 'bike', 'scooter'], category: 'vehicles', title: 'Cycles & Bikes' },
  { keywords: ['shirt', 'jeans', 'dress'], category: 'clothing', title: 'Clothing & Fashion' },
  { keywords: ['chair', 'table', 'desk'], category: 'furniture', title: 'Furniture' },
  { keywords: ['game', 'ps5', 'xbox'], category: 'gaming', title: 'Gaming & Consoles' },
  { keywords: ['lab', 'equipment', 'tools'], category: 'lab-equipment', title: 'Lab Equipment' },
  { keywords: ['bag', 'watch', 'accessory'], category: 'accessories', title: 'Accessories' },
];

const CATEGORIES = [
  { id: 'books', label: 'Books', icon: 'book.fill' as const },
  { id: 'cycles', label: 'Cycles', icon: 'bicycle' as const },
  { id: 'fashion', label: 'Fashion', icon: 'tshirt.fill' as const },
  { id: 'electronics', label: 'Electronics', icon: 'laptopcomputer' as const },
  { id: 'sports', label: 'Sports', icon: 'sportscourt.fill' as const },
];

const TYPES = [
  { id: 'mini-store', label: 'Mini Store' },
  { id: 'buy-sell', label: 'Buy/Sell' },
  { id: 'borrow-lend', label: 'Borrow/Lend' },
];

const PRICE_RANGES = [
  { id: 'under-500', label: 'Under ₹500' },
  { id: '500-1000', label: '₹500 - ₹1000' },
  { id: '1000-2000', label: '₹1000 - ₹2000' },
  { id: '2000-5000', label: '₹2000 - ₹5000' },
  { id: 'above-5000', label: 'Above ₹5000' },
];

export default function SearchScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
  
  // Fetch products from both sources
  const { products: miniStoreProducts, loading: loadingMiniStore } = useMiniStoreProducts();
  const { products: listings, loading: loadingListings } = useProductListings();

  const toggleCategory = (id: string) => {
    setSelectedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const toggleType = (id: string) => {
    setSelectedTypes(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const togglePriceRange = (id: string) => {
    setSelectedPriceRanges(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedTypes([]);
    setSelectedPriceRanges([]);
  };

  const activeFiltersCount = selectedCategories.length + selectedTypes.length + selectedPriceRanges.length;
  
  // Filter and combine products
  const filteredProducts = useMemo(() => {
    const results: any[] = [];
    
    // Process mini store products
    if (selectedTypes.length === 0 || selectedTypes.includes('mini-store')) {
      miniStoreProducts.forEach(product => {
        // Text search
        if (searchQuery && !product.title.toLowerCase().includes(searchQuery.toLowerCase())) {
          return;
        }
        
        // Category filter
        if (selectedCategories.length > 0 && !selectedCategories.includes(product.category || '')) {
          return;
        }
        
        // Price filter
        if (selectedPriceRanges.length > 0) {
          const price = product.discountedPrice || product.price;
          const matchesRange = selectedPriceRanges.some(range => {
            if (range === 'under-500') return price < 500;
            if (range === '500-1000') return price >= 500 && price < 1000;
            if (range === '1000-2000') return price >= 1000 && price < 2000;
            if (range === '2000-5000') return price >= 2000 && price < 5000;
            if (range === 'above-5000') return price >= 5000;
            return false;
          });
          if (!matchesRange) return;
        }
        
        results.push({
          ...product,
          type: 'mini-store',
          displayPrice: product.discountedPrice || product.price,
        });
      });
    }
    
    // Process product listings
    if (selectedTypes.length === 0 || selectedTypes.includes('buy-sell') || selectedTypes.includes('borrow-lend')) {
      listings.forEach(listing => {
        // Type filter
        if (selectedTypes.includes('buy-sell') && listing.listingType !== 'sell') return;
        if (selectedTypes.includes('borrow-lend') && listing.listingType !== 'lend') return;
        
        // Text search
        if (searchQuery && !listing.title.toLowerCase().includes(searchQuery.toLowerCase())) {
          return;
        }
        
        // Category filter
        if (selectedCategories.length > 0 && !selectedCategories.includes(listing.category || '')) {
          return;
        }
        
        // Price filter
        if (selectedPriceRanges.length > 0) {
          const price = listing.price || listing.rentalRate?.amount || 0;
          const matchesRange = selectedPriceRanges.some(range => {
            if (range === 'under-500') return price < 500;
            if (range === '500-1000') return price >= 500 && price < 1000;
            if (range === '1000-2000') return price >= 1000 && price < 2000;
            if (range === '2000-5000') return price >= 2000 && price < 5000;
            if (range === 'above-5000') return price >= 5000;
            return false;
          });
          if (!matchesRange) return;
        }
        
        results.push({
          ...listing,
          type: listing.listingType,
          displayPrice: listing.price || listing.rentalRate?.amount,
        });
      });
    }
    
    return results;
  }, [miniStoreProducts, listings, searchQuery, selectedCategories, selectedTypes, selectedPriceRanges]);
  
  const handleProductPress = (product: any) => {
    if (product.type === 'mini-store') {
      router.push(`/product/${product._id}`);
    } else {
      router.push(`/product/${product._id}`);
    }
  };
  
  const loading = loadingMiniStore || loadingListings;

  // Get search suggestions based on current query
  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return SEARCH_SUGGESTIONS.filter(suggestion =>
      suggestion.keywords.some(keyword => keyword.includes(query))
    ).slice(0, 3);
  }, [searchQuery]);

  const handleSuggestionPress = (suggestion: typeof SEARCH_SUGGESTIONS[0]) => {
    setSearchQuery(suggestion.title);
    // Auto-select the category for better results
    setSelectedCategories([suggestion.category]);
  };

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
              placeholder="Search for products or stores"
              placeholderTextColor={Colors.light.textSecondary}
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <IconSymbol size={18} name="info.circle.fill" color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Search Suggestions */}
        {suggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            {suggestions.map((suggestion, index) => (
              <TouchableOpacity
                key={index}
                style={styles.suggestionItem}
                onPress={() => handleSuggestionPress(suggestion)}
              >
                <Text style={styles.suggestionText}>{suggestion.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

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
          {selectedCategories.map(catId => {
            const cat = CATEGORIES.find(c => c.id === catId);
            return (
              <View key={catId} style={styles.activeFilterChip}>
                <Text style={styles.activeFilterText}>{cat?.label}</Text>
                <TouchableOpacity onPress={() => toggleCategory(catId)}>
                  <IconSymbol size={14} name="info.circle.fill" color="#7B61FF" />
                </TouchableOpacity>
              </View>
            );
          })}
          {selectedTypes.map(typeId => {
            const type = TYPES.find(t => t.id === typeId);
            return (
              <View key={typeId} style={styles.activeFilterChip}>
                <Text style={styles.activeFilterText}>{type?.label}</Text>
                <TouchableOpacity onPress={() => toggleType(typeId)}>
                  <IconSymbol size={14} name="info.circle.fill" color="#7B61FF" />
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
                  <IconSymbol size={14} name="info.circle.fill" color="#7B61FF" />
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
        {loading ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="large" color="#000000" />
            <Text style={styles.emptyText}>Loading products...</Text>
          </View>
        ) : searchQuery.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <IconSymbol name="magnifyingglass" size={60} color="#9CA3AF" />
            </View>
            <Text style={styles.emptyTitle}>Start searching</Text>
            <Text style={styles.emptyText}>Find products or stores on Thriftz</Text>
          </View>
        ) : filteredProducts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No results found</Text>
            <Text style={styles.emptyText}>Try different keywords or filters</Text>
          </View>
        ) : (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsCount}>
              {filteredProducts.length} {filteredProducts.length === 1 ? 'result' : 'results'} found
            </Text>
            <View style={styles.productsGrid}>
              {filteredProducts.map((product) => (
                <TouchableOpacity
                  key={product._id}
                  style={styles.productCard}
                  onPress={() => handleProductPress(product)}
                >
                  <View style={styles.productImageContainer}>
                    {product.images && product.images.length > 0 ? (
                      <Image
                        source={{ uri: imageUrlFor(product.images[0]).url() }}
                        style={styles.productImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={[styles.productImage, styles.productImagePlaceholder]}>
                        <IconSymbol name="photo" size={32} color="#9CA3AF" />
                      </View>
                    )}
                    {product.type === 'mini-store' && product.store?.isVerified && (
                      <View style={styles.verifiedBadge}>
                        <IconSymbol name="checkmark.circle.fill" size={16} color="#10B981" />
                      </View>
                    )}
                  </View>
                  <View style={styles.productInfo}>
                    <Text style={styles.productTitle} numberOfLines={2}>
                      {product.title}
                    </Text>
                    <View style={styles.productMeta}>
                      {product.type === 'mini-store' && product.store?.name && (
                        <Text style={styles.storeName} numberOfLines={1}>
                          {product.store.name}
                        </Text>
                      )}
                      {(product.type === 'sell' || product.type === 'lend') && product.seller?.fullName && (
                        <Text style={styles.sellerName} numberOfLines={1}>
                          {product.isAnonymous ? product.anonymousName : product.seller.fullName}
                        </Text>
                      )}
                    </View>
                    <View style={styles.productFooter}>
                      <Text style={styles.productPrice}>
                        ₹{product.displayPrice}
                        {product.type === 'lend' && product.rentalRate && 
                          `/${product.rentalRate.duration}`}
                      </Text>
                      <View style={styles.typeBadge}>
                        <Text style={styles.typeBadgeText}>
                          {product.type === 'mini-store' ? 'Store' : 
                           product.type === 'sell' ? 'Sell' : 'Lend'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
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

            {/* Type */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Type</Text>
              <View style={styles.filterList}>
                {TYPES.map(type => (
                  <TouchableOpacity
                    key={type.id}
                    style={[
                      styles.filterChip,
                      selectedTypes.includes(type.id) && styles.filterChipActive
                    ]}
                    onPress={() => toggleType(type.id)}
                  >
                    <Text style={[
                      styles.filterChipText,
                      selectedTypes.includes(type.id) && styles.filterChipTextActive
                    ]}>
                      {type.label}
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
