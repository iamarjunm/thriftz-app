/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

// Purple-White Color Palette
// Primary - Rich purple for primary elements
const primary = '#410082'; // Dark purple as specified
const primaryDark = '#37006B'; // Darker purple for hover states
const primaryLight = '#5B0AA3'; // Lighter purple for accents
const black = '#F8F9FF'; // Very light purple background instead of black
const blackSecondary = '#F0F2FF'; // Light purple for cards

// Secondary/Accent colors - Modern purples
const accentGray = '#8B7FFF'; // Light purple for highlights
const accentBlue = '#410082'; // Dark purple for call-to-actions

// Neutrals / surfaces - Clean purple-white
const white = '#FFFFFF';
const offWhite = '#FAFAFF'; // Slightly purple-tinted white
const lightGray = '#E8EAFF'; // Light purple for subtle backgrounds
const mediumGray = '#9B78FF'; // Medium purple for secondary text

// Text - High contrast with purple theme
const textPrimary = '#2D1B69'; // Dark purple text for light mode
const textSecondary = '#6B51E8'; // Medium purple for secondary text
const priceText = '#000000'; // Black for prices only

// Status - Vibrant and modern
const success = '#10B981'; // Green for success
const alert = '#EF4444'; // Red for errors
const highlight = '#410082'; // Dark purple for highlights
const danger = '#DC2626'; // Darker red for destructive actions
const borderLight = 'rgba(65, 0, 130, 0.15)'; // Dark purple border
const borderDark = 'rgba(65, 0, 130, 0.25)'; // Dark purple border

export const Colors = {
  light: {
    text: textPrimary, // Dark purple text for light mode
    textSecondary: textSecondary, // Medium purple for secondary text in light mode
    priceText: priceText, // Black for prices only
    background: offWhite, // Slightly purple-tinted white
    card: white, // Pure white for cards
    neutral: lightGray, // Light purple for neutral elements
    tint: primary, // Dark purple for primary actions
    accent: primaryDark, // Darker purple for accents
    accentWarm: accentGray, // Light purple for warm accents
    accentCoral: accentBlue, // Dark purple for call-to-actions
    icon: primary, // Dark purple for icons
    success,
    alert,
    highlight,
    danger,
    border: borderLight,
    tabIconDefault: textSecondary, // Purple for default tab icons
    tabIconSelected: primary, // Dark purple for selected tab icons
    primary, // Make primary color available as a variable
    primaryLight, // Lighter purple
    primaryDark, // Darker purple
  },
  dark: {
    text: '#FFFFFF', // White text for dark mode
    textSecondary: '#B8A8FF', // Light purple for secondary text
    priceText: priceText, // Black for prices only
    background: '#1A0F2', // Dark purple background
    card: '#2D1B69', // Darker purple for cards
    neutral: '#4A3C8C', // Medium purple for neutral elements
    tint: primary, // Dark purple for primary actions
    accent: primaryLight, // Lighter purple for accents
    accentWarm: accentGray, // Light purple for warm accents
    accentCoral: accentBlue, // Dark purple for call-to-actions
    icon: primary, // Dark purple for icons
    success: '#10B981',
    alert: '#EF4444',
    highlight: '#5B0AA3',
    danger: '#DC2626',
    border: borderDark,
    tabIconDefault: '#B8A8FF', // Light purple for default tab icons
    tabIconSelected: primary, // Dark purple for selected tab icons
    primary: primary, // Dark purple
    primaryLight: primaryLight, // Lighter purple
    primaryDark: primaryDark, // Darker purple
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
