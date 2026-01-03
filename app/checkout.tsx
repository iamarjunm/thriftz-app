import { CartSummary } from '@/components/cart/CartSummary';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useCart } from '@/contexts/CartContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CheckoutScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { cart } = useCart();

  const items = cart.items || [];
  const hasItems = items.length > 0;

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0),
    [items]
  );
  const serviceFee = Math.round(subtotal * 0.05);
  const delivery = 49;
  const total = subtotal + serviceFee + delivery;
  const footerPaddingBottom = Math.max(insets.bottom, 12);
  const contentBottomPadding = footerPaddingBottom + 64;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.background }]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Checkout</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: contentBottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Delivery Address</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.rowBetween}>
              <View style={styles.row}>
                <IconSymbol name="location.fill" size={22} color={colors.tint} />
                <View>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>Arjun Kumar</Text>
                  <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                    Block C, Room 408, Campus North, Jaipur - 302026
                  </Text>
                </View>
              </View>
              <TouchableOpacity>
                <Text style={[styles.linkText, { color: colors.tint }]}>Change</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Method</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.rowBetween}>
              <View style={styles.row}>
                <IconSymbol name="creditcard.fill" size={22} color={colors.tint} />
                <View>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>UPI - arjun@upi</Text>
                  <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                    Instant payment via UPI
                  </Text>
                </View>
              </View>
              <TouchableOpacity>
                <Text style={[styles.linkText, { color: colors.tint }]}>Change</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Items</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {items.map(item => (
              <View key={item.itemId} style={[styles.itemRow, { borderBottomColor: colors.border }]}> 
                <View style={styles.row}>
                  <View style={[styles.itemBadge, { backgroundColor: colors.tint }]}>
                    <Text style={styles.itemBadgeText}>{item.quantity}</Text>
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={[styles.itemTitle, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
                    <Text style={[styles.itemSubtitle, { color: colors.textSecondary }]}>₹{Number(item.price || 0).toLocaleString('en-IN')}</Text>
                  </View>
                </View>
                <Text style={[styles.itemTotal, { color: colors.text }]}>₹{(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString('en-IN')}</Text>
              </View>
            ))}
          </View>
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
          borderTopColor: colors.border,
          backgroundColor: colors.card,
          paddingBottom: footerPaddingBottom,
        }]}
      >
        <View>
          <Text style={[styles.footerLabel, { color: colors.textSecondary }]}>Payable Amount</Text>
          <Text style={[styles.footerTotal, { color: colors.text }]}>₹{total.toLocaleString('en-IN')}</Text>
        </View>
        <TouchableOpacity
          style={[styles.placeOrderButton, { backgroundColor: colors.tint }]}
          onPress={() => {
            if (!hasItems) return;
            router.push('/order-confirmation');
          }}
          disabled={!hasItems}
        >
          <Text style={styles.placeOrderText}>Place Order</Text>
          <IconSymbol name="chevron.right" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  headerPlaceholder: {
    width: 40,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 24,
    gap: 24,
  },
  sectionGroup: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  cardSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  itemBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  itemBadgeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  footerLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  footerTotal: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
  },
  placeOrderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  placeOrderText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
