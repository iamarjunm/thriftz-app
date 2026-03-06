import type { IconSymbolName } from '@/components/ui/icon-symbol';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, FlatList, StyleSheet, View, useWindowDimensions } from 'react-native';
import { OnboardingScreen } from './OnboardingScreen';

export type OnboardingItem = {
  id: string;
  title: string;
  description: string;
  icon?: IconSymbolName;
  isImage?: boolean; // trigger to use main logo or custom image
  imageSource?: any; // require statement for local assets
};

const onboardingData: OnboardingItem[] = [
  {
    id: '1',
    title: 'Welcome to Thriftz',
    description: 'Your campus marketplace for sustainable shopping and selling.',
    isImage: true,
    imageSource: require('@/assets/icon_main.png'),
  },
  {
    id: '2',
    title: 'Buy, Sell, Borrow & Lend',
    description: 'Give your products a new life. Earn money while helping the planet.',
    isImage: true,
    imageSource: require('@/assets/bsbl.png'),
  },
  {
    id: '3',
    title: 'Student-Led Economy',
    description: 'Discover unique and affordable student-run businesses around you....OR start one yourself ;)',
    isImage: true,
    imageSource: require('@/assets/sle.png'),
  },
  {
    id: '4',
    title: 'Trusted and fast Delivery',
    description: 'For the first time ever, Get products Delivered till your hostel/Classroom Doorstep',
    isImage: true,
    imageSource: require('@/assets/flash.png'),
  },
];

type OnboardingFlowProps = {
  onComplete?: () => void;
};

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { width: SCREEN_WIDTH } = useWindowDimensions();

  const handleViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems && viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;
  const flatListRef = useRef<FlatList>(null);

  // Liquid animation values
  const liquidAnim1 = useRef(new Animated.Value(0)).current;
  const liquidAnim2 = useRef(new Animated.Value(0)).current;
  const liquidAnim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Liquid background animations
    const animateLiquid = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(liquidAnim1, {
            toValue: 1,
            duration: 8000,
            useNativeDriver: true,
          }),
          Animated.timing(liquidAnim1, {
            toValue: 0,
            duration: 8000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(liquidAnim2, {
            toValue: 1,
            duration: 10000,
            useNativeDriver: true,
          }),
          Animated.timing(liquidAnim2, {
            toValue: 0,
            duration: 10000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(liquidAnim3, {
            toValue: 1,
            duration: 12000,
            useNativeDriver: true,
          }),
          Animated.timing(liquidAnim3, {
            toValue: 0,
            duration: 12000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animateLiquid();
  }, [liquidAnim1, liquidAnim2, liquidAnim3]);

  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true
      });
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleComplete = async () => {
    try {
      await AsyncStorage.setItem('@hasCompletedOnboarding', 'true');
      // Small delay for better UX
      setTimeout(() => {
        if (onComplete) {
          onComplete();
        } else {
          router.replace('/(auth)/login');
        }
      }, 300);
    } catch (error) {
      console.error('Error saving onboarding status:', error);
      if (onComplete) {
        onComplete();
      } else {
        router.replace('/(auth)/login');
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Liquid Background */}
      <View style={styles.liquidBackground}>
        <Animated.View
          style={[
            styles.liquidBlob,
            {
              backgroundColor: '#5227FF',
              opacity: 0.3,
              transform: [
                {
                  translateX: liquidAnim1.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-100, 100],
                  }),
                },
                {
                  translateY: liquidAnim1.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-50, 50],
                  }),
                },
                {
                  scale: liquidAnim1.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [1, 1.2, 1],
                  }),
                },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.liquidBlob,
            {
              backgroundColor: '#FF9FFC',
              opacity: 0.25,
              transform: [
                {
                  translateX: liquidAnim2.interpolate({
                    inputRange: [0, 1],
                    outputRange: [80, -80],
                  }),
                },
                {
                  translateY: liquidAnim2.interpolate({
                    inputRange: [0, 1],
                    outputRange: [60, -60],
                  }),
                },
                {
                  scale: liquidAnim2.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.8, 1.1, 0.8],
                  }),
                },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.liquidBlob,
            {
              backgroundColor: '#B19EEF',
              opacity: 0.2,
              transform: [
                {
                  translateX: liquidAnim3.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-60, 60],
                  }),
                },
                {
                  translateY: liquidAnim3.interpolate({
                    inputRange: [0, 1],
                    outputRange: [80, -80],
                  }),
                },
                {
                  scale: liquidAnim3.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [1.1, 0.9, 1.1],
                  }),
                },
              ],
            },
          ]}
        />
      </View>

      <FlatList
        ref={flatListRef}
        data={onboardingData}
        renderItem={({ item, index }) => (
          <OnboardingScreen
            item={item}
            isLast={index === onboardingData.length - 1}
            onNext={handleNext}
            onSkip={handleSkip}
            currentIndex={currentIndex}
            totalScreens={onboardingData.length}
          />
        )}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        bounces={false}
        onScrollToIndexFailed={(info) => {
          const wait = new Promise(resolve => setTimeout(resolve, 500));
          wait.then(() => {
            flatListRef.current?.scrollToIndex({ index: info.index, animated: true });
          });
        }}
        getItemLayout={(data, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  liquidBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  liquidBlob: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    // @ts-ignore - React Native Web supports CSS filters
    filter: 'blur(40px)',
  },
});
