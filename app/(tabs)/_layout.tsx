// app/(tabs)/_layout.tsx
import { HapticTab } from '@/components/haptic-tab';
import { TabBarIcon } from '@/components/navigation/TabBarIcon';
import { PhonePromptDialog } from '@/components/PhonePromptDialog';
import { type IconSymbolName } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useTheme } from '@/contexts/ThemeContext';
import { getUserProfile } from '@/lib/sanity';
import { Tabs } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';

export default function TabLayout() {
  const { colors } = useTheme();
  const { cart } = useCart();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const isLargeScreen = width >= 768;
  const tabBarRadius = isLargeScreen ? 28 : 24;

  const [showPhonePrompt, setShowPhonePrompt] = useState(false);

  useEffect(() => {
    async function checkPhonePrompt() {
      if (user?.uid) {
        try {
          const profile = await getUserProfile(user.uid);
          if (profile && !profile.phone) {
            // Delay to prevent flashing during initial load
            setTimeout(() => setShowPhonePrompt(true), 1500);
          }
        } catch (err) {
          console.error("Failed to check user profile for phone prompt:", err);
        }
      }
    }
    checkPhonePrompt();
  }, [user]);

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
    <View style={{ flex: 1, position: 'relative' }}>
      {/* Black ambient light effect for navbar */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 8,
          right: 8,
          height: 88,
          borderWidth: 2,
          borderColor: 'rgba(0, 0, 0, 0.3)',
          borderRadius: 12,
          pointerEvents: 'none',
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.2,
          shadowRadius: 8,
          elevation: 4,
        }}
      />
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
          name="buy-lend"
          options={{
            title: 'Market',
            tabBarIcon: renderTabIcon('Market', 'bag.fill'),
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
          name="messages"
          options={{
            title: 'Messages',
            tabBarIcon: renderTabIcon('Messages', 'message.fill'),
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
      </Tabs>

      <PhonePromptDialog
        visible={showPhonePrompt}
        onDismiss={() => setShowPhonePrompt(false)}
        onSuccess={() => setShowPhonePrompt(false)}
      />
    </View>
  );
}
