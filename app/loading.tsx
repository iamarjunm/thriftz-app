import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

export default function LoadingScreen() {
  const { colors } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();

    // Scale animation with bounce
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Continuous rotation animation
    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    );
    rotateAnimation.start();

    // Pulse animation for logo
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    // Shimmer effect for text
    const shimmerAnimation = Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    );
    shimmerAnimation.start();

    return () => {
      rotateAnimation.stop();
      pulseAnimation.stop();
      shimmerAnimation.stop();
    };
  }, []);

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const shimmerInterpolate = shimmerAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.3, 1, 0.3],
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Background decoration */}
        <View style={[styles.backgroundCircle, { 
          backgroundColor: colors.tint + '15',
          borderColor: colors.tint + '25'
        }]} />
        <View style={[styles.backgroundCircle, styles.circle2, { 
          backgroundColor: colors.tint + '10',
          borderColor: colors.tint + '20'
        }]} />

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
          <View style={[styles.logoCircle, { 
            backgroundColor: colors.tint,
            shadowColor: colors.tint + '40'
          }]}>
            <Animated.View style={{
              transform: [{ scale: pulseAnim }]
            }}>
              <IconSymbol name="storefront.fill" size={48} color="#FFFFFF" />
            </Animated.View>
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
          
          <Animated.View style={{
            opacity: shimmerInterpolate
          }}>
            <Text style={[styles.subText, { color: colors.textSecondary }]}>
              Your Marketplace for Everything
            </Text>
          </Animated.View>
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
                    duration: 400,
                    useNativeDriver: true,
                  }),
                  Animated.timing(dotAnim, {
                    toValue: 0,
                    duration: 400,
                    useNativeDriver: true,
                  }),
                ])
              );
              
              // Start each dot with a delay
              const timeout = setTimeout(() => {
                animation.start();
              }, index * 150);
              
              return () => {
                clearTimeout(timeout);
                animation.stop();
              };
            }, []);

            const dotScale = dotAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.8, 1.3],
            });

            const dotOpacity = dotAnim.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0.4, 1, 0.4],
            });

            return (
              <Animated.View
                key={index}
                style={[
                  styles.dot,
                  {
                    backgroundColor: colors.tint,
                    transform: [{ scale: dotScale }],
                    opacity: dotOpacity,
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
  backgroundCircle: {
    position: 'absolute',
    width: width * 1.5,
    height: width * 1.5,
    borderRadius: width * 0.75,
    borderWidth: 2,
    top: '50%',
    left: '50%',
    marginTop: -width * 0.75,
    marginLeft: -width * 0.75,
  },
  circle2: {
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: width * 0.6,
    top: '50%',
    left: '50%',
    marginTop: -width * 0.6,
    marginLeft: -width * 0.6,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 12,
  },
  textContainer: {
    alignItems: 'center',
    gap: 8,
    zIndex: 10,
  },
  loadingText: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -2,
    textAlign: 'center',
  },
  subText: {
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
    zIndex: 10,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
});
