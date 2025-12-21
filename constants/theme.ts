/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

// Premium Black & Royal Purple Color Palette
// Primary - Deep black and royal purple
const primary = '#7C3AED'; // Refined Royal Purple for primary elements
const primaryDark = '#6D28D9'; // Darker purple for hover states
const primaryLight = '#8B5CF6'; // Lighter purple for accents
const black = '#0A0A0A'; // Deep, rich Black for backgrounds
const blackSecondary = '#121212'; // Slightly lighter black for cards

// Secondary/Accent colors - Complementary purples
const accentPurple = '#9333EA'; // Royal Purple for highlights
const accentPink = '#EC4899'; // Pink for call-to-actions

// Neutrals / surfaces - Clean and minimal
const white = '#FFFFFF';
const offWhite = '#FAFAFA'; // Slightly off-white for light backgrounds
const lightGray = '#CCCCCC'; // Light gray for subtle backgrounds
const mediumGray = '#A0A0A0'; // Medium gray for secondary text

// Text - High contrast for readability
const textPrimary = '#FFFFFF'; // Clean White for primary text
const textSecondary = '#A0A0A0'; // Light Gray for secondary text

// Status - Vibrant and modern
const success = '#10B981'; // Green for success
const alert = '#EF4444'; // Red for errors
const highlight = '#3B82F6'; // Blue for highlights
const danger = '#DC2626'; // Darker red for destructive actions
const borderLight = 'rgba(255, 255, 255, 0.1)'; // Subtle border
const borderDark = 'rgba(255, 255, 255, 0.1)'; // Subtle border

export const Colors = {
  light: {
    text: black, // Black text for light mode
    textSecondary: '#6B7280', // Medium gray for secondary text in light mode
    background: offWhite,
    card: white, // Pure white for cards
    neutral: lightGray,
    tint: primary, // Purple for primary actions
    accent: primaryDark, // Darker purple for accents
    accentWarm: accentPurple,
    accentCoral: accentPink, // Pink for call-to-actions
    icon: '#6B7280',
    success,
    alert,
    highlight,
    danger,
    border: borderLight,
    tabIconDefault: '#6B7280',
    tabIconSelected: primary,
    primary, // Make primary color available as a variable
    primaryLight, // Lighter purple
    primaryDark, // Darker purple
  },
  dark: {
    text: '#FFFFFF', // White text for dark mode
    textSecondary: '#A0A0A0', // Light gray for secondary text
    background: black, // Deep black background
    card: blackSecondary, // Slightly lighter black for cards
    neutral: '#333333', // Subtle gray for neutral elements
    tint: primary, // Royal purple for primary actions
    accent: accentPurple, // Royal purple for accents
    accentWarm: '#A78BFA', // Lighter purple
    accentCoral: accentPink, // Pink for call-to-actions
    icon: '#A0A0A0',
    success: '#10B981',
    alert: '#EF4444',
    highlight: '#60A5FA',
    danger: '#DC2626',
    border: borderDark,
    tabIconDefault: '#A0A0A0',
    tabIconSelected: primary,
    primary, // Royal purple
    primaryLight: '#8B5CF6', // Lighter purple
    primaryDark: '#6D28D9', // Darker purple
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    rounded: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    mono: 'ui-monospace, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
  },
  web: {
    sans: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    serif: '"SF Pro Display", Georgia, "Times New Roman", serif',
    rounded: '"SF Pro Rounded", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    mono: 'SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
  },
});

// Consistent Card Sizing
export const CardSizes = {
  // Product cards (grid view - 2 columns)
  gridCard: {
    // Width calculated as (screenWidth - horizontal padding - gap) / 2
    // Will be set dynamically based on screen width
    borderRadius: 16,
    imageAspectRatio: 1, // Square images
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  // Horizontal scrolling cards (single item)
  horizontalCard: {
    width: 160,
    borderRadius: 16,
    imageAspectRatio: 1, // Square images
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  // Store cards (horizontal layout)
  storeCard: {
    borderRadius: 20,
    logoSize: 56,
    logoBorderRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
};
