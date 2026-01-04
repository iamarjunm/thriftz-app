// app/(tabs)/_layout.tsx
import { HapticTab } from '@/components/haptic-tab';
import { TabBarIcon } from '@/components/navigation/TabBarIcon';
import { type IconSymbolName } from '@/components/ui/icon-symbol';
import { useCart } from '@/contexts/CartContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Tabs } from 'expo-router';
import { Platform, useWindowDimensions } from 'react-native';

export default function TabLayout() {
  const { colors } = useTheme();
  const { cart } = useCart();
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 768;
  const tabBarRadius = isLargeScreen ? 28 : 24;

  const cartCount = (cart.items || []).reduce((sum, it) => sum + Number(it.quantity || 1), 0);

  const renderTabIcon = (label: string, iconName: IconSymbolName) => {
    return ({ color, focused }: { color: string; focused: boolean }) => {
      return (
        <TabBarIcon
          iconName={iconName}
          focused={focused}
          color={color}
          isLargeScreen={isLargeScreen}
          badgeCount={iconName === 'cart.fill' ? cartCount : undefined}
        />
      );
    };
  };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        tabBarInactiveTintColor: colors.textSecondary,
        headerShown: false,
        tabBarButton: isLargeScreen ? undefined : HapticTab,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: isLargeScreen ? (width >= 1024 ? 14 : 13) : 10,
          fontWeight: '600',
          letterSpacing: 0.3,
          marginTop: isLargeScreen ? (width >= 1024 ? 10 : 8) : 4,
          marginBottom: Platform.select({
            web: isLargeScreen ? (width >= 1024 ? 8 : 6) : 6,
            ios: isLargeScreen ? 4 : 2,
            default: isLargeScreen ? 6 : 6
          }),
          paddingLeft: isLargeScreen ? (width >= 1024 ? 8 : 6) : 0,
        },
        tabBarStyle: {
          height: 80,
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarItemStyle: {
          flex: 1,
          borderRadius: 18,
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: Platform.OS === 'web' ? 10 : 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: renderTabIcon('Home', 'house.fill'),
        }}
      />
      <Tabs.Screen
        name="mini-stores"
        options={{
          title: 'Stores',
          tabBarIcon: renderTabIcon('Stores', 'storefront.fill'),
        }}
      />
      <Tabs.Screen
        name="buy-lend"
        options={{
          title: 'Market',
          tabBarIcon: renderTabIcon('Market', 'bag.fill'),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          tabBarIcon: renderTabIcon('Cart', 'cart.fill'),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          href: null, // This hides it from the tab bar
        }}
      />
    </Tabs>
  );
}