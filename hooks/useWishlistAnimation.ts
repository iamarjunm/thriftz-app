import { useRef } from 'react';
import { Animated } from 'react-native';

export function useWishlistAnimation() {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const playAnimation = () => {
    // Reset animations
    scaleAnim.setValue(1);
    rotateAnim.setValue(0);

    // Parallel animations
    Animated.parallel([
      // Scale animation
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.3,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      // Rotate animation
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '15deg'],
  });

  const animatedStyle = {
    transform: [
      { scale: scaleAnim },
      { rotate },
    ],
  };

  return { animatedStyle, playAnimation };
}
