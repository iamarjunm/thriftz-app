import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, Pressable, ScrollView, StyleSheet, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useMiniStoreProducts } from '@/hooks/useMiniStoreProducts';
import { getImageUrl } from '@/lib/sanity';
import { useRouter } from 'expo-router';

// Home Components
import { PromoCarousel } from '@/components/home/PromoCarousel';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [searchText, setSearchText] = useState('');
  const [featuredSpotlightIndex, setFeaturedSpotlightIndex] = useState(0);
  const featuredSpotlightOpacity = useRef(new Animated.Value(1)).current;

  const { products: miniProducts } = useMiniStoreProducts();

  const featuredProducts = useMemo(() => miniProducts.slice(0, 4), [miniProducts]);
  const trendingProducts = useMemo(() => miniProducts.slice(4, 12), [miniProducts]);
  const featuredSpotlightProducts = useMemo(() => miniProducts.slice(0, 8), [miniProducts]);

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
      { icon: 'book.fill', label: 'Textbooks', bg: '#EFE9FF' },
      { icon: 'tshirt.fill', label: 'Clothing', bg: '#EAF2FF' },
      { icon: 'laptopcomputer', label: 'Gadgets', bg: '#EAFBF5' },
      { icon: 'bicycle', label: 'Vehicles', bg: '#FFF4E6' },
      { icon: 'sparkles', label: 'Misc', bg: '#F2F2F7' },
    ],
    []
  );

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topHeader}>
          <Pressable style={styles.profileChip} onPress={() => router.push('/profile')}>
            {user?.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <IconSymbol name="person.fill" size={18} color="#111827" />
              </View>
            )}
            <View style={styles.profileText}>
              <ThemedText style={styles.greetingTitle} numberOfLines={1}>
                Hi, {user?.displayName || 'there'}
              </ThemedText>
              <ThemedText style={styles.greetingSubtitle} numberOfLines={1}>
                Let's go shopping
              </ThemedText>
            </View>
          </Pressable>

          <View style={styles.headerActions}>
            <TouchableOpacity activeOpacity={0.7} style={styles.headerIconBtn} onPress={() => router.push('/search')}>
              <IconSymbol name="magnifyingglass" size={20} color="#111827" />
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.7} style={styles.headerIconBtn} onPress={() => router.push('/notifications')}>
              <IconSymbol name="bell.fill" size={20} color="#111827" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchBarWrap}>
          <View style={styles.searchBar}>
            <IconSymbol name="magnifyingglass" size={18} color="#9CA3AF" />
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Search keywords.."
              placeholderTextColor="#9CA3AF"
              style={styles.searchInput}
              returnKeyType="search"
              onSubmitEditing={() => router.push({ pathname: '/search', params: searchText ? { q: searchText } : {} })}
            />
            <TouchableOpacity activeOpacity={0.7} style={styles.filterBtn} onPress={() => router.push('/search')}>
              <IconSymbol name="line.3.horizontal.decrease" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.chatBtn}
            onPress={() => router.push('/messages')}
          >
            <IconSymbol name="message.fill" size={20} color="#111827" />
          </TouchableOpacity>
        </View>

        {/* Promo carousel */}
        <PromoCarousel />

        <View style={styles.sectionRow}>
          <ThemedText style={styles.sectionTitle}>Categories</ThemedText>
          <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/search')}>
            <IconSymbol name="chevron.right" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {categories.map((c) => (
            <Pressable key={c.label} style={styles.categoryItem} onPress={() => router.push('/search')}>
              <View style={[styles.categoryIcon, { backgroundColor: c.bg }]}
              >
                <IconSymbol name={c.icon as any} size={22} color={colors.tint} />
              </View>
              <ThemedText style={styles.categoryLabel}>{c.label}</ThemedText>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.sectionRow}>
          <ThemedText style={styles.sectionTitle}>Featured products</ThemedText>
          <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/mini-stores')}>
            <IconSymbol name="chevron.right" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <View style={[styles.featuredGrid, { paddingHorizontal: featuredLayout.padding, gap: featuredLayout.gap }]}>
          {featuredGridProducts.map((product, index) => {
            const imageUrl = product.images && product.images.length > 0 ? getImageUrl(product.images[0], 600, 600) : null;
            const price = product.discountedPrice || product.price;
            const body = (
              <>
                <View style={styles.featuredImageWrap}>
                  {imageUrl ? (
                    <Image source={{ uri: imageUrl }} style={styles.featuredImage} resizeMode="cover" />
                  ) : (
                    <View style={styles.featuredImagePlaceholder} />
                  )}
                  <View style={styles.featuredHeart}>
                    <IconSymbol name="heart.fill" size={16} color="#111827" />
                  </View>
                </View>
                <ThemedText style={[styles.featuredPrice, { color: colors.tint }]}>₹{price}</ThemedText>
                <ThemedText style={styles.featuredName} numberOfLines={1}>
                  {product.title}
                </ThemedText>
              </>
            );

            return (
              <Pressable
                key={index === 0 ? 'featured-spotlight' : product._id}
                style={[styles.featuredCard, { width: featuredLayout.cardWidth }]}
                onPress={() => router.push({ pathname: '/product/mini/[id]', params: { id: product._id } })}
              >
                {index === 0 ? (
                  <Animated.View style={{ opacity: featuredSpotlightOpacity }}>{body}</Animated.View>
                ) : (
                  body
                )}
              </Pressable>
            );
          })}
        </View>

        {trendingProducts.length > 0 && (
          <>
            <View style={styles.sectionRow}>
              <ThemedText style={styles.sectionTitle}>Trending products</ThemedText>
              <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/mini-stores')}>
                <IconSymbol name="chevron.right" size={18} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trendingRow}
            >
              {trendingProducts.map((product) => {
                const imageUrl = product.images && product.images.length > 0 ? getImageUrl(product.images[0], 600, 600) : null;
                const price = product.discountedPrice || product.price;
                return (
                  <Pressable
                    key={product._id}
                    style={styles.trendingCard}
                    onPress={() => router.push({ pathname: '/product/mini/[id]', params: { id: product._id } })}
                  >
                    <View style={styles.trendingImageWrap}>
                      {imageUrl ? (
                        <Image source={{ uri: imageUrl }} style={styles.trendingImage} resizeMode="cover" />
                      ) : (
                        <View style={styles.trendingImagePlaceholder} />
                      )}
                    </View>
                    <ThemedText style={[styles.trendingPrice, { color: colors.tint }]}>₹{price}</ThemedText>
                    <ThemedText style={styles.trendingName} numberOfLines={1}>
                      {product.title}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </>
        )}

        <View style={{ height: 12 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7F9',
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
    color: '#111827',
    letterSpacing: -0.2,
  },
  greetingSubtitle: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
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
    color: '#111827',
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
    color: '#111827',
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
    color: '#6B7280',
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
    color: '#111827',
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
    color: '#111827',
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
