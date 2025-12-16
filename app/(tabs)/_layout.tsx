import { Tabs } from 'expo-router';
import { Platform, useWindowDimensions } from 'react-native';
import { type IconSymbolName } from '@/components/ui/icon-symbol';
import { HapticTab } from '@/components/haptic-tab';
import { useTheme } from '@/contexts/ThemeContext';
import { TabBarIcon } from '@/components/navigation/TabBarIcon';

export default function TabLayout() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 768;

  const renderTabIcon = (
    label: string,
    iconName: IconSymbolName,
    options?: { isCart?: boolean }
  ) => {
    return ({ color, focused }: { color: string; focused: boolean }) => {
      return (
        <TabBarIcon
          iconName={iconName}
          focused={focused}
          color={color}
          isLargeScreen={isLargeScreen}
          isCart={options?.isCart}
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
          bottom: 0,
          left: 0,
          right: 0,
          height: Platform.select({
            web: isLargeScreen ? (width >= 1024 ? 100 : 90) : 75,
            ios: isLargeScreen ? 92 : 82,
            default: isLargeScreen ? 96 : 70
          }),
          backgroundColor: colors.card,
          borderTopWidth: 0,
          paddingBottom: Platform.select({
            web: isLargeScreen ? (width >= 1024 ? 20 : 16) : 12,
            ios: isLargeScreen ? 16 : 20,
            default: isLargeScreen ? 18 : 10
          }),
          paddingTop: Platform.select({
            web: isLargeScreen ? (width >= 1024 ? 18 : 14) : 8,
            default: isLargeScreen ? 16 : 8
          }),
          paddingHorizontal: isLargeScreen ? (width >= 1024 ? 32 : 24) : 4,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.15,
          shadowRadius: 16,
          elevation: 20,
          borderTopLeftRadius: isLargeScreen ? 32 : 20,
          borderTopRightRadius: isLargeScreen ? 32 : 20,
        },
        tabBarItemStyle: isLargeScreen
          ? {
              paddingVertical: 14,
              paddingHorizontal: width >= 1024 ? 16 : 8,
              borderRadius: 20,
              marginHorizontal: width >= 1024 ? 8 : 6,
              minHeight: Platform.select({
                web: width >= 1024 ? 84 : 72,
                default: width >= 1024 ? 80 : 68
              }),
              maxWidth: width >= 1024 ? 200 : 160,
              justifyContent: 'center',
              alignItems: 'center',
              gap: width >= 1024 ? 8 : 6,
              marginBottom: width >= 1024 ? 8 : 0,
            }
          : {
              paddingVertical: Platform.OS === 'web' ? 6 : 2,
              borderRadius: 12,
              marginHorizontal: 1,
              height: Platform.OS === 'web' ? 58 : 50,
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
        name="cart"
        options={{
          title: 'Cart',
          tabBarIcon: renderTabIcon('Cart', 'cart.fill', { isCart: true }),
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
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: renderTabIcon('Profile', 'person.fill'),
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
