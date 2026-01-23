import { useEffect, useState, useRef } from 'react';
import { Animated, Text, View } from 'react-native';

interface DecryptedTextProps {
  text: string;
  speed?: number;
  maxIterations?: number;
  characters?: string;
  animateOnMount?: boolean;
  revealDirection?: 'start' | 'end' | 'center';
  sequential?: boolean;
  useOriginalCharsOnly?: boolean;
  style?: any;
  textStyle?: any;
}

const DEFAULT_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

export default function DecryptedText({
  text,
  speed = 50,
  maxIterations = 15,
  characters = DEFAULT_CHARS,
  animateOnMount = true,
  revealDirection = 'start',
  sequential = true,
  useOriginalCharsOnly = false,
  style,
  textStyle,
}: DecryptedTextProps) {
  const [displayText, setDisplayText] = useState(text);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<number | null>(null);
  const letterAnimations = useRef<Animated.Value[]>([]);

  // Initialize letter animations
  useEffect(() => {
    letterAnimations.current = text.split('').map(() => new Animated.Value(0));
  }, [text]);

  useEffect(() => {
    if (animateOnMount && !isAnimating) {
      startAnimation();
    }
    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
      }
    };
  }, [animateOnMount]);

  const getRandomChar = (originalChar: string) => {
    if (useOriginalCharsOnly) {
      return originalChar;
    }
    const chars = characters + originalChar;
    return chars[Math.floor(Math.random() * chars.length)];
  };

  const startAnimation = () => {
    setIsAnimating(true);
    let iterations = 0;

    const animate = () => {
      if (iterations >= maxIterations) {
        // Final reveal
        setDisplayText(text);
        setIsAnimating(false);
        return;
      }

      const newText = text.split('').map((char, index) => {
        if (sequential) {
          // Sequential reveal
          if (index > iterations) {
            return getRandomChar(char);
          }
          return char;
        } else {
          // Random reveal
          const shouldReveal = Math.random() < (iterations / maxIterations);
          return shouldReveal ? char : getRandomChar(char);
        }
      }).join('');

      setDisplayText(newText);
      iterations++;
      animationRef.current = setTimeout(animate, speed);
    };

    animate();
  };

  const renderAnimatedText = () => {
    return displayText.split('').map((char, index) => {
      const isRevealed = char === text[index];
      const opacity = letterAnimations.current[index]?.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 1],
      }) || 1;

      return (
        <Animated.Text
          key={index}
          style={[
            {
              opacity,
              transform: [
                {
                  translateY: letterAnimations.current[index]?.interpolate({
                    inputRange: [0, 1],
                    outputRange: [2, 0],
                  }) || 0,
                },
              ],
            },
            textStyle,
            !isRevealed && {
              color: '#B98EFF', // Lavender color for encrypted chars
              textShadow: '0 0 8px rgba(185, 142, 255, 0.5)',
            },
          ]}
        >
          {char}
        </Animated.Text>
      );
    });
  };

  return (
    <View style={[{ flexDirection: 'row' }, style]}>
      {renderAnimatedText()}
    </View>
  );
}
