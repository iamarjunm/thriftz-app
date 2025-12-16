import { useState, useRef } from 'react';
import { View, FlatList, StyleSheet, Dimensions } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OnboardingScreen } from './OnboardingScreen';
import type { IconSymbolName } from '@/components/ui/icon-symbol';

type OnboardingItem = {
  id: string;
  title: string;
  description: string;
  icon: IconSymbolName;
};

const onboardingData: OnboardingItem[] = [
  {
    id: '1',
    title: 'Welcome to Thriftz! 👋',
    description: 'Your ultimate marketplace for sustainable shopping and selling. Join thousands making a difference!',
    icon: 'storefront.fill',
  },
  {
    id: '2',
    title: 'Buy, Sell, Borrow & Lend 🔄',
    description: 'Give your old products a new life and earn money while helping the planet. It\'s a win-win!',
    icon: 'arrow.left.arrow.right',
  },
  {
    id: '3',
    title: 'Student-Led Business 🚀',
    description: 'Got a brilliant business idea? Let\'s collaborate! Contact us at Business@thriftz.in',
    icon: 'person.circle.fill',
  },
  {
    id: '4',
    title: 'Mini Stores Nearby ⚡',
    description: 'Discover brand new products from local businesses with lightning-fast delivery right to your door!',
    icon: 'location.fill',
  },
];

export function OnboardingFlow() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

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
        router.replace('/(auth)/login');
      }, 300);
    } catch (error) {
      console.error('Error saving onboarding status:', error);
      router.replace('/(auth)/login');
    }
  };

  return (
    <View style={styles.container}>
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
        scrollEnabled={false}
        bounces={false}
        onScrollToIndexFailed={(info) => {
          const wait = new Promise(resolve => setTimeout(resolve, 500));
          wait.then(() => {
            flatListRef.current?.scrollToIndex({ index: info.index, animated: true });
          });
        }}
        getItemLayout={(data, index) => ({
          length: Dimensions.get('window').width,
          offset: Dimensions.get('window').width * index,
          index,
        })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
