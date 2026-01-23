import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

/**
 * Development utility to reset onboarding status
 * Call this function to see the onboarding screens again
 */
export async function resetOnboarding() {
  try {
    await AsyncStorage.removeItem('@hasCompletedOnboarding');
    Alert.alert(
      'Onboarding Reset',
      'Please close and reopen the app to see the onboarding screens.',
      [{ text: 'OK' }]
    );
    return true;
  } catch (error) {
    console.error('Error resetting onboarding:', error);
    return false;
  }
}

/**
 * Check if onboarding has been completed
 */
//fixes
export async function hasCompletedOnboarding(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem('@hasCompletedOnboarding');
    return value === 'true';
  } catch (error) {
    console.error('Error checking onboarding status:', error);
    return false;
  }
}

/**
 * Mark onboarding as completed
 */
export async function markOnboardingComplete() {
  try {
    await AsyncStorage.setItem('@hasCompletedOnboarding', 'true');
    return true;
  } catch (error) {
    console.error('Error marking onboarding complete:', error);
    return false;
  }
}
