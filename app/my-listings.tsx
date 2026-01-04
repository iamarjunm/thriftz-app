import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { sanityClient } from '@/lib/sanity';
import { useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Listing = {
  _id: string;
  title: string;
  listingType: 'sell' | 'lend';
  price?: number;
  rentalRate?: { amount?: number; duration?: string };
  isAvailable?: boolean;
  imageUrl?: string | null;
  createdAt?: string;
};

export default function MyListingsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();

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
    setLoading(true);
    fetchListings().finally(() => setLoading(false));
  }, [fetchListings]);

  useFocusEffect(
    useCallback(() => {
      fetchListings().catch(() => {});
    }, [fetchListings])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchListings();
    setRefreshing(false);
  }, [fetchListings]);

  const toggleAvailability = useCallback(async (listing: Listing) => {
    try {
      const next = !listing.isAvailable;
      await sanityClient
        .patch(listing._id)
        .set({ isAvailable: next, updatedAt: new Date().toISOString() })
        .commit();
      setItems((prev) => prev.map((it) => (it._id === listing._id ? { ...it, isAvailable: next } : it)));
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Could not update listing');
    }
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}> 
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.background }]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>My Listings</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} colors={[colors.tint]} />}
          showsVerticalScrollIndicator={false}
        >
          {!user ? (
            <View style={styles.center}>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>Sign in to view listings</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Your product listings will appear here.</Text>
            </View>
          ) : items.length === 0 ? (
            <View style={styles.center}>
              <IconSymbol name="tag.fill" size={52} color={colors.border} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No listings yet</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Create a listing from the Buy/Lend tab.</Text>
            </View>
          ) : (
            items.map((it) => {
              const isSell = it.listingType === 'sell';
              const price = isSell ? it.price : it.rentalRate?.amount;
              const suffix = isSell ? '' : `/${it.rentalRate?.duration || ''}`;
              return (
                <View key={it._id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1, marginRight: 12 }}>
                      <View style={styles.rowWithAvatar}>
                        {profileImageUrl ? (
                          <Image source={{ uri: profileImageUrl }} style={styles.avatar} />
                        ) : (
                          <View style={[styles.avatarPlaceholder, { backgroundColor: colors.neutral }]}>
                            <IconSymbol name="person.fill" size={14} color={colors.border} />
                          </View>
                        )}
                        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>{it.title}</Text>
                      </View>
                      <Text style={[styles.meta, { color: colors.textSecondary }]}>
                        {isSell ? 'For Sale' : 'For Rent'} • ₹{Number(price || 0).toLocaleString('en-IN')}{suffix}
                      </Text>
                      <Text style={[styles.meta, { color: it.isAvailable ? colors.success : colors.danger }]}>
                        {it.isAvailable ? 'Available' : 'Unavailable'}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[styles.pill, { backgroundColor: `${colors.tint}15`, borderColor: colors.border }]}
                      onPress={() => toggleAvailability(it)}
                    >
                      <Text style={[styles.pillText, { color: colors.tint }]}>{it.isAvailable ? 'Mark Unavailable' : 'Mark Available'}</Text>
                    </TouchableOpacity>
                  </View>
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
  headerTitle: { fontSize: 20, fontWeight: '700' },
  headerPlaceholder: { width: 40 },
  content: { padding: 16, gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '800' },
  emptyText: { fontSize: 13, textAlign: 'center' },
  card: { borderWidth: 1, borderRadius: 16, padding: 14 },
  rowBetween: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  rowWithAvatar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  avatar: { width: 24, height: 24, borderRadius: 12 },
  avatarPlaceholder: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 14, fontWeight: '800' },
  meta: { fontSize: 12, marginTop: 4 },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  pillText: { fontSize: 12, fontWeight: '800' },
});
