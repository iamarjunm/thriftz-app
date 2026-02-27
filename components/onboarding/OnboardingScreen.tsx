import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useEffect, useRef } from 'react';
import { Animated, Dimensions, Image, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import type { OnboardingItem } from './OnboardingFlow';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Responsive sizing functions
const scaleSize = (size: number) => (SCREEN_WIDTH / 375) * size;
const scaleFont = (size: number) => Math.min((SCREEN_WIDTH / 375) * size, size * 1.2);
const isSmallScreen = SCREEN_HEIGHT < 700;
const isMediumScreen = SCREEN_HEIGHT >= 700 && SCREEN_HEIGHT < 850;

type OnboardingScreenProps = {
  item: OnboardingItem;
  onNext: () => void;
  onSkip: () => void;
  isLast: boolean;
  currentIndex: number;
  totalScreens: number;
};

export function OnboardingScreen({ item, onNext, isLast, currentIndex, totalScreens }: OnboardingScreenProps) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Animate item entrance
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentIndex]);

  const iconSize = isSmallScreen ? 60 : isMediumScreen ? 80 : 100;

  return (
    <View style={styles.container}>
      {/* Visual Content (Icon or Image) */}
      <Animated.View
        style={[
          styles.iconWrapper,
          {
            transform: [{ scale: scaleAnim }],
            opacity: fadeAnim,
          },
        ]}
      >
        {item.isImage ? (
          <Image
            source={item.imageSource || require('@/assets/icon_main.png')}
            style={styles.mainImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.iconContainer, { backgroundColor: '#ffffff', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20 }]}>
            <IconSymbol
              size={iconSize}
              name={item.icon || 'star.fill'}
              color="#1a1a1a"
            />
          </View>
        )}
      </Animated.View>

      {/* Text Content */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <ThemedText style={styles.title}>
          {item.title}
        </ThemedText>

        <ThemedText style={styles.description}>
          {item.description}
        </ThemedText>

        {/* Progress Indicators */}
        <View style={styles.progressContainer}>
          {Array.from({ length: totalScreens }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                index === currentIndex
                  ? { backgroundColor: '#1a1a1a', width: scaleSize(32) }
                  : { backgroundColor: 'rgba(26, 26, 26, 0.2)', width: scaleSize(8) },
              ]}
            />
          ))}
        </View>

        {/* Action Button */}
        <TouchableOpacity
          onPress={onNext}
          style={styles.button}
          activeOpacity={0.8}
        >
          <View style={styles.buttonGradient}>
            <ThemedText style={styles.buttonText}>
              {isLast ? "Get Started" : "Continue"}
            </ThemedText>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: SCREEN_WIDTH,
    paddingTop: Platform.OS === 'ios' ? scaleSize(60) : scaleSize(40),
    backgroundColor: 'transparent',
  },
  iconWrapper: {
    alignItems: 'center',
    marginTop: isSmallScreen ? scaleSize(30) : scaleSize(60),
    marginBottom: isSmallScreen ? scaleSize(40) : isMediumScreen ? scaleSize(60) : scaleSize(80),
  },
  mainImage: {
    width: isSmallScreen ? scaleSize(180) : scaleSize(220),
    height: isSmallScreen ? scaleSize(180) : scaleSize(220),
    borderRadius: scaleSize(40),
    overflow: 'hidden',
  },
  iconContainer: {
    width: isSmallScreen ? scaleSize(120) : scaleSize(150),
    height: isSmallScreen ? scaleSize(120) : scaleSize(150),
    borderRadius: scaleSize(40),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
  },
  content: {
    flex: 1,
    paddingHorizontal: scaleSize(24),
    justifyContent: 'space-between',
    paddingBottom: Platform.OS === 'ios' ? scaleSize(50) : scaleSize(40),
  },
  title: {
    fontSize: isSmallScreen ? scaleFont(24) : isMediumScreen ? scaleFont(28) : scaleFont(30),
    lineHeight: isSmallScreen ? scaleFont(32) : isMediumScreen ? scaleFont(36) : scaleFont(38),
    fontWeight: '800',
    marginBottom: scaleSize(16),
    textAlign: 'center',
    color: '#1a1a1a',
    letterSpacing: -0.5,
  },
  description: {
    fontSize: isSmallScreen ? scaleFont(16) : scaleFont(18),
    textAlign: 'center',
    lineHeight: scaleFont(26),
    marginBottom: scaleSize(40),
    paddingHorizontal: scaleSize(16),
    color: '#333333',
    fontWeight: '500',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(8),
    marginBottom: scaleSize(40),
  },
  progressDot: {
    height: scaleSize(8),
    borderRadius: scaleSize(4),
  },
  button: {
    width: '100%',
    borderRadius: scaleSize(100),
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scaleSize(18),
    paddingHorizontal: scaleSize(32),
  },
  buttonText: {
    fontSize: isSmallScreen ? scaleFont(16) : scaleFont(18),
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
});
