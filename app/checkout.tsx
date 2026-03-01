import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { CartSummary } from "@/components/cart/CartSummary";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCart } from "@/contexts/CartContext";
import { useTheme } from "@/contexts/ThemeContext";
import { auth } from "@/lib/firebase";
import { sanityClient } from "@/lib/sanity";
import { useFocusEffect } from "@react-navigation/native";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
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

  const created = await sanityClient.create({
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
  const { alert } = useCustomAlert();
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  console.log("Insets available:", insets); // Debug log to help TypeScript
  const { cart, clear } = useCart();
  const [address, setAddress] = useState<ShippingAddress | null>(null);
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "razorpay">("cod");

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
    loadAddress();
  }, [loadAddress]);

  useFocusEffect(
    useCallback(() => {
      loadAddress();
    }, [loadAddress]),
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
  const serviceFee = 0; // Removed service fee
  const delivery = 0; // Removed delivery fee
  const total = subtotal; // Only subtotal now
  const footerPaddingBottom = Math.max(insets.bottom, 12); // Bottom padding for footer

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
    const user = auth.currentUser;
    if (!user) throw new Error("Not authenticated");
    if (!address) throw new Error("Please add a delivery address");
    if (!hasItems) throw new Error("Your cart is empty");
    if (total <= 0) throw new Error("Order total must be greater than 0");

    const order = await createRazorpayOrder(total);

    // Get Razorpay key from app config
    const razorpayKey = Constants.expoConfig?.extra?.razorpayKeyId as string;
    if (!razorpayKey) throw new Error("Razorpay key not configured");

    try {
      // Dynamic import to avoid module loading issues
      const RazorpayCheckout = (await import("react-native-razorpay")).default;

      if (!RazorpayCheckout) {
        throw new Error(
          "Razorpay module not available. Please restart the app.",
        );
      }

      const rawContact = String(address.customerPhone || "");
      const digitsOnly = rawContact.replace(/\D/g, "");
      const sanitizedContact = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : "";

      const options = {
        key: razorpayKey,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency || "INR",
        name: user.displayName || address.customerName || "Customer",
        email: user.email || "",
        contact: sanitizedContact || undefined,
        description: `Order #${order.id}`,
        prefill: {
          name: user.displayName || address.customerName || "Customer",
          email: user.email || "",
          contact: sanitizedContact || undefined,
        },
        notes: {
          userId: user.uid,
          address: address.shippingAddress,
          city: address.shippingCity,
          state: address.shippingState,
          pincode: address.shippingPincode,
        },
        theme: {
          color: "#7C3AED",
        },
      };

      console.log("🔸 Opening Razorpay modal with options:", options);

      return new Promise((resolve, reject) => {
        RazorpayCheckout.open(options)
          .then((data: any) => {
            console.log("🔸 Razorpay response:", data);

            // Navigate to payment callback with response data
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
            console.error("🔸 Razorpay error:", error);
            const reason = error?.error?.reason || error?.reason;
            if (reason === "payment_cancelled" || error.code === "E_CANCELLED") {
              reject(new Error("Payment cancelled by user"));
              return;
            }

            const description =
              error?.error?.description || error?.description || error?.message || "Unknown error";
            const code = error?.error?.code || error?.code;
            const detailReason = error?.error?.reason || error?.reason;
            const details = [
              code ? `Code: ${code}` : null,
              detailReason ? `Reason: ${detailReason}` : null,
            ]
              .filter(Boolean)
              .join("\n");

            reject(new Error(details ? `${description}\n${details}` : description));
          });
      });
    } catch (error: any) {
      console.error("🔸 Razorpay setup error:", error);
      throw error;
    }
  }, [address, createRazorpayOrder, hasItems, router, total]);

  const placeCodOrder = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) throw new Error("Not authenticated");
    if (!address) throw new Error("Please add a delivery address");
    if (!hasItems) throw new Error("Your cart is empty");

    const uid = await getUid();
    const buyerDocId = await ensureUserProfileDocId(uid);

    // Fetch product store refs for grouping
    const productIds = Array.from(
      new Set(items.map((i) => String(i.productId))),
    );
    const productQuery = `*[_type == "miniStoreProduct" && _id in $ids]{
      _id,
      store->{ _id }
    }`;
    const productRows = await sanityClient.fetch<any[]>(productQuery, {
      ids: productIds,
    });
    const productToStoreId = new Map<string, string>();
    for (const row of productRows || []) {
      if (row?._id && row?.store?._id)
        productToStoreId.set(String(row._id), String(row.store._id));
    }

    const groups = new Map<string, typeof items>();
    for (const it of items) {
      const storeId = productToStoreId.get(String(it.productId)) || "unknown";
      const list = groups.get(storeId) || [];
      list.push(it);
      groups.set(storeId, list);
    }

    if (groups.has("unknown")) {
      throw new Error(
        "Some products are missing store info. Please try again.",
      );
    }

    const customerName = address.customerName || user.displayName || "Customer";
    const customerEmail = user.email || "";
    if (!customerEmail) throw new Error("Missing customer email");

    const createdIds: string[] = [];
    for (const [storeId, storeItems] of groups.entries()) {
      const orderTotal = storeItems.reduce(
        (sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 1),
        0,
      );
      const orderId = `MS-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

      const doc = await sanityClient.create({
        _type: "miniStoreOrder",
        store: { _type: "reference", _ref: storeId },
        buyer: { _type: "reference", _ref: buyerDocId },
        products: storeItems.map((it) => ({
          _type: "object",
          product: { _type: "reference", _ref: String(it.productId) },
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
      createdIds.push(doc._id);
    }

    await clear();
    return createdIds;
  }, [address, clear, hasItems, items]);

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
      alert("Could not place order", e?.message || "Please try again.");
    } finally {
      setPlacing(false);
    }
  }, [paymentMethod, placeCodOrder, placing, router, startRazorpay]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border, backgroundColor: colors.card },
        ]}
      >
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.background }]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.icon} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Checkout
        </Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: footerPaddingBottom + 64 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Delivery Address
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.rowBetween}>
              <View style={styles.row}>
                <IconSymbol
                  name="location.fill"
                  size={22}
                  color={colors.icon}
                />
                <View>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    {address?.customerName
                      ? address.customerName
                      : "No address saved"}
                  </Text>
                  <Text
                    style={[
                      styles.cardSubtitle,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {address
                      ? `${address.shippingAddress}, ${address.shippingCity} - ${address.shippingPincode}`
                      : "Add your delivery address to continue"}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => {
                  router.push("/add-address");
                }}
              >
                <Text style={[styles.linkText, { color: colors.tint }]}>
                  {address ? "Change" : "Add"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Payment Method
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.methodRow,
                {
                  borderColor: colors.border,
                  backgroundColor:
                    paymentMethod === "cod"
                      ? `${colors.tint}15`
                      : "transparent",
                },
              ]}
              onPress={() => setPaymentMethod("cod")}
            >
              <View style={styles.row}>
                <IconSymbol
                  name="arrow.left.arrow.right"
                  size={22}
                  color={colors.icon}
                />
                <View>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    Cash on Delivery
                  </Text>
                  <Text
                    style={[
                      styles.cardSubtitle,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Pay when you receive your order
                  </Text>
                </View>
              </View>
              <IconSymbol
                name={
                  paymentMethod === "cod" ? "checkmark.circle" : "chevron.right"
                }
                size={18}
                color={colors.tint}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.methodRow,
                {
                  borderColor: colors.border,
                  backgroundColor:
                    paymentMethod === "razorpay"
                      ? `${colors.tint}15`
                      : "transparent",
                },
              ]}
              onPress={() => setPaymentMethod("razorpay")}
            >
              <View style={styles.row}>
                <IconSymbol
                  name="creditcard.fill"
                  size={22}
                  color={colors.icon}
                />
                <View>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    Razorpay
                  </Text>
                  <Text
                    style={[
                      styles.cardSubtitle,
                      { color: colors.textSecondary },
                    ]}
                  >
                    UPI / Card / Netbanking
                  </Text>
                </View>
              </View>
              <IconSymbol
                name={
                  paymentMethod === "razorpay"
                    ? "checkmark.circle"
                    : "chevron.right"
                }
                size={18}
                color={colors.tint}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Order Items
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {items.map((item) => (
              <View
                key={item.itemId}
                style={[styles.itemRow, { borderBottomColor: colors.border }]}
              >
                <View style={styles.row}>
                  <View
                    style={[styles.itemBadge, { backgroundColor: colors.tint }]}
                  >
                    <Text style={styles.itemBadgeText}>{item.quantity}</Text>
                  </View>
                  <View style={styles.itemInfo}>
                    <Text
                      style={[styles.itemTitle, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.itemSubtitle,
                        { color: colors.textSecondary },
                      ]}
                    >
                      ₹{Number(item.price || 0).toLocaleString("en-IN")}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.itemTotal, { color: colors.text }]}>
                  ₹
                  {(
                    Number(item.price || 0) * Number(item.quantity || 1)
                  ).toLocaleString("en-IN")}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <CartSummary subtotal={subtotal} total={total} />
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            borderTopColor: colors.border,
            backgroundColor: colors.card,
            paddingBottom: footerPaddingBottom,
          },
        ]}
      >
        <View>
          <Text style={[styles.footerLabel, { color: colors.textSecondary }]}>
            Payable Amount
          </Text>
          <Text style={[styles.footerTotal, { color: colors.text }]}>
            ₹{total.toLocaleString("en-IN")}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.placeOrderButton, { backgroundColor: colors.tint }]}
          onPress={() => {
            if (!hasItems) return;
            placeOrder();
          }}
          disabled={!hasItems || placing}
        >
          <ThemedText style={styles.placeOrderText}>
            {placing ? "Processing..." : "Place Order"}
          </ThemedText>
          <IconSymbol name="chevron.right" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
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
    gap: 20,
    paddingBottom: 76, // Temporary hardcoded value (Math.max(insets.bottom, 12) + 64)
  },
  sectionGroup: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    width: "100%",
    alignSelf: "stretch",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  cardSubtitle: {
    fontSize: 13,
    lineHeight: 18,
    flexWrap: "wrap",
  },
  linkText: {
    fontSize: 13,
    fontWeight: "600",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    flexWrap: "wrap",
  },
  itemBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 4,
  },
  itemBadgeText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
    minWidth: 0,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: "600",
    flexWrap: "wrap",
    paddingRight: 8,
  },
  itemSubtitle: {
    fontSize: 13,
    marginTop: 2,
    flexWrap: "wrap",
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: "700",
    minWidth: 80,
    textAlign: "right",
    flexShrink: 0,
  },
  methodRow: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  footerLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.8,
  },
  footerTotal: {
    fontSize: 20,
    fontWeight: "800",
    marginTop: 4,
  },
  placeOrderButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  placeOrderText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
