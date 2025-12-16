import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TextInput,
  FlatList,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { StoreCard } from '@/components/mini-stores/StoreCard';
import { useTheme } from '@/contexts/ThemeContext';
import { useMiniStores } from '@/hooks/useMiniStores';
import { getImageUrl } from '@/lib/sanity';

// Category mapping
const CATEGORY_MAP: Record<string, string> = {
  'clothing-fashion': 'Fashion & Apparel',
  'electronics': 'Electronics',
  'books': 'Books & Stationery',
  'accessories': 'Accessories',
  'home-garden': 'Home & Garden',
  'sports-outdoors': 'Sports Equipment',
  'beauty-health': 'Beauty & Health',
  'flowers': 'Flowers',
  'other': 'Other'
};

export default function AllStoresScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { stores, loading, error } = useMiniStores();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Get unique categories from stores
  const categories = useMemo(() => {
    const uniqueCategories = new Set(stores.map(store => CATEGORY_MAP[store.categories] || store.categories));
    return ['All', ...Array.from(uniqueCategories)];
  }, [stores]);

  // Filter stores based on search and category
  const filteredStores = useMemo(() => {
    return stores.filter(store => {
      const matchesSearch = searchQuery.length === 0 || 
        store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (CATEGORY_MAP[store.categories] || store.categories).toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || 
        (CATEGORY_MAP[store.categories] || store.categories) === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [stores, searchQuery, selectedCategory]);

  const renderStoreCard = ({ item }: { item: typeof stores[0] }) => (
    <View style={styles.cardWrapper}>
      <StoreCard
        id={item._id}
        name={item.name}
        category={CATEGORY_MAP[item.categories] || item.categories}
        productsCount={item.productCount || 0}
        rating={item.rating || 0}
        logo={(item.logo ? getImageUrl(item.logo, 100, 100) : 'https://via.placeholder.com/100') || ''}
        banner={(item.coverImage ? getImageUrl(item.coverImage, 400, 150) : 'https://via.placeholder.com/400x150') || ''}
        slug={item.slug?.current}
      />
    </View>
  );

  // Calculate card width based on screen width - 2 columns for mobile, more for tablets
  const getNumColumns = () => {
    const screenWidth = Dimensions.get('window').width;
    if (screenWidth > 768) return 4; // Large tablets/desktop
    if (screenWidth > 600) return 3; // Tablets
    return 2; // Mobile: 2 columns
  };

  const numColumns = getNumColumns();

  // Show loading state
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading stores...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Show error state
  if (error) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.errorContainer}>
          <IconSymbol name="exclamationmark.bubble.fill" size={64} color="#ff4444" />
          <Text style={[styles.errorTitle, { color: colors.text }]}>Failed to load stores</Text>
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      {/* Header with Gradient */}
      <LinearGradient
        colors={isDark ? [colors.tint, `${colors.tint}CC`] as const : ['#7B61FF', '#9C8BFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <IconSymbol name="chevron.left" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>All Mini Stores</Text>
            <Text style={styles.headerSubtitle}>{filteredStores.length} stores available</Text>
          </View>
          <View style={styles.placeholder} />
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={[styles.searchBar, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#fff' }]}>
            <IconSymbol name="magnifyingglass" size={20} color={isDark ? colors.textSecondary : '#666'} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search stores..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={colors.textSecondary}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={[styles.clearButton, { color: colors.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </LinearGradient>

      {/* Category Filter */}
      <View style={[styles.categorySection, { backgroundColor: colors.card, borderBottomColor: isDark ? colors.neutral : '#f0f0f0' }]}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {categories.map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setSelectedCategory(item)}
              style={[
                styles.categoryChip,
                { backgroundColor: isDark ? colors.neutral : '#f5f5f5' },
                selectedCategory === item && { backgroundColor: colors.tint }
              ]}
            >
              <Text style={[
                styles.categoryText,
                { color: isDark ? colors.textSecondary : '#666' },
                selectedCategory === item && styles.categoryTextActive
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Stores Grid */}
      <FlatList
        data={filteredStores}
        renderItem={renderStoreCard}
        keyExtractor={(item) => item._id}
        numColumns={numColumns}
        key={numColumns} // Force re-render when columns change
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.gridContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <IconSymbol name="storefront.fill" size={64} color={isDark ? colors.neutral : '#ccc'} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No stores found</Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Try adjusting your search or filters</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  errorText: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  headerGradient: {
    paddingTop: 12,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  placeholder: {
    width: 40,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  clearButton: {
    fontSize: 20,
    fontWeight: '300',
  },
  categorySection: {
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#fff',
  },
  gridContent: {
    paddingHorizontal: 8, // Reduced from 12
    paddingTop: 12, // Reduced from 16
    paddingBottom: 24,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 8, // Reduced from 12
    gap: 8, // Add gap between columns
  },
  cardWrapper: {
    flex: 1,
    marginHorizontal: 4, // Add horizontal margin
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
});
