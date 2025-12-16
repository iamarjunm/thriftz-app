import { View, StyleSheet, Dimensions, TouchableOpacity, Animated, Platform } from 'react-native';
import { useEffect, useRef } from 'react';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/contexts/ThemeContext';
import { IconSymbol } from '@/components/ui/icon-symbol';
import type { IconSymbolName } from '@/components/ui/icon-symbol';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Responsive sizing functions
const scaleSize = (size: number) => (SCREEN_WIDTH / 375) * size;
const scaleFont = (size: number) => Math.min((SCREEN_WIDTH / 375) * size, size * 1.2);
const isSmallScreen = SCREEN_HEIGHT < 700;
const isMediumScreen = SCREEN_HEIGHT >= 700 && SCREEN_HEIGHT < 850;

type OnboardingScreenProps = {
  item: {
    id: string;
    title: string;
    description: string;
    icon: IconSymbolName;
  };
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
    // Animate icon entrance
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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Decorative gradient circles */}
      <View style={styles.decorativeContainer}>
        <LinearGradient
          colors={[`${colors.tint}30`, `${colors.tint}05`]}
          style={[styles.gradientCircle, styles.gradientCircle1]}
        />
        <LinearGradient
          colors={[`${colors.highlight}25`, `${colors.highlight}05`]}
          style={[styles.gradientCircle, styles.gradientCircle2]}
        />
      </View>

      {/* Icon Container with Animation */}
      <Animated.View
        style={[
          styles.iconWrapper,
          {
            transform: [{ scale: scaleAnim }],
            opacity: fadeAnim,
          },
        ]}
      >
        <LinearGradient
          colors={[`${colors.tint}20`, `${colors.tint}10`]}
          style={styles.iconContainer}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={[styles.iconInnerCircle, { backgroundColor: `${colors.tint}15` }]}>
            <IconSymbol 
              size={isSmallScreen ? 60 : isMediumScreen ? 80 : 100} 
              name={item.icon} 
              color={colors.tint} 
            />
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Content with Slide Animation */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <ThemedText type="title" style={[styles.title, { color: colors.text }]}>
          {item.title}
        </ThemedText>

        <ThemedText style={[styles.description, { color: colors.textSecondary }]}>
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
                  ? { backgroundColor: colors.tint, width: scaleSize(32) }
                  : { backgroundColor: `${colors.textSecondary}30`, width: scaleSize(8) },
              ]}
            />
          ))}
        </View>

        {/* Next/Get Started Button */}
        <TouchableOpacity
          onPress={onNext}
          style={[styles.button, { backgroundColor: colors.tint }]}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[colors.tint, `${colors.tint}dd`]}
            style={styles.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <ThemedText style={styles.buttonText}>
              {isLast ? "Get Started 🚀" : "Continue"}
            </ThemedText>
            <IconSymbol
              size={20}
              name="chevron.right"
              color="#fff"
              style={styles.buttonIcon}
            />
          </LinearGradient>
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
  },
  decorativeContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  gradientCircle: {
    position: 'absolute',
    borderRadius: 9999,
  },
  gradientCircle1: {
    width: scaleSize(300),
    height: scaleSize(300),
    top: -scaleSize(150),
    right: -scaleSize(100),
  },
  gradientCircle2: {
    width: scaleSize(250),
    height: scaleSize(250),
    bottom: scaleSize(100),
    left: -scaleSize(80),
  },
  iconWrapper: {
    alignItems: 'center',
    marginTop: isSmallScreen ? scaleSize(30) : scaleSize(60),
    marginBottom: isSmallScreen ? scaleSize(40) : isMediumScreen ? scaleSize(60) : scaleSize(80),
  },
  iconContainer: {
    width: isSmallScreen ? scaleSize(140) : isMediumScreen ? scaleSize(170) : scaleSize(200),
    height: isSmallScreen ? scaleSize(140) : isMediumScreen ? scaleSize(170) : scaleSize(200),
    borderRadius: isSmallScreen ? scaleSize(70) : isMediumScreen ? scaleSize(85) : scaleSize(100),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  iconInnerCircle: {
    width: isSmallScreen ? scaleSize(110) : isMediumScreen ? scaleSize(135) : scaleSize(160),
    height: isSmallScreen ? scaleSize(110) : isMediumScreen ? scaleSize(135) : scaleSize(160),
    borderRadius: isSmallScreen ? scaleSize(55) : isMediumScreen ? scaleSize(67.5) : scaleSize(80),
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: scaleSize(40),
    justifyContent: 'space-between',
    paddingBottom: Platform.OS === 'ios' ? scaleSize(50) : scaleSize(40),
  },
  title: {
    fontSize: isSmallScreen ? scaleFont(24) : isMediumScreen ? scaleFont(28) : scaleFont(32),
    fontWeight: 'bold',
    marginBottom: scaleSize(20),
    textAlign: 'center',
    lineHeight: isSmallScreen ? scaleFont(32) : isMediumScreen ? scaleFont(36) : scaleFont(40),
  },
  description: {
    fontSize: isSmallScreen ? scaleFont(15) : scaleFont(18),
    textAlign: 'center',
    lineHeight: isSmallScreen ? scaleFont(22) : scaleFont(28),
    marginBottom: scaleSize(40),
    paddingHorizontal: scaleSize(10),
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
    borderRadius: scaleSize(16),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scaleSize(18),
    paddingHorizontal: scaleSize(32),
    gap: scaleSize(8),
  },
  buttonText: {
    fontSize: isSmallScreen ? scaleFont(16) : scaleFont(18),
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
  buttonIcon: {
    marginLeft: scaleSize(4),
  },
});
