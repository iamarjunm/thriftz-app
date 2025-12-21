import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/contexts/ThemeContext';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ImageBackground, ScrollView, StyleSheet, useColorScheme, useWindowDimensions, View } from 'react-native';

type Banner = {
  id: string;
  title: string;
  subtitle: string;
  imageUri: string;
};

const BANNERS: Banner[] = [
  {
    id: 'first',
    title: '20% off on your',
    subtitle: 'first purchase',
    imageUri:
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'second',
    title: 'Curated campus',
    subtitle: 'essentials for you',
    imageUri:
      'https://images.unsplash.com/photo-1520975693411-bd0f395a258f?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'third',
    title: 'Limited-time',
    subtitle: 'royal deals',
    imageUri:
      'https://images.unsplash.com/photo-1504114133367-631ecd3db3ca?auto=format&fit=crop&w=1600&q=80',
  },
];

export function PromoCarousel() {
  const [bannerIndex, setBannerIndex] = useState(0);
  const bannerRef = useRef<ScrollView>(null);
  const { colors } = useTheme();
  const colorScheme = useColorScheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();

  const layout = useMemo(() => {
    const horizontalPadding = 16;
    const gap = 12;
    const bannerWidth = Math.min(width - horizontalPadding * 2, 360);
    const bannerHeight = 200;

    return {
      horizontalPadding,
      gap,
      bannerWidth,
      bannerHeight,
    };
  }, [width]);

  useEffect(() => {
    // Fade in animation
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [bannerIndex]);

  useEffect(() => {
    const interval = setInterval(() => {
      const next = (bannerIndex + 1) % BANNERS.length;
      setBannerIndex(next);
      bannerRef.current?.scrollTo({ x: next * (layout.bannerWidth + layout.gap), animated: true });
    }, 5000);
    return () => clearInterval(interval);
  }, [bannerIndex, layout.bannerWidth, layout.gap]);

  const handleScroll = (e: any) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / (layout.bannerWidth + layout.gap));
    if (idx !== bannerIndex) {
      setBannerIndex(idx);
    }
  };

   return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView
        ref={bannerRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.scrollContent, { paddingHorizontal: layout.horizontalPadding }]}
      >
        {BANNERS.map((banner) => (
          <View 
            key={banner.id} 
            style={[
              styles.banner, 
              { 
                width: layout.bannerWidth,
                height: layout.bannerHeight,
                backgroundColor: colorScheme === 'dark' ? colors.card : '#FFFFFF',
                shadowColor: colorScheme === 'dark' ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.1)',
              }
            ]}
          >
            <ImageBackground source={{ uri: banner.imageUri }} style={styles.image} imageStyle={styles.imageRadius}>
              <View style={styles.bannerContent}>
                <View style={styles.textScrim}>
                  <ThemedText style={styles.title}>{banner.title}</ThemedText>
                  <ThemedText style={styles.subtitle}>{banner.subtitle}</ThemedText>
                </View>
              </View>
            </ImageBackground>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.indicators, { paddingHorizontal: layout.horizontalPadding }]}
      >
        {BANNERS.map((_, i) => (
          <View 
            key={i} 
            style={[
              styles.dot, 
              i === bannerIndex 
                ? [styles.dotActive, { backgroundColor: colors.tint }]
                : { backgroundColor: colorScheme === 'dark' ? 'rgba(255,255,255,0.25)' : 'rgba(17,24,39,0.14)' }
            ]} 
          />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    marginBottom: 12,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  banner: {
    marginRight: 12,
    borderRadius: 18,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  image: {
    flex: 1,
  },
  imageRadius: {
    borderRadius: 18,
  },
  bannerContent: {
    position: 'absolute',
    left: 18,
    bottom: 18,
  },
  textScrim: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(17, 24, 39, 0.06)',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    lineHeight: 26,
    fontFamily: 'Inter-Bold',
    color: '#111827',
  },
  subtitle: {
    marginTop: 2,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    lineHeight: 26,
    fontFamily: 'Inter-Bold',
    color: '#111827',
  },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 6,
    marginTop: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 18,
    height: 6,
    borderRadius: 3,
  },
});



