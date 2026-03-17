import { CartSummary } from "@/components/cart/CartSummary";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { useTheme } from "@/contexts/ThemeContext";
import { auth } from "@/lib/firebase";
import { sanityClient, sanityCreate } from "@/lib/sanity";
import { useFocusEffect } from "@react-navigation/native";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";

type ShippingAddress = {
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  deliveryInstructions?: string;
};

async function getUid() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  return String(user.uid);
}

async function ensureUserProfileDocId(uid: string) {
  const existing = await sanityClient.fetch<{ _id: string } | null>(
    `*[_type == "userProfile" && uid == $uid][0]{ _id }`,
    { uid },
  );
  if (existing?._id) return existing._id;

  const created = await sanityCreate("userProfile", {
    _type: "userProfile",
    uid,
    fullName: auth.currentUser?.displayName || "User",
    email: auth.currentUser?.email || "",
    phone: "",
    joinedDate: new Date().toISOString(),
    monthlyListingsUsed: 0,
    monthlyProductAdsUsed: 0,
    lastListingReset: new Date().toISOString(),
    extraListingsPurchased: 0,
    cartItems: [],
  });
  return created._id;
}

export default function CheckoutScreen() {
  const { user, loading: authLoading } = useAuth();
  const { alert: showAlert } = useCustomAlert();
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { cart, clear } = useCart();
  const [address, setAddress] = useState<ShippingAddress | null>(null);
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "razorpay">("cod");
  const isGuestMode = !authLoading && (!user || user.isAnonymous);

  useEffect(() => {
    if (isGuestMode) {
      router.replace("/(auth)/login");
    }
  }, [isGuestMode, router]);

  if (isGuestMode) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  const items = cart.items || [];
  const hasItems = items.length > 0;

  const loadAddress = useCallback(async () => {
    try {
      const uid = await getUid();
      const docId = await ensureUserProfileDocId(uid);
      const profile = await sanityClient.getDocument<any>(docId);
      const a = profile?.defaultShipping;
      if (!a) {
        setAddress(null);
        return;
      }
      setAddress({
        customerName: String(a.customerName || ""),
        customerPhone: String(a.customerPhone || ""),
        shippingAddress: String(a.shippingAddress || ""),
        shippingCity: String(a.shippingCity || ""),
        shippingState: String(a.shippingState || ""),
        shippingPincode: String(a.shippingPincode || ""),
        deliveryInstructions: String(a.deliveryInstructions || ""),
      });
    } catch {
      setAddress(null);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadAddress();
    }
  }, [loadAddress, user]);

  useFocusEffect(
    useCallback(() => {
      if (user) {
        loadAddress();
      }
    }, [loadAddress, user]),
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + Number(item.price || 0) * Number(item.quantity || 1),
        0,
      ),
    [items],
  );
  const total = subtotal;
  const footerPaddingBottom = Math.max(insets.bottom, 12);

  const createRazorpayOrder = useCallback(async (amountRupees: number) => {
    const baseUrl =
      (Constants.expoConfig?.extra?.apiUrl as string | undefined) || "";
    const apiUrl =
      typeof baseUrl === "string" ? baseUrl.replace(/\/$/, "") : "";
    if (!apiUrl) throw new Error("API base URL is not configured");

    const res = await fetch(`${apiUrl}/razorpay/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: amountRupees,
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
      }),
    });

    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.id) {
      throw new Error(
        json?.error ||
        json?.details ||
        `Failed to create Razorpay order (${res.status})`,
      );
    }

    return {
      id: String(json.id),
      amount: Number(json.amount || 0),
      currency: String(json.currency || "INR"),
    };
  }, []);

  const startRazorpay = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error("Not authenticated");
    if (!address) throw new Error("Please add a delivery address");
    if (!hasItems) throw new Error("Your cart is empty");
    if (total <= 0) throw new Error("Order total must be greater than 0");

    if (Platform.OS === 'web') {
      throw new Error("Razorpay native checkout is not supported on Web in this app. Please use a native device.");
    }

    const order = await createRazorpayOrder(total);
    const razorpayKey = Constants.expoConfig?.extra?.razorpayKeyId as string;
    if (!razorpayKey) throw new Error("Razorpay key not configured");

    try {
      let RazorpayCheckout;
      try {
        RazorpayCheckout = require("react-native-razorpay").default;
      } catch (e) {
        throw new Error("Razorpay module is not available. Ensure you are using a Development Build (not Expo Go).");
      }
      
      if (!RazorpayCheckout || !RazorpayCheckout.open) {
        throw new Error("Razorpay module loaded but invalid. Are you in Expo Go instead of a Dev Client?");
      }

      const rawContact = String(address.customerPhone || "");
      const digitsOnly = rawContact.replace(/\D/g, "");
      const sanitizedContact = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : "";

      const options = {
        key: razorpayKey,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency || "INR",
        name: currentUser.displayName || address.customerName || "Customer",
        email: currentUser.email || "",
        contact: sanitizedContact || undefined,
        description: `Order #${order.id}`,
        prefill: {
          name: currentUser.displayName || address.customerName || "Customer",
          email: currentUser.email || "",
          contact: sanitizedContact || undefined,
        },
        notes: {
          userId: currentUser.uid,
          address: address.shippingAddress,
          city: address.shippingCity,
          state: address.shippingState,
          pincode: address.shippingPincode,
        },
        theme: { color: "#7C3AED" },
      };

      return new Promise((resolve, reject) => {
        RazorpayCheckout.open(options)
          .then((data: any) => {
            router.replace({
              pathname: "/payment-callback",
              params: {
                razorpay_payment_id: data.razorpay_payment_id,
                razorpay_order_id: data.razorpay_order_id,
                razorpay_signature: data.razorpay_signature,
              },
            });
            resolve(data);
          })
          .catch((error: any) => {
            console.error("Razorpay Error:", error);
            const reason = error?.error?.reason || error?.reason || error?.description || "Unknown error";
            if (reason === "payment_cancelled" || error.code === "E_CANCELLED") {
              reject(new Error("Payment cancelled by user"));
              return;
            }
            reject(new Error(error?.message || reason || "Payment failed"));
          });
      });
    } catch (error: any) {
      throw error;
    }
  }, [address, createRazorpayOrder, hasItems, router, total]);

  const placeCodOrder = useCallback(async () => {
    if (!user) throw new Error("Not authenticated");
    if (!address) throw new Error("Please add a delivery address");
    if (!hasItems) throw new Error("Your cart is empty");

    const uid = await getUid();
    const buyerDocId = await ensureUserProfileDocId(uid);

    const productIds = Array.from(new Set(items.map((i) => String(i.productId))));
    const productQuery = `*[_type == "miniStoreProduct" && _id in $ids]{ _id, store->{ _id } }`;
    const productRows = await sanityClient.fetch<any[]>(productQuery, { ids: productIds });
    const productToStoreId = new Map<string, string>();
    for (const row of productRows || []) {
      if (row?._id && row?.store?._id) productToStoreId.set(String(row._id), String(row.store._id));
    }

    const groups = new Map<string, typeof items>();
    for (const it of items) {
      const storeId = productToStoreId.get(String(it.productId)) || "unknown";
      const list = groups.get(storeId) || [];
      list.push(it);
      groups.set(storeId, list);
    }

    if (groups.has("unknown")) throw new Error("Some products are missing store info.");

    const customerName = address.customerName || user.displayName || "Customer";
    const customerEmail = user.email || "";
    if (!customerEmail) throw new Error("Missing customer email");

    for (const [storeId, storeItems] of groups.entries()) {
      const orderTotal = storeItems.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 1), 0);
      const orderId = `MS-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

      await sanityCreate("miniStoreOrder", {
        store: { _ref: storeId, _type: "reference" },
        buyer: { _ref: buyerDocId, _type: "reference" },
        products: storeItems.map((it) => ({
          _type: "object",
          product: { _ref: String(it.productId), _type: "reference" },
          quantity: Number(it.quantity || 1),
          size: it.selectedSize || "",
        })),
        total: orderTotal,
        status: "pending",
        paymentType: "cod",
        orderId,
        customerName,
        customerEmail,
        customerPhone: address.customerPhone,
        shippingAddress: address.shippingAddress,
        shippingCity: address.shippingCity,
        shippingState: address.shippingState,
        shippingPincode: address.shippingPincode,
        deliveryInstructions: address.deliveryInstructions || "",
        createdAt: new Date().toISOString(),
      });
    }

    await clear();
  }, [address, clear, hasItems, items, user]);

  const placeOrder = useCallback(async () => {
    if (placing) return;
    setPlacing(true);
    try {
      if (paymentMethod === "cod") {
        await placeCodOrder();
        router.push("/order-confirmation");
        return;
      }
      await startRazorpay();
    } catch (e: any) {
      showAlert("Could not place order", e?.message || "Please try again.");
    } finally {
      setPlacing(false);
    }
  }, [paymentMethod, placeCodOrder, placing, router, startRazorpay, alert]);

  if (authLoading || !user) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color={colors.icon} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Checkout</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: footerPaddingBottom + 80 }]}>
        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Delivery Address</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.rowBetween}>
              <View style={styles.row}>
                <IconSymbol name="location.fill" size={22} color={colors.icon} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>{address?.customerName || "No address saved"}</Text>
                  <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                    {address ? `${address.shippingAddress}, ${address.shippingCity} - ${address.shippingPincode}` : "Add address"}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => router.push("/add-address")}>
                <Text style={[styles.linkText, { color: colors.tint }]}>{address ? "Change" : "Add"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Method</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, padding: 0, overflow: 'hidden' }]}>
            <TouchableOpacity
              style={[styles.methodRow, paymentMethod === 'cod' && { backgroundColor: colors.tint + '10' }]}
              onPress={() => setPaymentMethod('cod')}
            >
              <View style={styles.row}>
                <IconSymbol name="arrow.left.arrow.right" size={22} color={colors.icon} />
                <Text style={[styles.cardTitle, { color: colors.text }]}>Cash on Delivery</Text>
              </View>
              <IconSymbol name={paymentMethod === 'cod' ? 'checkmark.circle.fill' : 'circle'} size={20} color={colors.tint} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.methodRow, paymentMethod === 'razorpay' && { backgroundColor: colors.tint + '10' }]}
              onPress={() => setPaymentMethod('razorpay')}
            >
              <View style={styles.row}>
                <IconSymbol name="creditcard.fill" size={22} color={colors.icon} />
                <Text style={[styles.cardTitle, { color: colors.text }]}>Online Payment</Text>
              </View>
              <IconSymbol name={paymentMethod === 'razorpay' ? 'checkmark.circle.fill' : 'circle'} size={20} color={colors.tint} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Items</Text>
          {items.map((item) => (
            <View key={item.itemId} style={[styles.itemRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>{item.title} x {item.quantity}</Text>
              <Text style={[styles.itemTotal, { color: colors.text }]}>₹{(Number(item.price) * Number(item.quantity)).toLocaleString()}</Text>
            </View>
          ))}
        </View>

        <CartSummary subtotal={subtotal} total={total} />
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.card, paddingBottom: footerPaddingBottom }]}>
        <View>
          <Text style={[styles.footerLabel, { color: colors.textSecondary }]}>Total</Text>
          <Text style={[styles.footerTotal, { color: colors.text }]}>₹{total.toLocaleString()}</Text>
        </View>
        <TouchableOpacity
          style={[styles.placeOrderButton, { backgroundColor: colors.tint }]}
          onPress={placeOrder}
          disabled={!hasItems || placing}
        >
          <ThemedText style={styles.placeOrderText}>{placing ? "Placing..." : "Place Order"}</ThemedText>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  headerPlaceholder: { width: 40 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 24 },
  sectionGroup: { gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600' },
  card: { padding: 16, borderRadius: 12, borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '600' },
  cardSubtitle: { fontSize: 13, marginTop: 4 },
  linkText: { fontSize: 14, fontWeight: '600' },
  methodRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1 },
  itemTitle: { fontSize: 14, flex: 1 },
  itemTotal: { fontSize: 14, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderTopWidth: 1 },
  footerLabel: { fontSize: 12, fontWeight: '600' },
  footerTotal: { fontSize: 20, fontWeight: '700' },
  placeOrderButton: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  placeOrderText: { color: '#fff', fontWeight: '700' },
});
