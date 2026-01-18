/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

// Black & White Color Palette
// Primary - Black for primary elements
const primary = '#000000'; // Black
const primaryDark = '#1a1a1a'; // Dark gray for hover states
const primaryLight = '#333333'; // Light gray for accents
const black = '#000000'; // Black for backgrounds
const blackSecondary = '#1a1a1a'; // Dark gray for cards

// Secondary/Accent colors - Modern grays
const accentGray = '#666666'; // Gray for highlights
const accentBlue = '#000000'; // Black for call-to-actions

// Neutrals / surfaces - Clean black and white
const white = '#FFFFFF';
const offWhite = '#FAFAFA'; // Slightly off-white for light backgrounds
const lightGray = '#E5E5E5'; // Light gray for subtle backgrounds
const mediumGray = '#999999'; // Medium gray for secondary text

// Text - High contrast for readability
const textPrimary = '#000000'; // Black text for light mode
const textSecondary = '#666666'; // Gray for secondary text
const priceText = '#000000'; // Black for prices only

// Status - Vibrant and modern
const success = '#10B981'; // Green for success
const alert = '#EF4444'; // Red for errors
const highlight = '#000000'; // Black for highlights
const danger = '#DC2626'; // Darker red for destructive actions
const borderLight = 'rgba(0, 0, 0, 0.1)'; // Black border
const borderDark = 'rgba(0, 0, 0, 0.2)'; // Black border

export const Colors = {
  light: {
    text: textPrimary, // Black text for light mode
    textSecondary: textSecondary, // Gray for secondary text in light mode
    priceText: priceText, // Black for prices only
    background: offWhite, // Slightly off-white
    card: white, // Pure white for cards
    neutral: lightGray, // Light gray for neutral elements
    tint: primary, // Black for primary actions
    accent: primaryDark, // Dark gray for accents
    accentWarm: accentGray, // Gray for warm accents
    accentCoral: accentBlue, // Black for call-to-actions
    icon: primary, // Black for icons
    success,
    alert,
    highlight,
    danger,
    border: borderLight,
    tabIconDefault: textSecondary, // Gray for default tab icons
    tabIconSelected: primary, // Black for selected tab icons
    primary, // Make primary color available as a variable
    primaryLight, // Light gray
    primaryDark, // Dark gray
  },
  dark: {
    text: '#FFFFFF', // White text for dark mode
    textSecondary: '#B0B0B0', // Light gray for secondary text
    priceText: '#FFFFFF', // White for prices in dark mode
    background: '#000000', // Pure black background
    card: '#1A1A1A', // Dark gray for cards
    neutral: '#2A2A2A', // Medium gray for neutral elements
    tint: '#FFFFFF', // White for primary actions
    accent: '#B0B0B0', // Light gray for accents
    accentWarm: '#666666', // Gray for warm accents
    accentCoral: '#FFFFFF', // White for call-to-actions
    icon: '#000000', // Black icons for contrast
    success: '#10B981',
    alert: '#EF4444',
    highlight: '#FFFFFF',
    danger: '#DC2626',
    border: 'rgba(255, 255, 255, 0.1)', // Light border for dark mode
    tabIconDefault: '#666666', // Gray for default tab icons
    tabIconSelected: '#FFFFFF', // White for selected tab icons
    primary: '#FFFFFF', // White
    primaryLight: '#E5E5E5', // Light gray
    primaryDark: '#999999', // Medium gray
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
