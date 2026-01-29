import { CartItem, type CartItemType } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import { EmptyCart } from "@/components/cart/EmptyCart";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCart } from "@/contexts/CartContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

export default function CartScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { cart, refresh, updateQuantity, removeItem } = useCart();

  useFocusEffect(
    useMemo(
      () => () => {
        refresh().catch(() => {});
      },
      [refresh],
    ),
  );

  const cartItems: CartItemType[] = useMemo(() => {
    return (cart.items || []).map((it) => ({
      id: it.itemId,
      title: it.title,
      price: Number(it.price || 0),
      quantity: Number(it.quantity || 1),
      condition: it.selectedSize ? `Size: ${it.selectedSize}` : "New",
      storeName: it.storeName || "Mini Store",
      type: it.type || "miniStore",
      image: it.image,
      selectedSize: it.selectedSize,
    }));
  }, [cart.items]);

  const hasItems = cartItems.length > 0;

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems],
  );

  const serviceFee = useMemo(() => Math.round(subtotal * 0.05), [subtotal]);
  const delivery = hasItems ? 49 : 0;
  const total = subtotal + serviceFee + delivery;
  const tabBarHeight = Platform.OS === "ios" ? 82 : 64;
  const tabBarOverlap = Math.max(tabBarHeight - insets.bottom, 0);
  const baseFooterPadding = Math.max(insets.bottom, 12);
  const footerBottomInset =
    tabBarOverlap > 0 ? tabBarOverlap + 24 : baseFooterPadding;
  const scrollBottomPadding = footerBottomInset + 24;

  const handleIncrement = (id: string) => {
    const item = cartItems.find((x) => x.id === id);
    if (!item) return;
    updateQuantity(id, item.quantity + 1).catch(() => {});
  };

  const handleDecrement = (id: string) => {
    const item = cartItems.find((x) => x.id === id);
    if (!item) return;
    if (item.quantity <= 1) return;
    updateQuantity(id, item.quantity - 1).catch(() => {});
  };

  const handleRemove = (id: string) => {
    removeItem(id).catch(() => {});
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={[styles.cartHeader, { borderBottomColor: colors.border }]}>
        <ThemedText style={[styles.cartTitle, { color: colors.text }]}>
          Cart
        </ThemedText>
        <ThemedText
          style={[styles.cartSubtitle, { color: colors.textSecondary }]}
        >
          Review items and checkout
        </ThemedText>
      </View>

      {hasItems ? (
        <View style={styles.flexContent}>
          <ScrollView
            style={styles.content}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: scrollBottomPadding },
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.list}>
              {cartItems.map((item, index) => {
                const isLast = index === cartItems.length - 1;
                return (
                  <View
                    key={item.id}
                    style={!isLast ? styles.itemSpacing : undefined}
                  >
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
            style={[
              styles.footer,
              {
                backgroundColor: colors.card,
                borderTopColor: colors.border,
                paddingBottom: footerBottomInset,
              },
            ]}
          >
            <View>
              <ThemedText
                style={[styles.totalLabel, { color: colors.textSecondary }]}
              >
                {"Total"}
              </ThemedText>
              <ThemedText style={[styles.totalValue, { color: colors.text }]}>
                {"₹" + total.toLocaleString("en-IN")}
              </ThemedText>
            </View>
            <TouchableOpacity
              style={[styles.checkoutButton, { backgroundColor: colors.tint }]}
              onPress={() => router.push("/checkout")}
            >
              <ThemedText style={styles.checkoutButtonText}>
                Proceed to Checkout
              </ThemedText>
              <IconSymbol name="chevron.right" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <EmptyCart onBrowse={() => router.push("/mini-stores")} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  cartHeader: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  cartTitle: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  cartSubtitle: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: "500",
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "800",
    marginTop: 4,
  },
  checkoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  checkoutButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
