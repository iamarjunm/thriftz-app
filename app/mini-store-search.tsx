import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useMiniStoreProducts } from '@/hooks/useMiniStoreProducts';
import { getImageUrl } from '@/lib/sanity';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CATEGORIES = [
  { id: 'all', label: 'All', icon: 'list.bullet' },
  { id: 'textbooks', label: 'Textbooks', icon: 'book.fill' },
  { id: 'electronics', label: 'Electronics', icon: 'laptopcomputer' },
  { id: 'furniture', label: 'Furniture', icon: 'house.fill' },
  { id: 'clothing', label: 'Clothing', icon: 'tshirt.fill' },
  { id: 'accessories', label: 'Accessories', icon: 'bag.fill' },
  { id: 'gaming', label: 'Gaming', icon: 'sportscourt.fill' },
  { id: 'vehicles', label: 'Vehicles', icon: 'bicycle' },
  { id: 'other', label: 'Other', icon: 'sparkles' },
];

const SORT_OPTIONS = [
  { id: 'recent', label: 'Recent', icon: 'clock' },
  { id: 'price-low', label: 'Price: Low to High', icon: 'chevron.up' },
  { id: 'price-high', label: 'Price: High to Low', icon: 'chevron.down' },
];

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices' },
  { id: 'under-500', label: 'Under ₹500' },
  { id: '500-1000', label: '₹500 - ₹1000' },
  { id: '1000-2000', label: '₹1000 - ₹2000' },
  { id: '2000-5000', label: '₹2000 - ₹5000' },
  { id: 'above-5000', label: 'Above ₹5000' },
];

export default function MiniStoreSearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; category?: string; sort?: string; price?: string }>();
  const { colors } = useTheme();
  
  const [searchQuery, setSearchQuery] = useState(params.q || '');
  const [selectedCategory, setSelectedCategory] = useState(params.category || 'all');
  const [sortBy, setSortBy] = useState(params.sort || 'recent');
  const [selectedPriceRange, setSelectedPriceRange] = useState(params.price || 'all');

  // Fetch only mini store products
  const { products, loading } = useMiniStoreProducts();

  // Filter mini store products
  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(product =>
        product.title.toLowerCase().includes(query) ||
        (product.description && product.description.toLowerCase().includes(query))
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    // Filter by price range
    if (selectedPriceRange !== 'all') {
      filtered = filtered.filter(product => {
        const price = product.discountedPrice || product.price;
        switch (selectedPriceRange) {
          case 'under-500':
            return price < 500;
          case '500-1000':
            return price >= 500 && price < 1000;
          case '1000-2000':
            return price >= 1000 && price < 2000;
          case '2000-5000':
            return price >= 2000 && price < 5000;
          case 'above-5000':
            return price >= 5000;
          default:
            return true;
        }
      });
    }

    // Sort products
    filtered.sort((a, b) => {
      if (sortBy === 'price-low') {
        const priceA = a.discountedPrice || a.price || 0;
        const priceB = b.discountedPrice || b.price || 0;
        return priceA - priceB;
      }
      if (sortBy === 'price-high') {
        const priceA = a.discountedPrice || a.price || 0;
        const priceB = b.discountedPrice || b.price || 0;
        return priceB - priceA;
      }
      // Default: recent (use original order)
      return 0;
    });

    return filtered;
  }, [products, searchQuery, selectedCategory, sortBy, selectedPriceRange]);

  const handleProductPress = (product: any) => {
    router.push(`/product/mini/${product._id}`);
  };

  const renderProduct = ({ item }: { item: any }) => {
    const imageUrl = item.images && item.images.length > 0 ? getImageUrl(item.images[0], 200, 200) : null;
    const price = item.discountedPrice || item.price;
    const originalPrice = item.discountedPrice ? item.price : undefined;

    return (
      <TouchableOpacity
        style={styles.resultItem}
        onPress={() => handleProductPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.resultImage}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.resultImageContent} resizeMode="cover" />
          ) : (
            <View style={[styles.resultImagePlaceholder, { backgroundColor: colors.neutral }]}>
              <IconSymbol name="bag.fill" size={24} color={colors.border} />
            </View>
          )}
        </View>
        <View style={styles.resultInfo}>
          <Text style={[styles.resultTitle, { color: colors.text }]} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={styles.resultMeta}>
            <Text style={[styles.resultPrice, { color: colors.tint }]}>
              {originalPrice ? (
                <>
                  <Text style={[styles.originalPrice, { color: colors.textSecondary }]}>
                    ₹{originalPrice.toLocaleString('en-IN')}
                  </Text>
                  <Text> ₹{price.toLocaleString('en-IN')}</Text>
                </>
              ) : (
                `₹${price.toLocaleString('en-IN')}`
              )}
            </Text>
            {item.store && (
              <Text style={[styles.storeName, { color: colors.textSecondary }]}>
                {item.store.name}
              </Text>
            )}
          </View>
          {item.category && (
            <Text style={[styles.resultCategory, { color: colors.textSecondary }]}>
              {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header with back button and title */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Mini Store Search</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchSection}>
        <View style={[styles.searchInputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <IconSymbol name="magnifyingglass" size={18} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search mini stores and products..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus={true}
          />
        </View>
      </View>

      {/* Filters */}
      <View style={[styles.filtersSection, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {CATEGORIES.map(category => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.filterChip,
                selectedCategory === category.id && styles.filterChipActive,
                { backgroundColor: selectedCategory === category.id ? colors.tint : colors.card }
              ]}
              onPress={() => setSelectedCategory(category.id)}
            >
              <IconSymbol 
                name={category.icon as any} 
                size={16} 
                color={selectedCategory === category.id ? '#FFFFFF' : colors.text} 
              />
              <Text style={[
                styles.filterChipText,
                { color: selectedCategory === category.id ? '#FFFFFF' : colors.text }
              ]}>
                {category.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Results */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading mini stores...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProduct}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.resultsContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <IconSymbol name="magnifyingglass" size={64} color={colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No products found</Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Try adjusting your search or filters
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filtersSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  filterScroll: {
    marginBottom: 12,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipActive: {
    borderWidth: 0,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  resultsContainer: {
    padding: 16,
    gap: 12,
  },
  resultItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  resultImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
  },
  resultImageContent: {
    width: '100%',
    height: '100%',
  },
  resultImagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultInfo: {
    flex: 1,
    gap: 4,
  },
  resultMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
  resultPrice: {
    fontSize: 14,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 12,
    fontWeight: '500',
  },
  resultCategory: {
    fontSize: 12,
    fontWeight: '500',
  },
  storeName: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 120,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 12,
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
});
