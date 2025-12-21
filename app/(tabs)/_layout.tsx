import { HapticTab } from '@/components/haptic-tab';
import { TabBarIcon } from '@/components/navigation/TabBarIcon';
import { type IconSymbolName } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { Tabs } from 'expo-router';
import { Platform, useWindowDimensions } from 'react-native';

export default function TabLayout() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 768;
  const tabBarRadius = isLargeScreen ? 28 : 24;

  const renderTabIcon = (label: string, iconName: IconSymbolName) => {
    return ({ color, focused }: { color: string; focused: boolean }) => {
      return (
        <TabBarIcon
          iconName={iconName}
          focused={focused}
          color={color}
          isLargeScreen={isLargeScreen}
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
          position: 'absolute',
          bottom: 14,
          left: 14,
          right: 14,
          overflow: 'hidden',
          height: Platform.select({
            web: isLargeScreen ? (width >= 1024 ? 92 : 86) : 78,
            ios: isLargeScreen ? 88 : 74,
            default: isLargeScreen ? 90 : 76
          }),
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,
          paddingBottom: Platform.select({
            web: isLargeScreen ? (width >= 1024 ? 14 : 12) : 10,
            ios: isLargeScreen ? 12 : 12,
            default: isLargeScreen ? 12 : 12
          }),
          paddingTop: Platform.select({
            web: isLargeScreen ? (width >= 1024 ? 12 : 10) : 10,
            default: isLargeScreen ? 10 : 10
          }),
          paddingHorizontal: isLargeScreen ? (width >= 1024 ? 22 : 18) : 12,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.12,
          shadowRadius: 24,
          elevation: 20,
          borderRadius: tabBarRadius,
          borderWidth: 1,
          borderColor: 'rgba(17, 24, 39, 0.08)',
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
