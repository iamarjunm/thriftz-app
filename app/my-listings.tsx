import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { useTheme } from "@/contexts/ThemeContext";
import { sanityClient } from "@/lib/sanity";
import { useFocusEffect } from "@react-navigation/native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Listing = {
  _id: string;
  title: string;
  listingType: "sell" | "lend";
  price?: number;
  rentalRate?: { amount?: number; duration?: string };
  isAvailable?: boolean;
  imageUrl?: string | null;
  createdAt?: string;
  approvalStatus?: "pending" | "approved" | "rejected";
};

export default function MyListingsScreen() {
  const { user, loading: authLoading } = useAuth();
  const alert = useCustomAlert().alert;
  const router = useRouter();
  const { colors } = useTheme();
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

  const [items, setItems] = useState<Listing[]>([]);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchListings = useCallback(async () => {
    if (!user?.uid) {
      setItems([]);
      setProfileImageUrl(null);
      return;
    }

    const uid = String(user.uid);
    const query = `*[_type == "productListing" && seller->uid == $uid] | order(createdAt desc) {
      _id,
      title,
      listingType,
      price,
      rentalRate,
      isAvailable,
      createdAt,
      approvalStatus,
      "imageUrl": images[0].asset->url
    }`;

    const profileQuery = `*[_type == "userProfile" && uid == $uid][0]{ "profileImageUrl": profileImage.asset->url }`;

    const [listings, profile] = await Promise.all([
      sanityClient.fetch<Listing[]>(query, { uid }),
      sanityClient.fetch<{ profileImageUrl?: string }>(profileQuery, { uid }),
    ]);

    setItems(Array.isArray(listings) ? listings : []);
    setProfileImageUrl(profile?.profileImageUrl || null);
  }, [user?.uid]);

  useEffect(() => {
    if (user) {
      setLoading(true);
      fetchListings().finally(() => setLoading(false));
    }
  }, [fetchListings, user]);

  useFocusEffect(
    useCallback(() => {
      if (user) {
        fetchListings().catch(() => { });
      }
    }, [fetchListings, user]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchListings();
    setRefreshing(false);
  }, [fetchListings]);

  const deleteListing = useCallback(async (listing: Listing) => {
    alert(
      "Delete Listing",
      "Are you sure you want to delete this listing?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await sanityClient.delete(listing._id);
              setItems((prev) =>
                prev.filter((item) => item._id !== listing._id),
              );
            } catch (e: any) {
              alert("Failed", e?.message || "Could not delete listing");
            }
          },
        },
      ],
    );
  }, [alert]);

  const navigateToMarket = useCallback(
    (listing: Listing) => {
      router.push(`/buy-lend?listing=${listing._id}`);
    },
    [router],
  );

  if (authLoading || !user) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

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
          My Listings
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
          {items.length === 0 ? (
            <View style={styles.center}>
              <IconSymbol name="tag.fill" size={52} color={colors.border} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No listings yet
              </Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Create a listing from the Buy/Lend tab.
              </Text>
            </View>
          ) : (
            items.map((it) => {
              const isSell = it.listingType === "sell";
              const price = isSell ? it.price : it.rentalRate?.amount;
              const suffix = isSell ? "" : `/${it.rentalRate?.duration || ""}`;
              const approvalLabel =
                it.approvalStatus === "approved"
                  ? "Approved"
                  : it.approvalStatus === "rejected"
                    ? "Rejected"
                    : "Pending review";
              const approvalColor =
                it.approvalStatus === "approved"
                  ? colors.success
                  : it.approvalStatus === "rejected"
                    ? colors.danger
                    : colors.textSecondary;
              return (
                <View
                  key={it._id}
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <TouchableOpacity
                    style={{ flex: 1, marginRight: 12 }}
                    onPress={() => navigateToMarket(it)}
                  >
                    <View style={styles.rowWithAvatar}>
                      {profileImageUrl ? (
                        <Image
                          source={{ uri: profileImageUrl }}
                          style={styles.avatar}
                        />
                      ) : (
                        <View
                          style={[
                            styles.avatarPlaceholder,
                            { backgroundColor: colors.neutral },
                          ]}
                        >
                          <IconSymbol
                            name="person.fill"
                            size={14}
                            color={colors.border}
                          />
                        </View>
                      )}
                      <Text
                        style={[styles.title, { color: colors.text }]}
                        numberOfLines={2}
                      >
                        {it.title}
                      </Text>
                    </View>
                    <Text
                      style={[styles.meta, { color: colors.textSecondary }]}
                    >
                      {isSell ? "For Sale" : "For Rent"} • ₹
                      {Number(price || 0).toLocaleString("en-IN")}
                      {suffix}
                    </Text>
                    <Text
                      style={[
                        styles.meta,
                        {
                          color: it.isAvailable
                            ? colors.success
                            : colors.danger,
                        },
                      ]}
                    >
                      {it.isAvailable ? "Available" : "Unavailable"}
                    </Text>
                    <Text style={[styles.meta, { color: approvalColor }]}>
                      {approvalLabel}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.deleteButton,
                      { backgroundColor: colors.danger },
                    ]}
                    onPress={() => deleteListing(it)}
                  >
                    <IconSymbol name="trash.fill" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              );
            })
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
  emptyTitle: { fontSize: 18, fontWeight: "800" },
  emptyText: { fontSize: 13, textAlign: "center" },
  card: { borderWidth: 1, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center' },
  rowWithAvatar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  avatar: { width: 24, height: 24, borderRadius: 12 },
  avatarPlaceholder: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 16, fontWeight: "600", flex: 1 },
  meta: { fontSize: 13, marginBottom: 2 },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
