import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { auth } from "@/lib/firebase";
import { sanityClient } from "@/lib/sanity";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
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
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
            orders.map((o) => (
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
                <Text style={[styles.total, { color: colors.text }]}>
                  ₹{Number(o.total || 0).toLocaleString("en-IN")}
                </Text>
              </View>
            ))
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      )}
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
  total: { fontSize: 16, fontWeight: "900", marginTop: 6 },
  emptyTitle: { fontSize: 18, fontWeight: "800", marginTop: 6 },
  emptyText: { fontSize: 13, textAlign: "center" },
  errorTitle: { fontSize: 16, fontWeight: "800" },
  errorText: { fontSize: 13 },
});
