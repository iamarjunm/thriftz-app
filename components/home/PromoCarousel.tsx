import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/contexts/ThemeContext";
import { getImageUrl, sanityClient } from "@/lib/sanity";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    Animated,
    Easing,
    ImageBackground,
    Linking,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    useColorScheme,
    useWindowDimensions,
    View,
} from "react-native";

type Banner = {
  id: string;
  title: string;
  subtitle: string;
  imageUri: string;
  link?: string;
};

const FALLBACK_BANNERS: Banner[] = [
  {
    id: "first",
    title: "20% off on your",
    subtitle: "first purchase",
    imageUri:
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1600&q=80",
    link: "/all-stores",
  },
  {
    id: "second",
    title: "Curated campus",
    subtitle: "essentials for you",
    imageUri:
      "https://images.unsplash.com/photo-1520975693411-bd0f395a258f?auto=format&fit=crop&w=1600&q=80",
    link: "/search",
  },
  {
    id: "third",
    title: "Limited-time",
    subtitle: "royal deals",
    imageUri:
      "https://images.unsplash.com/photo-1504114133367-631ecd3db3ca?auto=format&fit=crop&w=1600&q=80",
    link: "/wishlist",
  },
];

export function PromoCarousel() {
  const router = useRouter();
  const [bannerIndex, setBannerIndex] = useState(0);
  const [banners, setBanners] = useState<Banner[]>(FALLBACK_BANNERS);
  const bannerRef = useRef<ScrollView>(null);
  const { colors } = useTheme();
  const colorScheme = useColorScheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const scrollX = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();

  useEffect(() => {
    let active = true;

    const loadHeroCarousel = async () => {
      try {
        const data = await sanityClient.fetch(
          `*[_type == "heroCarousel"][0]{
            slides[]{
              _key,
              title,
              subtitle,
              image,
              primaryButton{link},
              isActive
            }
          }`,
        );

        const slides = (data?.slides || []).filter(
          (slide: any) => slide?.isActive !== false,
        );
        if (!slides.length) return;

        const mapped: Banner[] = slides.map((slide: any, index: number) => ({
          id: slide._key || `slide-${index}`,
          title: slide.title || "",
          subtitle: slide.subtitle || "",
          imageUri:
            getImageUrl(slide.image, 1600, 900) ||
            "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1600&q=80",
          link: slide?.primaryButton?.link || "",
        }));

        if (active) {
          setBanners(mapped);
          setBannerIndex(0);
        }
      } catch (error) {
        console.warn("Failed to load hero carousel:", error);
      }
    };

    loadHeroCarousel();
    return () => {
      active = false;
    };
  }, []);

  const layout = useMemo(() => {
    const horizontalPadding = 16;
    const gap = 12;
    // More responsive width calculation
    const screenWidth = width;
    const maxBannerWidth = screenWidth > 400 ? 380 : 340; // Larger width for bigger screens
    const bannerWidth = Math.min(screenWidth - horizontalPadding * 2, maxBannerWidth);
    // Responsive height based on aspect ratio (16:9 for landscape images)
    const bannerHeight = Math.round(bannerWidth * 0.5625); // 9/16 = 0.5625
    // Ensure minimum height for smaller screens
    const finalHeight = Math.max(bannerHeight, 180);
    // Ensure maximum height for larger screens
    const maxHeight = Math.min(finalHeight, 220);

    return {
      horizontalPadding,
      gap,
      bannerWidth,
      bannerHeight: maxHeight,
    };
  }, [width]);

  useEffect(() => {
    // Fade in and scale animation
    fadeAnim.setValue(0);
    scaleAnim.setValue(0.95);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, [bannerIndex]);

  useEffect(() => {
    const interval = setInterval(() => {
      const next = (bannerIndex + 1) % banners.length;
      setBannerIndex(next);
      bannerRef.current?.scrollTo({
        x: next * (layout.bannerWidth + layout.gap),
        animated: true,
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [bannerIndex, layout.bannerWidth, layout.gap, banners.length]);

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: false,
      listener: (e: any) => {
        const idx = Math.round(
          e.nativeEvent.contentOffset.x / (layout.bannerWidth + layout.gap),
        );
        if (idx !== bannerIndex && idx >= 0 && idx < banners.length) {
          setBannerIndex(idx);
        }
      },
    },
  );

  const handleBannerPress = (link?: string) => {
    if (!link) return;
    if (link.startsWith("/")) {
      router.push(link as any);
      return;
    }
    Linking.openURL(link).catch(() => {});
  };

  return (
    <Animated.View style={[styles.container]}>
      <ScrollView
        ref={bannerRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={layout.bannerWidth + layout.gap}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: layout.horizontalPadding },
        ]}
      >
        {banners.map((banner, index) => {
          const inputRange = [
            (index - 1) * (layout.bannerWidth + layout.gap),
            index * (layout.bannerWidth + layout.gap),
            (index + 1) * (layout.bannerWidth + layout.gap),
          ];

          const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.92, 1, 0.92],
            extrapolate: "clamp",
          });

          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.5, 1, 0.5],
            extrapolate: "clamp",
          });

          return (
            <Animated.View
              key={banner.id}
              style={[
                styles.banner,
                {
                  width: layout.bannerWidth,
                  height: layout.bannerHeight,
                  backgroundColor:
                    colorScheme === "dark" ? colors.card : "#FFFFFF",
                  shadowColor:
                    colorScheme === "dark"
                      ? "rgba(0,0,0,0.5)"
                      : "rgba(0,0,0,0.15)",
                  transform: [{ scale }],
                  opacity,
                },
              ]}
            >
              <TouchableOpacity
                style={styles.pressable}
                activeOpacity={0.9}
                onPress={() => handleBannerPress(banner.link)}
              >
                <ImageBackground
                  source={{ uri: banner.imageUri }}
                  style={styles.image}
                  imageStyle={styles.imageRadius}
                >
                  <View style={styles.overlay} />
                  {(banner.title || banner.subtitle) && (
                    <Animated.View
                      style={[
                        styles.bannerContent,
                        {
                          opacity: fadeAnim,
                          transform: [{ scale: scaleAnim }],
                        },
                      ]}
                    >
                      <View style={styles.textScrim}>
                        {banner.title && (
                          <ThemedText style={styles.title}>
                            {banner.title}
                          </ThemedText>
                        )}
                        {banner.subtitle && (
                          <ThemedText style={styles.subtitle}>
                            {banner.subtitle}
                          </ThemedText>
                        )}
                      </View>
                    </Animated.View>
                  )}
                </ImageBackground>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </ScrollView>
      <View
        style={[
          styles.indicators,
          { paddingHorizontal: layout.horizontalPadding },
        ]}
      >
        {banners.map((_, i) => (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              i === bannerIndex
                ? [styles.dotActive, { backgroundColor: colors.tint }]
                : {
                    backgroundColor:
                      colorScheme === "dark"
                        ? "rgba(255,255,255,0.3)"
                        : "rgba(17,24,39,0.2)",
                  },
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
    borderRadius: 20,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  pressable: {
    flex: 1,
  },
  image: {
    flex: 1,
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imageRadius: {
    borderRadius: 20,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.15)",
    borderRadius: 20,
  },
  bannerContent: {
    position: "absolute",
    left: 20,
    bottom: 20,
  },
  textScrim: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderWidth: 1,
    borderColor: "rgba(17, 24, 39, 0.08)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 28,
    fontFamily: "Inter-Bold",
  },
  subtitle: {
    marginTop: 2,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 28,
    fontFamily: "Inter-Bold",
  },
  indicators: {
    flexDirection: "row",
    justifyContent: "flex-start",
    gap: 8,
    marginTop: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 24,
    height: 8,
    borderRadius: 4,
  },
});
