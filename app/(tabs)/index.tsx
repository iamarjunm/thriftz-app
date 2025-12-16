import { ScrollView, StyleSheet, View, Animated, TouchableOpacity } from 'react-native';
import { useState, useRef } from 'react';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

// Home Components
import { Navbar } from '@/components/home/Navbar';
import { PromoCarousel } from '@/components/home/PromoCarousel';
import { SectionHeader } from '@/components/home/SectionHeader';
import { HorizontalCards } from '@/components/home/HorizontalCards';
import { WishlistPreview } from '@/components/home/WishlistPreview';
import { ReferralBlock } from '@/components/home/ReferralBlock';

export default function HomeScreen() {
  const scrollY = useRef(new Animated.Value(0)).current;
  const [popularTab, setPopularTab] = useState<'buy_sell' | 'borrow_lend'>('buy_sell');
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Enhanced Premium Navbar with scroll animation */}
      <Navbar scrollY={scrollY} />

      <Animated.ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {/* Promo carousel */}
        <PromoCarousel />

        {/* Trending */}
        <SectionHeader title="🔥 Trending on Thriftz" subtitle="Most loved items on campus this week." />
        <HorizontalCards kind="trending" />

        {/* Featured Stores removed as requested */}

        {/* Popular Listings with Tabs */}
        <SectionHeader title="⭐ Popular Listings" />
        <View style={[styles.tabs, { backgroundColor: colors.card }]}>
          <TouchableOpacity
            style={[styles.tab, popularTab === 'buy_sell' && { backgroundColor: colors.tint }]}
            onPress={() => setPopularTab('buy_sell')}
            activeOpacity={0.7}
          >
            <ThemedText style={[
              styles.tabText, 
              { color: popularTab === 'buy_sell' ? '#FFFFFF' : colors.textSecondary }
            ]}>
              Buy & Sell
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, popularTab === 'borrow_lend' && { backgroundColor: colors.tint }]}
            onPress={() => setPopularTab('borrow_lend')}
            activeOpacity={0.7}
          >
            <ThemedText style={[
              styles.tabText,
              { color: popularTab === 'borrow_lend' ? '#FFFFFF' : colors.textSecondary }
            ]}>
              Borrow/Lend
            </ThemedText>
          </TouchableOpacity>
        </View>
        {popularTab === 'buy_sell' ? (
          <HorizontalCards kind="buy_sell" />
        ) : (
          <HorizontalCards kind="borrow" />
        )}

        {/* Wishlist */}
        <SectionHeader title="💜 Saved for Later">
          <ThemedText type="link">View All →</ThemedText>
        </SectionHeader>
        <WishlistPreview />

        {/* Referral */}
        <ReferralBlock />
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navbar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 12,
  },
  navTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontSize: 24,
    fontWeight: '800',
  },
  navIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchContainer: {
    marginTop: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 16,
    borderWidth: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  filterBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingTop: 50, // Height of the full header
    paddingBottom: 90,
    paddingHorizontal: 16,
    gap: 20,
  },
  subtle: {
    // color applied dynamically
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  bannerContainer: {
    gap: 8,
  },
  banner: {
    width: 320,
    height: 140,
    marginRight: 12,
    borderRadius: 20,
    padding: 16,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bannerGradient: {
    position: 'absolute',
    left: -40,
    top: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    opacity: 0.25,
  },
  bannerGradientRight: {
    position: 'absolute',
    right: -40,
    bottom: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    opacity: 0.25,
  },
  indicators: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
    paddingLeft: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 16,
  },
  hList: {
    gap: 12,
    paddingVertical: 8,
  },
  card: {
    width: 200,
    borderRadius: 20,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
    overflow: 'hidden',
  },
  cardImage: {
    height: 120,
  },
  cardBody: {
    padding: 12,
    gap: 4,
  },
  cardBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  cardBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridItem: {
    width: '30%',
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
  },
  gridLabel: {
    marginTop: 6,
  },
  wishlistGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  wishlistItem: {
    width: '48%',
    height: 110,
    borderRadius: 12,
  },
  referral: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
  },
  inviteBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  inviteBtnText: {
    fontWeight: '700',
  },
  tabs: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
    gap: 4,
    alignSelf: 'flex-start',
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  activeTab: {
    // Applied dynamically
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
});
