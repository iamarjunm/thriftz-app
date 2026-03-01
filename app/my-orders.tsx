import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { auth } from "@/lib/firebase";
import { sanityClient } from "@/lib/sanity";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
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
  const { alert } = useCustomAlert();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cancellation State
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
    setLoading(true);
    fetchOrders().finally(() => setLoading(false));
  }, [fetchOrders]);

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
      // Yes -> Show disclaimer
      setCancelStep(2);
    } else {
      // No -> Ask about payment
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
      // Patch original order status to cancelled and attach reason/answers
      await sanityClient.patch(cancellingOrder._id)
        .set({
          status: "cancelled",
          cancellationReason: cancelReason.trim() || undefined,
          cancellationIsDelivered: isDelivered ?? false,
          cancellationHasPaid: hasPaid ?? false,
          cancellationContactPhone: phoneInput.trim() || undefined
        })
        .commit();

      // Show success message
      alert(
        "Request Submitted",
        "Order cancellation requested. Transaction will be verified in 36-48 business hours."
      );

      closeCancelModal();
      // Refresh the list to reflect status change
      fetchOrders();

    } catch (err) {
      console.error(err);
      alert("Error", "Could not submit cancellation request. Please try again.");
    } finally {
      setSubmittingCancel(false);
    }
  };

  const renderCancelWarning = () => (
    <View style={styles.dialogContent}>
      <Text style={[styles.dialogText, { color: colors.text }]}>
        Has the product been delivered?
      </Text>
      <View style={styles.dialogButtons}>
        <TouchableOpacity
          style={[styles.btnOutline, { borderColor: colors.border }]}
          onPress={() => handleDeliveredAnswer(true)}
        >
          <Text style={{ color: colors.text, fontWeight: "600" }}>Yes</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btnPrimary, { backgroundColor: colors.tint }]}
          onPress={() => handleDeliveredAnswer(false)}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>No</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderDisclaimer = () => (
    <View style={styles.dialogContent}>
      <Text style={[styles.dialogText, { color: colors.text, textAlign: 'center', marginBottom: 20 }]}>
        We do not offer returns until the product was damaged from packaging.
      </Text>
      <TextInput
        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background, marginBottom: 16 }]}
        placeholder="Cancellation Reason (Optional)"
        placeholderTextColor={colors.textSecondary}
        value={cancelReason}
        onChangeText={setCancelReason}
        multiline
      />
      <TouchableOpacity
        style={[styles.btnDanger, { opacity: submittingCancel ? 0.6 : 1 }]}
        onPress={confirmCancellation}
        disabled={submittingCancel}
      >
        {submittingCancel ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={{ color: "#fff", fontWeight: "700" }}>Confirm cancellation request</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderPaymentQuestions = () => (
    <View style={styles.dialogContent}>
      {hasPaid === null ? (
        <>
          <Text style={[styles.dialogText, { color: colors.text }]}>
            Have you paid already?
          </Text>
          <View style={styles.dialogButtons}>
            <TouchableOpacity
              style={[styles.btnOutline, { borderColor: colors.border }]}
              onPress={() => handlePaidAnswer(true)}
            >
              <Text style={{ color: colors.text, fontWeight: "600" }}>Yes</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnPrimary, { backgroundColor: colors.tint }]}
              onPress={() => handlePaidAnswer(false)}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>No</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          <Text style={[styles.dialogLabel, { color: colors.text }]}>
            Please enter your phone number for contact and retrieval purposes:
          </Text>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background, marginBottom: 12 }]}
            placeholder="Phone Number"
            placeholderTextColor={colors.textSecondary}
            keyboardType="phone-pad"
            value={phoneInput}
            onChangeText={setPhoneInput}
          />
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
            placeholder="Cancellation Reason (Optional)"
            placeholderTextColor={colors.textSecondary}
            value={cancelReason}
            onChangeText={setCancelReason}
            multiline
          />
          <TouchableOpacity
            style={[styles.btnDanger, { opacity: (submittingCancel || phoneInput.length < 5) ? 0.6 : 1, marginTop: 16 }]}
            onPress={confirmCancellation}
            disabled={submittingCancel || phoneInput.length < 5}
          >
            {submittingCancel ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ color: "#fff", fontWeight: "700" }}>Confirm cancellation request</Text>
            )}
          </TouchableOpacity>
        </>
      )}
    </View>
  );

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
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          My Orders
        </Text>
        <View style={styles.headerPlaceholder} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.tint}
              colors={[colors.tint]}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {error ? (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: isDark ? colors.neutral : "#FEF2F2",
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.errorTitle, { color: colors.text }]}>
                Couldn’t load orders
              </Text>
              <Text style={[styles.errorText, { color: colors.textSecondary }]}>
                {error}
              </Text>
            </View>
          ) : null}

          {orders.length === 0 && !error ? (
            <View style={styles.center}>
              <IconSymbol name="bag.fill" size={52} color={colors.border} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No orders yet
              </Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Your mini-store purchases will appear here.
              </Text>
            </View>
          ) : (
            orders.map((o) => {
              const isCancellable = o.status !== "cancelled" && o.status !== "delivered";

              return (
                <View
                  key={o._id}
                  style={[
                    styles.card,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={[styles.orderId, { color: colors.text }]}>
                      {o.orderId}
                    </Text>
                    <Text style={[styles.status, { color: colors.tint }]}>
                      {String(o.status || "").toUpperCase()}
                    </Text>
                  </View>
                  <Text style={[styles.meta, { color: colors.textSecondary }]}>
                    {o.store?.name ? `Store: ${o.store.name}` : "Store order"}
                  </Text>
                  <Text style={[styles.meta, { color: colors.textSecondary }]}>
                    {o.paymentType
                      ? `Payment: ${o.paymentType.toUpperCase()}`
                      : ""}
                  </Text>

                  <View style={[styles.rowBetween, { marginTop: 6 }]}>
                    <Text style={[styles.total, { color: colors.text }]}>
                      ₹{Number(o.total || 0).toLocaleString("en-IN")}
                    </Text>

                    {isCancellable && (
                      <TouchableOpacity
                        style={styles.cancelBtnSmall}
                        onPress={() => openCancelModal(o)}
                      >
                        <Text style={styles.cancelBtnSmallTxt}>Cancel Order</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                </View>
              )
            })
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      )}

      {/* Cancellation Flow Modal */}
      <Modal visible={!!cancellingOrder} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Cancel Order</Text>
              <TouchableOpacity onPress={closeCancelModal} disabled={submittingCancel}>
                <IconSymbol name="bolt.fill" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {cancelStep === 1 && renderCancelWarning()}
            {cancelStep === 2 && renderDisclaimer()}
            {cancelStep === 3 && renderPaymentQuestions()}
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  headerTitle: { fontSize: 20, fontWeight: "700" },
  headerPlaceholder: { width: 40 },
  content: { padding: 16, gap: 12 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 10,
  },
  card: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 6 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  orderId: { fontSize: 14, fontWeight: "800" },
  status: { fontSize: 12, fontWeight: "900" },
  meta: { fontSize: 12 },
  total: { fontSize: 16, fontWeight: "900" },
  emptyTitle: { fontSize: 18, fontWeight: "800", marginTop: 6 },
  emptyText: { fontSize: 13, textAlign: "center" },
  errorTitle: { fontSize: 16, fontWeight: "800" },
  errorText: { fontSize: 13 },
  cancelBtnSmall: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  cancelBtnSmallTxt: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '700',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderRadius: 16,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  dialogContent: {
    gap: 16,
  },
  dialogText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  dialogLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  dialogButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginTop: 8,
  },
  btnOutline: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
  },
  btnPrimary: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
  },
  btnDanger: {
    backgroundColor: '#DC2626',
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
});
