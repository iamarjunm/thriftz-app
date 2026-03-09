import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { useTheme } from "@/contexts/ThemeContext";
import { auth } from "@/lib/firebase";
import { sanityClient, sanityPatch } from "@/lib/sanity";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Order = {
  _id: string;
  createdAt?: string;
  orderId: string;
  total: number;
  status: string;
  paymentType?: string;
  store?: { name?: string };
};

async function getUid() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  return String(user.uid);
}

export default function MyOrdersScreen() {
  const { user, loading: authLoading } = useAuth();
  const alert = useCustomAlert().alert;
  const router = useRouter();
  const { colors, isDark } = useTheme();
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

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null);
  const [cancelStep, setCancelStep] = useState<1 | 2 | 3>(1);
  const [isDelivered, setIsDelivered] = useState<boolean | null>(null);
  const [hasPaid, setHasPaid] = useState<boolean | null>(null);
  const [phoneInput, setPhoneInput] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [submittingCancel, setSubmittingCancel] = useState(false);

  const fetchOrders = useCallback(async () => {
    setError(null);
    try {
      const uid = await getUid();
      const query = `*[_type == "miniStoreOrder" && buyer->uid == $uid] | order(createdAt desc) {
        _id,
        createdAt,
        orderId,
        total,
        status,
        paymentType,
        store->{ name }
      }`;
      const data = await sanityClient.fetch<Order[]>(query, { uid });
      setOrders(data || []);
    } catch (e: any) {
      setError(e?.message || "Failed to load orders");
      setOrders([]);
    }
  }, []);

  useEffect(() => {
    if (user) {
      setLoading(true);
      fetchOrders().finally(() => setLoading(false));
    }
  }, [fetchOrders, user]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  }, [fetchOrders]);

  const openCancelModal = (order: Order) => {
    setCancellingOrder(order);
    setCancelStep(1);
    setIsDelivered(null);
    setHasPaid(null);
    setPhoneInput("");
    setCancelReason("");
  };

  const closeCancelModal = () => {
    setCancellingOrder(null);
  };

  const handleDeliveredAnswer = (delivered: boolean) => {
    setIsDelivered(delivered);
    if (delivered) {
      setCancelStep(2);
    } else {
      setCancelStep(3);
    }
  };

  const handlePaidAnswer = (paid: boolean) => {
    setHasPaid(paid);
  };

  const confirmCancellation = async () => {
    if (!cancellingOrder) return;
    setSubmittingCancel(true);

    try {
      await sanityPatch(cancellingOrder._id, {
        status: "cancelled",
        cancellationReason: cancelReason.trim() || undefined,
        cancellationIsDelivered: isDelivered ?? false,
        cancellationHasPaid: hasPaid ?? false,
        cancellationContactPhone: phoneInput.trim() || undefined
      });

      alert(
        "Request Submitted",
        "Order cancellation requested. Transaction will be verified in 36-48 business hours."
      );

      closeCancelModal();
      fetchOrders();
    } catch (err) {
      console.error(err);
      alert("Error", "Could not submit cancellation request. Please try again.");
    } finally {
      setSubmittingCancel(false);
    }
  };

  if (authLoading || !user) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>My Orders</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
          showsVerticalScrollIndicator={false}
        >
          {error && (
            <View style={[styles.card, { backgroundColor: isDark ? colors.neutral : "#FEF2F2", borderColor: colors.border }]}>
              <Text style={[styles.errorTitle, { color: colors.text }]}>Couldn’t load orders</Text>
              <Text style={[styles.errorText, { color: colors.textSecondary }]}>{error}</Text>
            </View>
          )}

          {orders.length === 0 && !error ? (
            <View style={styles.center}>
              <IconSymbol name="bag.fill" size={52} color={colors.border} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No orders yet</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Your purchases will appear here.</Text>
            </View>
          ) : (
            orders.map((o) => (
              <View key={o._id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.orderId, { color: colors.text }]}>{o.orderId}</Text>
                  <Text style={[styles.status, { color: colors.tint }]}>{String(o.status || "").toUpperCase()}</Text>
                </View>
                <Text style={[styles.meta, { color: colors.textSecondary }]}>{o.store?.name || "Store order"}</Text>
                <View style={[styles.rowBetween, { marginTop: 6 }]}>
                  <Text style={[styles.total, { color: colors.text }]}>₹{Number(o.total || 0).toLocaleString("en-IN")}</Text>
                  {o.status !== "cancelled" && o.status !== "delivered" && (
                    <TouchableOpacity style={styles.cancelBtnSmall} onPress={() => openCancelModal(o)}>
                      <Text style={styles.cancelBtnSmallTxt}>Cancel</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      <Modal visible={!!cancellingOrder} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Cancel Order</Text>
            {cancelStep === 1 && (
              <View style={styles.dialogContent}>
                <Text style={[styles.dialogText, { color: colors.text }]}>Has the product been delivered?</Text>
                <View style={styles.dialogButtons}>
                  <TouchableOpacity style={[styles.btnOutline, { borderColor: colors.border }]} onPress={() => handleDeliveredAnswer(true)}><Text style={{ color: colors.text }}>Yes</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.btnPrimary, { backgroundColor: colors.tint }]} onPress={() => handleDeliveredAnswer(false)}><Text style={{ color: '#fff' }}>No</Text></TouchableOpacity>
                </View>
              </View>
            )}
            {cancelStep === 2 && (
              <View style={styles.dialogContent}>
                <Text style={[styles.dialogText, { color: colors.text }]}>We do not offer returns unless damaged.</Text>
                <TouchableOpacity style={styles.btnDanger} onPress={confirmCancellation}><Text style={{ color: '#fff' }}>Confirm</Text></TouchableOpacity>
                <TouchableOpacity onPress={closeCancelModal}><Text style={{ color: colors.textSecondary, textAlign: 'center', marginTop: 8 }}>Close</Text></TouchableOpacity>
              </View>
            )}
            {cancelStep === 3 && (
              <View style={styles.dialogContent}>
                <Text style={[styles.dialogText, { color: colors.text }]}>Have you paid already?</Text>
                <View style={styles.dialogButtons}>
                  <TouchableOpacity style={[styles.btnOutline, { borderColor: colors.border }]} onPress={() => { setHasPaid(true); confirmCancellation(); }}><Text style={{ color: colors.text }}>Yes</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.btnPrimary, { backgroundColor: colors.tint }]} onPress={() => { setHasPaid(false); confirmCancellation(); }}><Text style={{ color: '#fff' }}>No</Text></TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  headerPlaceholder: { width: 40 },
  content: { padding: 16, gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1, gap: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderId: { fontSize: 14, fontWeight: '700' },
  status: { fontSize: 12, fontWeight: '800' },
  meta: { fontSize: 12 },
  total: { fontSize: 16, fontWeight: '700' },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginTop: 8 },
  emptyText: { fontSize: 14, textAlign: 'center' },
  errorTitle: { fontSize: 16, fontWeight: '700' },
  errorText: { fontSize: 14 },
  cancelBtnSmall: { paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#FEE2E2', borderRadius: 6 },
  cancelBtnSmallTxt: { color: '#DC2626', fontSize: 12, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalBox: { padding: 24, borderRadius: 16, borderWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  dialogContent: { gap: 16 },
  dialogText: { fontSize: 15, textAlign: 'center' },
  dialogButtons: { flexDirection: 'row', gap: 12 },
  btnOutline: { flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, alignItems: 'center' },
  btnPrimary: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center' },
  btnDanger: { padding: 14, borderRadius: 8, backgroundColor: '#DC2626', alignItems: 'center' },
});
