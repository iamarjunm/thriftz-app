import { ProductCard } from '@/components/buy-lend/ProductCard';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ReportModal } from '@/components/ReportModal';
import { useAuth } from '@/contexts/AuthContext';
import { useCustomAlert } from '@/contexts/CustomAlertContext';
import { useTheme } from '@/contexts/ThemeContext';
import { getUserProfile, sanityClient, sanityCreate } from '@/lib/sanity';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type UserStats = {
  totalListings: number;
  keptInCirculation: number;
  sellerLevel: string;
};

export default function PublicProfileScreen() {
  const { uid } = useLocalSearchParams();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { alert: showAlert } = useCustomAlert();
  const { user: authUser } = useAuth();

  const [profile, setProfile] = useState<any>(null);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [stats, setStats] = useState<UserStats>({ totalListings: 0, keptInCirculation: 0, sellerLevel: 'Starter Seller' });
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const submitReport = async (reason: string, description: string) => {
    if (!profile) return;
    
    try {
      await sanityCreate('report', {
        targetType: 'user',
        targetUser: {
          _type: 'reference',
          _ref: profile._id
        },
        reporter: authUser ? {
          uid: authUser.uid,
          email: authUser.email,
          displayName: authUser.displayName
        } : undefined,
        reason,
        description,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      
      setReportModalVisible(false);
      showAlert(
        "Report Submitted",
        "Thank you for your report. Our moderation team will review this user shortly.",
        [{ text: "OK" }]
      );
    } catch (err) {
      console.error("Error submitting report:", err);
      throw err;
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!uid) return;
      setLoading(true);
      try {
        // 1. Fetch Profile Info
        const p = await getUserProfile(String(uid));
        setProfile(p);

        // 2. Fetch User Stats (Approved + specific UID)
        const query = `*[_type == "productListing" && seller->uid == $uid && isAvailable == true && (!defined(approvalStatus) || approvalStatus == "approved")] {
                    price,
                    listingType
                }`;
        const products = await sanityClient.fetch(query, { uid });

        let sum = 0;
        products.forEach((prod: any) => {
          if (prod.listingType === 'sell' && prod.price) {
            sum += prod.price;
          }
        });

        const count = products.length;
        let level = 'Starter Seller';
        if (count >= 5 && count < 20) level = 'Active Seller';
        if (count >= 20) level = 'Power Seller';

        setStats({
          totalListings: count,
          keptInCirculation: sum,
          sellerLevel: level
        });

        // 3. Fetch recent listings to display
        const listingQuery = `*[_type == "productListing" && seller->uid == $uid && isAvailable == true && (!defined(approvalStatus) || approvalStatus == "approved")] | order(_createdAt desc)[0...10] {
                    _id,
                    title,
                    price,
                    rentalRate,
                    images,
                    condition,
                    category,
                    listingType,
                    isBoosted,
                    slug,
                    _createdAt,
                    seller->{
                        fullName,
                        profileImage
                    }
                }`;
        const fetchedListings = await sanityClient.fetch(listingQuery, { uid });
        setListings(fetchedListings || []);

      } catch (error) {
        console.error("Error fetching public profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [uid]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <IconSymbol name="chevron.left" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <IconSymbol name="chevron.left" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centerContainer}>
          <Text style={{ color: colors.textSecondary }}>User not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Safely parse joined date. (The 1970 bug happens if createdAt is missing or invalid)
  let joinedYear = '';
  if (profile._createdAt) {
    const date = new Date(profile._createdAt);
    if (!isNaN(date.getTime())) {
      joinedYear = date.getFullYear().toString();
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity
            onPress={() => setReportModalVisible(true)}
            style={styles.headerIconButton}
          >
            <IconSymbol name="flag.fill" size={20} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topSection}>
          {profile.profileImageUrl ? (
            <Image source={{ uri: profile.profileImageUrl }} style={styles.avatarLarge} />
          ) : (
            <View style={[styles.avatarLarge, { backgroundColor: `${colors.tint}20` }]}>
              <IconSymbol size={48} name="person.circle.fill" color={colors.tint} />
            </View>
          )}

          <View style={styles.nameRow}>
            <Text style={[styles.nameText, { color: colors.text }]}>
              {profile.fullName || "User"}
            </Text>
            <IconSymbol name="checkmark.circle" size={20} color={colors.tint} />
          </View>

          <View style={styles.badgeRow}>
            {joinedYear ? (
              <Text style={[styles.memberSince, { color: colors.textSecondary }]}>
                Member since {joinedYear}
              </Text>
            ) : null}
            <View style={[styles.sellerBadge, { backgroundColor: `${colors.tint}15` }]}>
              <Text style={[styles.sellerBadgeText, { color: colors.tint }]}>
                {stats.sellerLevel}
              </Text>
            </View>
          </View>

          {profile.bio && (
            <Text style={[styles.bioText, { color: colors.textSecondary }]}>
              {profile.bio}
            </Text>
          )}
        </View>

        {/* Extracted Stats Row */}
        <View style={[styles.statsRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.statBox}>
            <IconSymbol name="tag.fill" size={20} color={colors.text} />
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.totalListings}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Listings</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statBox}>
            <IconSymbol name="sparkles" size={20} color={colors.tint} />
            <Text style={[styles.statValue, { color: colors.tint }]}>₹{stats.keptInCirculation.toLocaleString('en-IN')}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>In Circulation</Text>
          </View>
        </View>

        {/* Recent Active Listings */}
        {listings.length > 0 && (
          <View style={styles.listingsSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Items</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carouselContent}>
              {listings.map((item) => (
                <View key={item._id} style={styles.productWrapper}>
                  <ProductCard
                    product={item}
                    onPress={() => router.push({
                      pathname: '/product/buy-lend/[slug]',
                      params: { slug: item.slug?.current || item._id }
                    } as any)}
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      <ReportModal
        visible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        onSubmit={submitReport}
        title="Report User"
      />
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
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingVertical: 16,
    gap: 24,
  },
  topSection: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  nameText: {
    fontSize: 24,
    fontWeight: '800',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  memberSince: {
    fontSize: 14,
    fontWeight: '500',
  },
  sellerBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sellerBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  bioText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    paddingVertical: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  statDivider: {
    width: 1,
    height: '100%',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  listingsSection: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    paddingHorizontal: 16,
  },
  carouselContent: {
    paddingHorizontal: 16,
    gap: 16,
  },
  productWrapper: {
    width: 200,
  }
});
