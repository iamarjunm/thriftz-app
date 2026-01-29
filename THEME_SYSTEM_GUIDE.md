# Thriftz App - Complete Theme System Guide

## 🎨 Overview

Your app now has a **fully functional light/dark mode system** that:

- ✅ Detects system theme automatically
- ✅ Allows manual theme switching (Light/Dark/Auto)
- ✅ Persists user preference across app restarts
- ✅ Updates all screens and components in real-time

## 🔧 Core Files

### 1. **Theme Constants** (`constants/theme.ts`)

Defines all color values for both light and dark modes:

```typescript
export const Colors = {
  light: {
    text: "#000000",
    background: "#FAFAFA",
    card: "#FFFFFF",
    // ... more colors
  },
  dark: {
    text: "#FFFFFF",
    background: "#000000",
    card: "#1A1A1A",
    // ... more colors
  },
};
```

### 2. **Theme Context** (`contexts/ThemeContext.tsx`)

Provides theme state management across the app:

- `theme`: Current active theme ('light' or 'dark')
- `themeMode`: User preference ('light', 'dark', or 'auto')
- `colors`: Current color palette based on active theme
- `isDark`: Boolean indicating if dark mode is active
- `setThemeMode(mode)`: Change theme preference
- `toggleTheme()`: Quick toggle between light and dark

### 3. **Color Scheme Hook** (`hooks/use-color-scheme.ts`)

Detects system color scheme preference from the device.

### 4. **Theme Color Hook** (`hooks/use-theme-color.ts`)

Helper hook for components to get themed colors:

```typescript
const backgroundColor = useThemeColor(
  { light: "#fff", dark: "#000" },
  "background",
);
```

### 5. **Themed Components** (`components/themed-*.tsx`)

Pre-built components that automatically adapt to theme:

- `ThemedView`: View with themed background
- `ThemedText`: Text with themed colors

## 📱 How to Use in Your Components

### Method 1: Use the Theme Hook (Recommended)

```typescript
import { useTheme } from '@/contexts/ThemeContext';

function MyComponent() {
  const { colors, isDark, theme } = useTheme();

  return (
    <View style={{ backgroundColor: colors.background }}>
      <Text style={{ color: colors.text }}>Hello World</Text>
    </View>
  );
}
```

### Method 2: Use Themed Components

```typescript
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';

function MyComponent() {
  return (
    <ThemedView>
      <ThemedText>Hello World</ThemedText>
    </ThemedView>
  );
}
```

### Method 3: Use Theme Color Hook

```typescript
import { useThemeColor } from '@/hooks/use-theme-color';

function MyComponent() {
  const textColor = useThemeColor({}, 'text');
  const bgColor = useThemeColor({}, 'background');

  return (
    <View style={{ backgroundColor: bgColor }}>
      <Text style={{ color: textColor }}>Hello World</Text>
    </View>
  );
}
```

## 🎯 User Experience

### Where to Change Theme

Users can change the theme in the **Profile** tab:

1. Open the app
2. Navigate to the Profile tab (bottom right)
3. Scroll to the "Appearance" section
4. Choose between:
   - **Light**: Always use light theme
   - **Dark**: Always use dark theme
   - **Auto**: Match system setting (default)

### Theme Persistence

The selected theme preference is saved automatically and will be restored when the app is reopened.

## 🔍 Available Theme Colors

### Text Colors

- `colors.text` - Primary text
- `colors.textSecondary` - Secondary/muted text
- `colors.priceText` - Price display

### Background Colors

- `colors.background` - Main app background
- `colors.card` - Card/container backgrounds
- `colors.neutral` - Neutral elements

### Brand Colors

- `colors.tint` - Primary brand color (buttons, highlights)
- `colors.accent` - Accent elements
- `colors.primary` - Primary actions
- `colors.icon` - Icon colors

### Status Colors

- `colors.success` - Success states
- `colors.alert` - Alerts/errors
- `colors.danger` - Destructive actions
- `colors.highlight` - Highlighted elements

### UI Elements

- `colors.border` - Borders and dividers
- `colors.tabIconDefault` - Inactive tab icons
- `colors.tabIconSelected` - Active tab icons

## ✅ Already Theme-Enabled Screens

The following screens already use the theme system:

- ✅ Profile Tab (`app/(tabs)/profile.tsx`)
- ✅ Buy/Lend Market (`app/(tabs)/buy-lend.tsx`)
- ✅ Edit Profile (`app/edit-profile.tsx`)
- ✅ Home Screen PromoCarousel (`components/home/PromoCarousel.tsx`)
- ✅ All navigation (via `_layout.tsx`)

## 🚀 How to Add Theme Support to New Components

1. Import the theme hook:

```typescript
import { useTheme } from "@/contexts/ThemeContext";
```

2. Use it in your component:

```typescript
function MyNewComponent() {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        My Component
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    // Don't hardcode colors here
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    // Don't hardcode colors here
  },
});
```

## 🎨 Design Guidelines

### Do's ✅

- Use `colors.text` for primary text
- Use `colors.background` for main backgrounds
- Use `colors.card` for elevated surfaces
- Use `colors.border` for dividers and borders
- Test your component in both light and dark modes

### Don'ts ❌

- Don't hardcode colors like `color: '#000000'`
- Don't use `'#fff'` or `'white'` directly
- Don't use `'#000'` or `'black'` directly (use `colors.text` or `colors.tint`)

### Exceptions

You can hardcode colors only for:

- Brand logos
- Images
- Colors that should never change (e.g., error red `#DC2626`)

## 🔄 Theme Architecture

```
RootLayout
└── CustomThemeProvider (provides theme context)
    ├── Detects system theme
    ├── Loads saved preference
    ├── Provides current colors
    └── RootLayoutNav (consumes theme)
        ├── Updates navigation theme
        ├── Sets StatusBar style
        └── All App Screens (inherit theme)
```

## 🧪 Testing Your Theme Implementation

1. **Visual Test**:
   - Open Profile tab
   - Toggle between Light/Dark/Auto modes
   - Verify all colors update correctly

2. **System Theme Test** (Auto mode):
   - Set theme to "Auto"
   - Change device system theme (Android/iOS settings)
   - App should automatically switch

3. **Persistence Test**:
   - Change theme to Dark
   - Close and reopen the app
   - Verify theme is still Dark

## 📝 Best Practices

1. **Always use theme colors** from the `useTheme()` hook
2. **Test in both themes** when building new UI
3. **Use semantic color names** (e.g., `colors.text` not `colors.black`)
4. **Keep styles object separate** from inline color styles
5. **Document any hardcoded colors** with comments explaining why

## 🎯 Quick Reference

```typescript
// Get theme state
const { theme, colors, isDark } = useTheme();

// Change theme programmatically
const { setThemeMode } = useTheme();
setThemeMode("dark"); // Force dark
setThemeMode("light"); // Force light
setThemeMode("auto"); // Match system

// Toggle theme
const { toggleTheme } = useTheme();
toggleTheme(); // Switches between light/dark

// Get specific color
const bgColor = colors.background;
const textColor = colors.text;
const primaryColor = colors.tint;
```

## 🔗 Related Files

- Theme Constants: `constants/theme.ts`
- Theme Context: `contexts/ThemeContext.tsx`
- Theme Hooks: `hooks/use-theme-color.ts`, `hooks/use-color-scheme.ts`
- Themed Components: `components/themed-view.tsx`, `components/themed-text.tsx`
- Root Layout: `app/_layout.tsx`
- Profile Screen: `app/(tabs)/profile.tsx`

---

**Your app now has a complete, production-ready theme system! 🎉**
