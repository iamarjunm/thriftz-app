import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useEffect, useRef } from 'react';
import { Animated, Image, Platform, StyleSheet, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import type { OnboardingItem } from './OnboardingFlow';

type OnboardingScreenProps = {
  item: OnboardingItem;
  onNext: () => void;
  onSkip: () => void;
  isLast: boolean;
  currentIndex: number;
  totalScreens: number;
};

export function OnboardingScreen({
  item,
  onNext,
  onSkip,
  isLast,
  currentIndex,
  totalScreens
}: OnboardingScreenProps) {
  const { colors } = useTheme();
  const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = useWindowDimensions();

  // Responsive sizing functions based on dynamic dimensions
  const scaleSize = (size: number) => (SCREEN_WIDTH / 375) * size;
  const scaleFont = (size: number) => Math.min((SCREEN_WIDTH / 375) * size, size * 1.2);
  const isSmallScreen = SCREEN_HEIGHT < 700;
  const isMediumScreen = SCREEN_HEIGHT >= 700 && SCREEN_HEIGHT < 850;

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
    <View style={[styles.container, { width: SCREEN_WIDTH, paddingTop: Platform.OS === 'ios' ? scaleSize(60) : scaleSize(40) }]}>
      {/* Skip Button */}
      {!isLast && (
        <View style={[styles.skipButtonContainer, { top: Platform.OS === 'ios' ? scaleSize(60) : scaleSize(40), right: scaleSize(24) }]}>
          <TouchableOpacity onPress={onSkip} hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}>
            <ThemedText style={[styles.skipText, { fontSize: scaleFont(16) }]}>Skip</ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {/* Visual Content (Icon or Image) */}
      <Animated.View
        style={[
          styles.iconWrapper,
          {
            marginTop: isSmallScreen ? scaleSize(30) : scaleSize(60),
            marginBottom: isSmallScreen ? scaleSize(40) : isMediumScreen ? scaleSize(60) : scaleSize(80),
            transform: [{ scale: scaleAnim }],
            opacity: fadeAnim,
          },
        ]}
      >
        {item.isImage ? (
          <Image
            source={item.imageSource || require('@/assets/icon_main.png')}
            style={[styles.mainImage, {
              width: isSmallScreen ? scaleSize(180) : scaleSize(220),
              height: isSmallScreen ? scaleSize(180) : scaleSize(220),
              borderRadius: scaleSize(40)
            }]}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.iconContainer, {
            width: isSmallScreen ? scaleSize(120) : scaleSize(150),
            height: isSmallScreen ? scaleSize(120) : scaleSize(150),
            borderRadius: scaleSize(40),
            backgroundColor: '#ffffff',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.1,
            shadowRadius: 20
          }]}>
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
            paddingHorizontal: scaleSize(24),
            paddingBottom: Platform.OS === 'ios' ? scaleSize(50) : scaleSize(40),
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <ThemedText style={[styles.title, {
          fontSize: isSmallScreen ? scaleFont(24) : isMediumScreen ? scaleFont(28) : scaleFont(30),
          lineHeight: isSmallScreen ? scaleFont(32) : isMediumScreen ? scaleFont(36) : scaleFont(38),
          marginBottom: scaleSize(16),
        }]}>
          {item.title}
        </ThemedText>

        <ThemedText style={[styles.description, {
          fontSize: isSmallScreen ? scaleFont(16) : scaleFont(18),
          lineHeight: scaleFont(26),
          marginBottom: scaleSize(40),
          paddingHorizontal: scaleSize(16),
        }]}>
          {item.description}
        </ThemedText>

        {/* Progress Indicators */}
        <View style={[styles.progressContainer, { gap: scaleSize(8), marginBottom: scaleSize(40) }]}>
          {Array.from({ length: totalScreens }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                { height: scaleSize(8), borderRadius: scaleSize(4) },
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
          style={[styles.button, { borderRadius: scaleSize(100) }]}
          activeOpacity={0.8}
        >
          <View style={[styles.buttonGradient, { paddingVertical: scaleSize(18), paddingHorizontal: scaleSize(32) }]}>
            <ThemedText style={[styles.buttonText, { fontSize: isSmallScreen ? scaleFont(16) : scaleFont(18) }]}>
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
    backgroundColor: 'transparent',
  },
  skipButtonContainer: {
    position: 'absolute',
    zIndex: 10,
  },
  skipText: {
    color: '#666666',
    fontWeight: '600',
  },
  iconWrapper: {
    alignItems: 'center',
  },
  mainImage: {
    overflow: 'hidden',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    fontWeight: '800',
    textAlign: 'center',
    color: '#1a1a1a',
    letterSpacing: -0.5,
  },
  description: {
    textAlign: 'center',
    color: '#333333',
    fontWeight: '500',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressDot: {
  },
  button: {
    width: '100%',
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
  },
  buttonText: {
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
});
