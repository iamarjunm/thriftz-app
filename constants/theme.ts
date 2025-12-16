/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

// Thriftz Refined Color Palette
// Primary - Deeper glow gradient
const primary = '#7B61FF'; // Deeper Purple with glow
const primaryAccent = '#9C8BFF'; // Lighter glow accent

// Secondary/Accent colors
const accentWarm = '#FFD86E'; // Golden warmth
const accentCoral = '#FF7F50'; // Coral accent

// Neutrals / surfaces
const white = '#FFFFFF';
const cardLilac = '#F8F9FB'; // Subtle neutral background
const neutralLight = '#ECECEC'; // Light neutral

// Text
const textPrimary = '#2E1065'; // Deep Indigo
const textSecondary = '#6B7280'; // Slate Gray

// Status
const success = '#10B981'; // Mint Green
const alert = '#F472B6'; // Sunset Pink
const highlight = '#FBBF24'; // Golden Amber
const danger = '#EF4444'; // Destructive actions
const borderLight = '#E5E7EB';
const borderDark = '#2A2733';

export const Colors = {
  light: {
    text: textPrimary,
    textSecondary,
    background: white,
    card: cardLilac,
    neutral: neutralLight,
    tint: primary,
    accent: primaryAccent,
    accentWarm,
    accentCoral,
    icon: primary,
    success,
    alert,
    highlight,
    danger,
    border: borderLight,
    tabIconDefault: textSecondary,
    tabIconSelected: primary,
  },
  dark: {
    // Dark complements that keep brand identity
    text: '#F5F3FF', // Lighter lavender for better readability
    textSecondary: '#C4B5FD', // Brighter secondary text
    background: '#0F0E15', // Slightly lighter deep background
    card: '#1A1625', // Rich purple-tinted card
    neutral: '#252030', // Subtle purple-gray neutral
    tint: '#A78BFA', // Vibrant purple tint
    accent: '#C4B5FD', // Bright accent
    accentWarm: '#FBBF24', // Golden warmth
    accentCoral: '#FB923C', // Coral accent
    icon: '#C4B5FD',
    success: '#34D399', // Mint green
    alert: '#F472B6', // Pink alert
    highlight: '#FBBF24', // Golden highlight
    danger: '#F87171', // Soft red
    border: '#2A2535', // Subtle border
    tabIconDefault: '#6B7280',
    tabIconSelected: '#A78BFA',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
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
