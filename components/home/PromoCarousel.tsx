import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';

type Banner = { id: string; title: string; subtitle: string; cta: string; gradient: [string, string] };

const BANNERS: Banner[] = [
  { 
    id: 'boost', 
    title: 'Boost Your Listings', 
    subtitle: 'Get 3x more views today', 
    cta: 'Boost Now',
    gradient: ['#7B61FF', '#9C8BFF'] 
  },
  { 
    id: 'sale', 
    title: 'Campus Fest Sale', 
    subtitle: '30% off at mini stores', 
    cta: 'Shop Deals',
    gradient: ['#F472B6', '#FBBF24'] 
  },
  { 
    id: 'stores', 
    title: 'Featured Stores', 
    subtitle: 'Discover new campus sellers', 
    cta: 'Explore',
    gradient: ['#FF7F50', '#FFD86E'] 
  },
];

export function PromoCarousel() {
  const [bannerIndex, setBannerIndex] = useState(0);
  const bannerRef = useRef<ScrollView>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const next = (bannerIndex + 1) % BANNERS.length;
      setBannerIndex(next);
      bannerRef.current?.scrollTo({ x: next * 320, animated: true });
    }, 3500);
    return () => clearInterval(interval);
  }, [bannerIndex]);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={bannerRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / 320);
          setBannerIndex(idx);
        }}
        scrollEventThrottle={16}
      >
        {BANNERS.map((b) => (
          <View key={b.id} style={[styles.banner, { backgroundColor: Colors.light.card }]}>
            <View style={[styles.bannerGradient, { backgroundColor: b.gradient[0] }]} />
            <View style={[styles.bannerGradientRight, { backgroundColor: b.gradient[1] }]} />
            <ThemedText type="subtitle">{b.title}</ThemedText>
            <ThemedText style={styles.subtle}>{b.subtitle}</ThemedText>
          </View>
        ))}
      </ScrollView>
      <View style={styles.indicators}>
        {BANNERS.map((_, i) => (
          <View key={i} style={[styles.dot, i === bannerIndex ? styles.dotActive : undefined]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    marginTop: 140, // Large spacing from navbar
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
    backgroundColor: Colors.light.border,
  },
  dotActive: {
    backgroundColor: Colors.light.tint,
    width: 16,
  },
  subtle: {
    color: Colors.light.textSecondary,
  },
});




