import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCart } from "@/contexts/CartContext";
import { useTheme } from "@/contexts/ThemeContext";
import { auth } from "@/lib/firebase";
import { sanityClient } from "@/lib/sanity";
import Constants from "expo-constants";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ShippingAddress = {
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  deliveryInstructions?: string;
};

function getApiBaseUrl() {
  const url = Constants.expoConfig?.extra?.apiUrl;
  if (!url || typeof url !== "string") return null;
  return url.replace(/\/$/, "");
}

async function getIdToken() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  return await user.getIdToken();
}

async function getUid() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  return String(user.uid);
}

async function ensureUserProfileDocId(uid: string) {
  const existing = await sanityClient.fetch<{ _id: string } | null>(
    `*[_type == \"userProfile\" && uid == $uid][0]{ _id }`,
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

export default function PaymentCallbackScreen() {
  const { alert } = useCustomAlert();
  const router = useRouter();
  const { colors } = useTheme();
  const { cart, clear } = useCart();

  const params = useLocalSearchParams<{
    razorpay_payment_id?: string;
    razorpay_order_id?: string;
    razorpay_signature?: string;
    cashfree_order_id?: string;
    cashfree_status?: string;
    payment_gateway?: string;
    cancelled?: string;
    error?: string;
  }>();

  const [status, setStatus] = useState<"processing" | "success" | "failed">(
    "processing",
  );
  const [message, setMessage] = useState<string>("Verifying payment...");

  const items = useMemo(() => cart.items || [], [cart.items]);

  const verifyAndCreateOrder = useCallback(async () => {
    try {
      if (params.cancelled === "1") {
        setStatus("failed");
        setMessage("Payment cancelled.");
        return;
      }
      if (params.error) {
        setStatus("failed");
        setMessage("Payment failed to start.");
        return;
      }

      const baseUrl = getApiBaseUrl();
      if (!baseUrl) throw new Error("API URL not configured");
      const token = await getIdToken();

      // Determine payment gateway and verify
      let paymentVerified = false;
      let paymentOrderId = '';
      let paymentId = '';
      let gateway = '';

      if (params.payment_gateway === 'cashfree' || params.cashfree_order_id) {
        // Cashfree payment verification
        if (!params.cashfree_order_id) {
          setStatus("failed");
          setMessage("Missing Cashfree order details.");
          return;
        }

        const verifyRes = await fetch(`${baseUrl}/api/payment/verify-payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            orderId: params.cashfree_order_id,
          }),
        });
        const verifyJson = await verifyRes.json().catch(() => null);
        if (!verifyRes.ok || !verifyJson?.verified) {
          throw new Error(
            verifyJson?.error ||
              `Cashfree payment verification failed (${verifyRes.status})`,
          );
        }

        paymentVerified = true;
        paymentOrderId = params.cashfree_order_id;
        paymentId = verifyJson.paymentId || '';
        gateway = 'cashfree';
      } else if (params.razorpay_order_id) {
        // Razorpay payment verification
        if (
          !params.razorpay_order_id ||
          !params.razorpay_payment_id ||
          !params.razorpay_signature
        ) {
          setStatus("failed");
          setMessage("Missing Razorpay payment details.");
          return;
        }

        const verifyRes = await fetch(`${baseUrl}/razorpay/verify-payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            razorpay_order_id: params.razorpay_order_id,
            razorpay_payment_id: params.razorpay_payment_id,
            razorpay_signature: params.razorpay_signature,
          }),
        });
        const verifyJson = await verifyRes.json().catch(() => null);
        if (!verifyRes.ok || !verifyJson?.verified) {
          throw new Error(
            verifyJson?.error ||
              `Razorpay payment verification failed (${verifyRes.status})`,
          );
        }

        paymentVerified = true;
        paymentOrderId = params.razorpay_order_id;
        paymentId = params.razorpay_payment_id;
        gateway = 'razorpay';
      } else {
        setStatus("failed");
        setMessage("No payment details provided.");
        return;
      }

      if (!paymentVerified) {
        throw new Error("Payment verification failed");
      }

      // Create miniStoreOrder docs in Sanity (group by store)
      const user = auth.currentUser;
      if (!user) throw new Error("Not authenticated");

      const uid = await getUid();
      const buyerDocId = await ensureUserProfileDocId(uid);
      const profile = await sanityClient.getDocument<any>(buyerDocId);
      const a = profile?.defaultShipping;
      if (!a) throw new Error("Please add a delivery address");

      const address: ShippingAddress = {
        customerName: String(a.customerName || ""),
        customerPhone: String(a.customerPhone || ""),
        shippingAddress: String(a.shippingAddress || ""),
        shippingCity: String(a.shippingCity || ""),
        shippingState: String(a.shippingState || ""),
        shippingPincode: String(a.shippingPincode || ""),
        deliveryInstructions: String(a.deliveryInstructions || ""),
      };

      if (!items.length) throw new Error("Cart is empty");

      const productIds = Array.from(
        new Set(items.map((i) => String(i.productId))),
      );
      const productQuery = `*[_type == \"miniStoreProduct\" && _id in $ids]{ _id, store->{ _id } }`;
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
      if (groups.has("unknown"))
        throw new Error("Some products are missing store info");

      const customerName =
        address.customerName || user.displayName || "Customer";
      const customerEmail = user.email || "";
      if (!customerEmail) throw new Error("Missing customer email");

      for (const [storeId, storeItems] of groups.entries()) {
        const orderTotal = storeItems.reduce(
          (sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 1),
          0,
        );
        const orderId = `MS-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
        
        const orderDoc: any = {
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
          paymentType: "prepaid",
          orderId,
          paymentGateway: gateway,
          customerName,
          customerEmail,
          customerPhone: address.customerPhone,
          shippingAddress: address.shippingAddress,
          shippingCity: address.shippingCity,
          shippingState: address.shippingState,
          shippingPincode: address.shippingPincode,
          deliveryInstructions: address.deliveryInstructions || "",
          createdAt: new Date().toISOString(),
        };

        // Add gateway-specific fields
        if (gateway === 'razorpay') {
          orderDoc.razorpayOrderId = paymentOrderId;
          orderDoc.razorpayPaymentId = paymentId;
        } else if (gateway === 'cashfree') {
          orderDoc.cashfreeOrderId = paymentOrderId;
          orderDoc.cashfreePaymentId = paymentId;
        }

        await sanityClient.create(orderDoc);
      }

      await clear();
      setStatus("success");
      setMessage("Payment successful!");

      setTimeout(() => {
        router.replace("/order-confirmation");
      }, 800);
    } catch (e: any) {
      setStatus("failed");
      setMessage(e?.message || "Payment failed");
    }
  }, [clear, items, params, router]);

  useEffect(() => {
    verifyAndCreateOrder();
  }, [verifyAndCreateOrder]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.content}>
        {status === "processing" ? (
          <ActivityIndicator size="large" color={colors.tint} />
        ) : (
          <View
            style={[
              styles.iconWrapper,
              {
                backgroundColor:
                  status === "success" ? colors.tint : colors.danger,
              },
            ]}
          >
            <IconSymbol
              name={
                status === "success"
                  ? "checkmark.circle"
                  : "exclamationmark.bubble.fill"
              }
              size={40}
              color="#FFFFFF"
            />
          </View>
        )}
        <ThemedText style={[styles.title, { color: colors.text }]}>
          Payment
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
          {message}
        </ThemedText>

        {status === "failed" ? (
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.tint }]}
            onPress={() => {
              alert(
                "Payment not completed",
                "You can try again from checkout.",
              );
              router.replace("/checkout");
            }}
          >
            <ThemedText style={styles.buttonText}>Back to Checkout</ThemedText>
          </TouchableOpacity>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 16,
  },
  iconWrapper: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 22, fontWeight: "900" },
  subtitle: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  button: {
    marginTop: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 16,
  },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
});
