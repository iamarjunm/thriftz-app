import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/contexts/ThemeContext";
import { LinearGradient } from "expo-linear-gradient";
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
  onPress?: () => void;
  gradientColors?: string[];
};

const BANNERS: Banner[] = [
  {
    id: "recruitment",
    title: "Be a part of the",
    subtitle: "Thriftz revolution, Hiring now",
    imageUri:
      "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1600&q=80",
    gradientColors: ["#FF6B6B", "#FF8E53", "#FFD700"],
    onPress: () => {
      // Will be handled in component with router
    },
  },
  {
    id: "mini-stores",
    title: "Bring your business to life,",
    subtitle: "Start your own Store today!",
    imageUri:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=80",
    gradientColors: ["#9B59B6", "#FF69B4", "#32CD32"],
    onPress: () => {
      // Will be handled in component with router
    },
  },
  {
    id: "sell-items",
    title: "Start Selling your",
    subtitle: "old Clothes and gadgets today",
    imageUri:
      "https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=1600&q=80",
    gradientColors: ["#11998E", "#38EF7D", "#00CED1"],
    onPress: () => {
      // Will be handled in component with router
    },
  },
];

export function PromoCarousel() {
  const router = useRouter();
  const [bannerIndex, setBannerIndex] = useState(0);
  const bannerRef = useRef<ScrollView>(null);
  const { colors } = useTheme();
  const colorScheme = useColorScheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const scrollX = useRef(new Animated.Value(0)).current;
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
      const next = (bannerIndex + 1) % BANNERS.length;
      setBannerIndex(next);
      bannerRef.current?.scrollTo({
        x: next * (layout.bannerWidth + layout.gap),
        animated: true,
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [bannerIndex, layout.bannerWidth, layout.gap]);

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: false,
      listener: (e: any) => {
        const idx = Math.round(
          e.nativeEvent.contentOffset.x / (layout.bannerWidth + layout.gap),
        );
        if (idx !== bannerIndex && idx >= 0 && idx < BANNERS.length) {
          setBannerIndex(idx);
        }
      },
    },
  );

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
        {BANNERS.map((banner, index) => {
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
            <TouchableOpacity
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
              onPress={() => {
                if (banner.id === "recruitment") {
                  // Open recruitment URL in browser
                  Linking.openURL("https://mujthriftz.in/recruitment");
                } else if (banner.id === "mini-stores") {
                  router.push("/start-mini-store");
                } else if (banner.id === "sell-items") {
                  router.push("/create-listing");
                }
              }}
              activeOpacity={0.9}
            >
              <ImageBackground
                source={{ uri: banner.imageUri }}
                style={styles.image}
                imageStyle={styles.imageRadius}
              >
                {/* Beautiful gradient overlay */}
                <View 
                  style={[
                    styles.overlay, 
                    {
                      backgroundColor: banner.gradientColors ? undefined : "rgba(0, 0, 0, 0.15)",
                    }
                  ]}
                >
                  {banner.gradientColors && (
                    <LinearGradient
                      colors={banner.gradientColors as [string, string, ...string[]]}
                      style={styles.gradientOverlay}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    />
                  )}
                </View>
                
                <Animated.View
                  style={[
                    styles.bannerContent,
                    { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
                  ]}
                >
                  <View style={styles.textScrim}>
                    <View style={styles.titleRow}>
                      <ThemedText style={styles.title}>{banner.title}</ThemedText>
                      {banner.onPress && (
                        <View style={styles.titleIcon}>
                          <ThemedText style={styles.titleIconText}>→</ThemedText>
                        </View>
                      )}
                    </View>
                    <ThemedText style={styles.subtitle}>
                      {banner.subtitle}
                    </ThemedText>
                    {banner.id === "recruitment" && (
                      <View style={styles.ctaBadge}>
                        <ThemedText style={styles.ctaText}>Apply Now</ThemedText>
                      </View>
                    )}
                    {banner.id === "sell-items" && (
                      <View style={styles.ctaBadge}>
                        <ThemedText style={styles.ctaText}>Start Selling</ThemedText>
                      </View>
                    )}
                  </View>
                </Animated.View>
              </ImageBackground>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <View
        style={[
          styles.indicators,
          { paddingHorizontal: layout.horizontalPadding },
        ]}
      >
        {BANNERS.map((_, i) => (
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
  image: {
    flex: 1,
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
  // New styles for enhanced banners
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
  },
  gradient: {
    flex: 1,
    borderRadius: 20,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleIcon: {
    marginLeft: 8,
  },
  titleIconText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  ctaBadge: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  ctaText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
