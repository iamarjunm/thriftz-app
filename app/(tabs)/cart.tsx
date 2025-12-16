import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { CartItem, type CartItemType } from '@/components/cart/CartItem';
import { CartSummary } from '@/components/cart/CartSummary';
import { EmptyCart } from '@/components/cart/EmptyCart';
import { CART_ITEMS } from '@/constants/cart-data';

export default function CartScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [cartItems, setCartItems] = useState<CartItemType[]>(CART_ITEMS);

  const hasItems = cartItems.length > 0;

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const serviceFee = useMemo(() => Math.round(subtotal * 0.05), [subtotal]);
  const delivery = hasItems ? 49 : 0;
  const total = subtotal + serviceFee + delivery;
  const tabBarHeight = Platform.OS === 'ios' ? 82 : 64;
  const tabBarOverlap = Math.max(tabBarHeight - insets.bottom, 0);
  const baseFooterPadding = Math.max(insets.bottom, 12);
  const footerBottomInset = tabBarOverlap > 0 ? tabBarOverlap + 24 : baseFooterPadding;
  const scrollBottomPadding = footerBottomInset + 24;

  const handleIncrement = (id: string) => {
    setCartItems(items =>
      items.map(item =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const handleDecrement = (id: string) => {
    setCartItems(items =>
      items.map(item =>
        item.id === id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  };

  const handleRemove = (id: string) => {
    setCartItems(items => items.filter(item => item.id !== id));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[styles.header, {
          backgroundColor: colors.card,
          borderBottomColor: colors.border,
        }]}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Shopping Cart</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Your selected items</Text>
        </View>
        <TouchableOpacity 
          style={[styles.iconButton, { backgroundColor: isDark ? colors.neutral : '#F3F4F6' }]}
          onPress={() => router.push('/wishlist')}
        >
          <IconSymbol name="heart.fill" size={24} color={colors.tint} />
        </TouchableOpacity>
      </View>

      {hasItems ? (
        <View style={styles.flexContent}>
          <ScrollView
            style={styles.content}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottomPadding }]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.list}>
              {cartItems.map((item, index) => {
                const isLast = index === cartItems.length - 1;
                return (
                  <View key={item.id} style={!isLast ? styles.itemSpacing : undefined}>
                    <CartItem
                      item={item}
                      onIncrement={handleIncrement}
                      onDecrement={handleDecrement}
                      onRemove={handleRemove}
                    />
                  </View>
                );
              })}
            </View>

            <CartSummary
              subtotal={subtotal}
              serviceFee={serviceFee}
              delivery={delivery}
              total={total}
            />
          </ScrollView>

          <View
            style={[styles.footer, {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: footerBottomInset,
            }]}
          >
            <View>
              <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Total</Text>
              <Text style={[styles.totalValue, { color: colors.text }]}>₹{total.toLocaleString('en-IN')}</Text>
            </View>
            <TouchableOpacity
              style={[styles.checkoutButton, { backgroundColor: colors.tint }]}
              onPress={() => router.push('/checkout')}
            >
              <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
              <IconSymbol name="chevron.right" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <EmptyCart onBrowse={() => router.push('/(tabs)/buy-lend')} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  flexContent: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  list: {
    marginBottom: 24,
  },
  itemSpacing: {
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
  },
  checkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  checkoutButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
