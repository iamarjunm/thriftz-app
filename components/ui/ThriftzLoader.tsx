import { useEffect, useRef } from "react";
import { Animated, Image, StyleSheet, View } from "react-native";

interface ThriftzLoaderProps {
  size?: "small" | "medium" | "large";
  color?: string;
}

export function ThriftzLoader({ size = "medium", color }: ThriftzLoaderProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Bounce animation
    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: -15, // Move up by 15px
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0, // Fall back to 0
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    );

    bounce.start();

    return () => {
      bounce.stop();
    };
  }, []);

  const sizeMap = {
    small: 28,
    medium: 50,
    large: 80,
  };

  const logoSize = sizeMap[size];

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.logoContainer,
          {
            transform: [{ translateY: pulseAnim }],
          },
        ]}
      >
        <Image
          source={require("@/assets/icon_main.png")}
          style={[
            styles.logo,
            {
              width: logoSize,
              height: logoSize,
              borderRadius: logoSize / 5, // A nice slight rounding for the bounce effect
            },
          ]}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  logoContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    tintColor: undefined, // Preserve original colors
  },
});
