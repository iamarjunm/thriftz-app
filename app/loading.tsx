import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

export default function LoadingScreen() {
  const { colors } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Scale animation
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Continuous rotation animation
    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    );
    rotateAnimation.start();

    return () => {
      rotateAnimation.stop();
    };
  }, []);

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Animated Logo */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: fadeAnim,
              transform: [
                { scale: scaleAnim },
                { rotate: rotateInterpolate },
              ],
            },
          ]}
        >
          <View style={[styles.logoCircle, { backgroundColor: colors.tint }]}>
            <IconSymbol name="storefront.fill" size={40} color="#FFFFFF" />
          </View>
        </Animated.View>

        {/* Loading Text */}
        <Animated.View style={[styles.textContainer, { opacity: fadeAnim }]}>
          <Animated.Text
            style={[
              styles.loadingText,
              {
                color: colors.text,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            Thriftz
          </Animated.Text>
          <Animated.Text
            style={[
              styles.subText,
              {
                color: colors.textSecondary,
                opacity: fadeAnim,
              },
            ]}
          >
            Your Marketplace for Everything
          </Animated.Text>
        </Animated.View>

        {/* Loading Dots */}
        <Animated.View style={[styles.dotsContainer, { opacity: fadeAnim }]}>
          {[0, 1, 2].map((index) => {
            const dotAnim = useRef(new Animated.Value(0)).current;
            
            useEffect(() => {
              const animation = Animated.loop(
                Animated.sequence([
                  Animated.timing(dotAnim, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                  }),
                  Animated.timing(dotAnim, {
                    toValue: 0,
                    duration: 600,
                    useNativeDriver: true,
                  }),
                ])
              );
              
              // Start each dot with a delay
              const timeout = setTimeout(() => {
                animation.start();
              }, index * 200);
              
              return () => {
                clearTimeout(timeout);
                animation.stop();
              };
            }, []);

            const dotScale = dotAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 1.5],
            });

            return (
              <Animated.View
                key={index}
                style={[
                  styles.dot,
                  {
                    backgroundColor: colors.tint,
                    transform: [{ scale: dotScale }],
                  },
                ]}
              />
            );
          })}
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 40,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  textContainer: {
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1,
    textAlign: 'center',
  },
  subText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
