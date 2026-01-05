import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useMiniStoreProducts } from '@/hooks/useMiniStoreProducts';
import { useProductListings } from '@/hooks/useProductListings';
import { useRouter } from 'expo-router';

// Home Components
import { MiniStoreCarousel } from '@/components/home/MiniStoreCarousel';
import { PromoCarousel } from '@/components/home/PromoCarousel';
import { HomeHeader } from '@/components/shared/HomeHeader';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [searchText, setSearchText] = useState('');
  const [featuredSpotlightIndex, setFeaturedSpotlightIndex] = useState(0);
  const featuredSpotlightOpacity = useRef(new Animated.Value(1)).current;

  const { products: miniProducts } = useMiniStoreProducts();
  const { products: listings } = useProductListings();

  // Shuffle mini store products for featured carousel
  const shuffledMiniStores = useMemo(() => {
    const shuffled = [...miniProducts].sort(() => Math.random() - 0.5);
    return shuffled;
  }, [miniProducts]);

  // Combine both types of products for display
  const allProducts = useMemo(() => {
    const listingItems = listings.map(listing => ({
      _id: listing._id,
      _type: 'productListing' as const,
      title: listing.title,
      description: listing.description,
      price: listing.price || listing.rentalRate?.amount || 0,
      discountedPrice: undefined,
      images: listing.images,
      category: listing.category,
      stock: 1,
      isActive: listing.isAvailable ?? true,
      store: undefined,
    }));
    return [...listingItems, ...miniProducts];
  }, [listings, miniProducts]);

  const featuredProducts = useMemo(() => allProducts.slice(0, 4), [allProducts]);
  const trendingProducts = useMemo(() => allProducts.slice(4, 12), [allProducts]);
  const featuredSpotlightProducts = useMemo(() => allProducts.slice(0, 8), [allProducts]);

  const featuredGridProducts = useMemo(() => {
    const spotlight =
      featuredSpotlightProducts.length > 0
        ? featuredSpotlightProducts[featuredSpotlightIndex % featuredSpotlightProducts.length]
        : null;

    if (!spotlight) return featuredProducts;

    const rest = featuredProducts.filter((p) => p._id !== spotlight._id).slice(0, 3);
    return [spotlight, ...rest];
  }, [featuredProducts, featuredSpotlightIndex, featuredSpotlightProducts]);

  useEffect(() => {
    if (featuredSpotlightProducts.length <= 1) return;

    const intervalId = setInterval(() => {
      Animated.sequence([
        Animated.timing(featuredSpotlightOpacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(featuredSpotlightOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();

      setFeaturedSpotlightIndex((i) => (i + 1) % featuredSpotlightProducts.length);
    }, 3200);

    return () => clearInterval(intervalId);
  }, [featuredSpotlightOpacity, featuredSpotlightProducts.length]);

  const featuredLayout = useMemo(() => {
    const padding = 16;
    const gap = 12;
    const cardWidth = (width - padding * 2 - gap) / 2;
    return { padding, gap, cardWidth };
  }, [width]);

  const categories = useMemo(
    () => [
      { icon: 'book.fill', label: 'Textbooks', value: 'textbooks', bg: '#EFE9FF' },
      { icon: 'tshirt.fill', label: 'Clothing', value: 'clothing', bg: '#EAF2FF' },
      { icon: 'laptopcomputer', label: 'Gadgets', value: 'electronics', bg: '#EAFBF5' },
      { icon: 'bicycle', label: 'Vehicles', value: 'vehicles', bg: '#FFF4E6' },
      { icon: 'sparkles', label: 'Misc', value: 'other', bg: '#F2F2F7' },
    ],
    []
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <HomeHeader onSearchPress={() => router.push({ pathname: '/search', params: searchText ? { q: searchText } : {} })} />

        {/* Promo carousel */}
        <PromoCarousel />

        <View style={styles.ctaRow}>
          <Pressable
            style={[styles.ctaButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push({ pathname: '/create-listing' } as any)}
          >
            <View style={[styles.ctaIcon, { backgroundColor: `${colors.tint}18` }]}
              >
              <IconSymbol name="tag.fill" size={18} color={colors.tint} />
            </View>
            <ThemedText style={[styles.ctaText, { color: colors.text }]}>Create new listing</ThemedText>
          </Pressable>

          <Pressable
            style={[styles.ctaButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push({ pathname: '/start-mini-store' } as any)}
          >
            <View style={[styles.ctaIcon, { backgroundColor: `${colors.highlight}18` }]}
              >
              <IconSymbol name="storefront.fill" size={18} color={colors.highlight} />
            </View>
            <ThemedText style={[styles.ctaText, { color: colors.text }]}>Start your own mini store</ThemedText>
          </Pressable>
        </View>

        <View style={styles.sectionRow}>
          <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>Categories</ThemedText>
          <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/search')}>
            <IconSymbol name="chevron.right" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {categories.map((c) => (
            <Pressable
              key={c.label}
              style={styles.categoryItem}
              onPress={() => router.push({ pathname: '/buy-lend', params: { category: c.value } } as any)}
            >
              <View style={[styles.categoryIcon, { backgroundColor: c.bg }]}
                  >
                    <IconSymbol name={c.icon as any} size={22} color={colors.tint} />
              </View>
              <ThemedText style={styles.categoryLabel}>{c.label}</ThemedText>
            </Pressable>
          ))}
        </ScrollView>

        <MiniStoreCarousel
          title="Featured products"
          data={featuredProducts}
          onSeeAll={() => router.push('/mini-stores')}
        />

        <MiniStoreCarousel
          title="Featured Mini Stores"
          data={shuffledMiniStores.slice(0, 8)}
          onSeeAll={() => router.push('/mini-stores')}
        />

        <MiniStoreCarousel
          title="Trending products"
          data={trendingProducts}
          onSeeAll={() => router.push('/mini-stores')}
        />

        {/* About Us Button */}
        <View style={styles.aboutSection}>
          <TouchableOpacity
            style={[styles.aboutButton, { backgroundColor: colors.tint }]}
            onPress={() => router.push('/about-thriftz')}
          >
            <IconSymbol name="info.circle.fill" size={20} color="#FFFFFF" />
            <ThemedText style={styles.aboutButtonText}>About Us</ThemedText>
          </TouchableOpacity>
        </View>

        <View style={{ height: 12 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7F9',
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginTop: 14,
    marginBottom: 2,
  },
  ctaButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ctaIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  aboutSection: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  aboutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  aboutButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  navbar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 16,
    backgroundColor: 'rgba(18, 18, 18, 0.9)', // Slightly lighter black
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  navTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7C3AED', // Royal purple background
  },
  brand: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  navIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    backgroundColor: '#1A1A1A', // Slightly lighter black
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: '#0A0A0A',
    backgroundColor: '#7C3AED', // Royal purple
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchContainer: {
    marginTop: 8,
  },
  legacySearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.3)', // Royal purple border
    backgroundColor: '#1A1A1A', // Slightly lighter black
  },
  legacySearchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  legacyFilterBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A1A1A', // Slightly lighter black
  },
  content: {
    paddingTop: 18,
    paddingBottom: 110,
    gap: 18,
  },
  topHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5E7EB',
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(17, 24, 39, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    marginLeft: 12,
    flex: 1,
  },
  greetingTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  greetingSubtitle: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(17, 24, 39, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBarWrap: {
    paddingHorizontal: 16,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(17, 24, 39, 0.06)',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  filterBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  chatBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(17, 24, 39, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionRow: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  categoriesRow: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 2,
    gap: 14,
  },
  categoryItem: {
    width: 76,
    alignItems: 'center',
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryLabel: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: '600',
  },
  featuredGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  featuredCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(17, 24, 39, 0.06)',
  },
  featuredImageWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    marginBottom: 10,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F3F4F6',
  },
  featuredHeart: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  featuredPrice: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  featuredName: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '700',
  },
  trendingRow: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
    gap: 12,
  },
  trendingCard: {
    width: 150,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(17, 24, 39, 0.06)',
  },
  trendingImageWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    marginBottom: 10,
  },
  trendingImage: {
    width: '100%',
    height: '100%',
  },
  trendingImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F3F4F6',
  },
  trendingPrice: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  trendingName: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '700',
  },
  subtle: {
    // color applied dynamically
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  bannerContainer: {
    gap: 12,
  },
  banner: {
    width: 340,
    height: 160,
    marginRight: 16,
    borderRadius: 24,
    padding: 20,
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#121212', // Dark card background
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  bannerGradient: {
    position: 'absolute',
    left: -50,
    top: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.3,
    backgroundColor: '#7C3AED', // Royal purple
  },
  bannerGradientRight: {
    position: 'absolute',
    right: -50,
    bottom: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.3,
    backgroundColor: '#9333EA', // Lighter purple
  },
  indicators: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    paddingLeft: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  dotActive: {
    width: 20,
    backgroundColor: '#7C3AED', // Royal purple
  },
  hList: {
    gap: 16,
    paddingVertical: 12,
  },
  card: {
    width: 220,
    borderRadius: 24,
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
    overflow: 'hidden',
    backgroundColor: '#121212', // Dark card background
  },
  cardImage: {
    height: 140,
  },
  cardBody: {
    padding: 16,
    gap: 6,
  },
  cardBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: '#7C3AED', // Royal purple
  },
  cardBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  gridItem: {
    width: '30%',
    minWidth: 110,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 18,
    backgroundColor: '#121212', // Dark card background
  },
  gridLabel: {
    marginTop: 8,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  wishlistGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  wishlistItem: {
    width: '48%',
    height: 120,
    borderRadius: 16,
    backgroundColor: '#121212', // Dark card background
  },
  referral: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 20,
    backgroundColor: '#121212', // Dark card background
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.2)',
  },
  inviteBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#7C3AED', // Royal purple
    backgroundColor: 'transparent',
  },
  inviteBtnText: {
    fontWeight: '700',
    color: '#7C3AED', // Royal purple
  },
  tabs: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#1A1A1A', // Slightly lighter black
  },
  tab: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  activeTab: {
    // Applied dynamically
    backgroundColor: '#7C3AED', // Royal purple
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#A0A0A0', // Light gray
  },
  activeTabText: {
    color: '#FFFFFF',
  },
});
