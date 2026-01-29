import { IconSymbol } from "@/components/ui/icon-symbol";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/contexts/ThemeContext";
import { sanityClient, getImageUrl } from "@/lib/sanity";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

type UserProfile = {
  _id: string;
  uid: string;
  fullName: string;
  email?: string;
  phone?: string;
  profileImage?: any;
  bio?: string;
  joinedDate: string;
};

type UserListing = {
  _id: string;
  title: string;
  slug: { current: string };
  price?: number;
  rentalRate?: { amount: number };
  images?: any[];
  listingType: "sell" | "lend";
};

export default function UserProfileScreen() {
  const router = useRouter();
  const { uid } = useLocalSearchParams<{ uid: string }>();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [listings, setListings] = useState<UserListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!uid) return;

    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch user profile
        const userQuery = `*[_type == "userProfile" && uid == $uid][0] {
          _id,
          uid,
          fullName,
          email,
          phone,
          profileImage,
          bio,
          joinedDate
        }`;
        const userData = await sanityClient.fetch(userQuery, { uid });
        
        if (!userData) {
          setError("User profile not found");
          setLoading(false);
          return;
        }

        setUser(userData);

        // Fetch user's listings
        const listingsQuery = `*[_type == "productListing" && seller._ref == $userId && isAvailable == true] | order(_createdAt desc) {
          _id,
          title,
          slug,
          price,
          rentalRate,
          images,
          listingType
        }`;
        const listingsData = await sanityClient.fetch(listingsQuery, {
          userId: userData._id,
        });
        setListings(listingsData || []);
      } catch (err) {
        console.error("Error fetching user profile:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load user profile"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [uid]);

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !user) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <IconSymbol name="chevron.left" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Profile
          </Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={styles.errorContainer}>
          <IconSymbol
            name="exclamationmark.bubble.fill"
            size={48}
            color={colors.tint}
          />
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            Profile not found
          </Text>
          <Text style={[styles.errorMessage, { color: colors.textSecondary }]}>
            {error || "This user profile doesn't exist"}
          </Text>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: colors.tint }]}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const profileImageUrl = user.profileImage
    ? getImageUrl(user.profileImage, 300, 300)
    : null;
  const joinedYear = new Date(user.joinedDate).getFullYear();

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Profile
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, 24),
        }}
      >
        {/* Profile Header */}
        <View
          style={[
            styles.profileHeader,
            {
              backgroundColor: isDark ? colors.neutral : "#F3F4F6",
            },
          ]}
        >
          {profileImageUrl ? (
            <Image
              source={{ uri: profileImageUrl }}
              style={styles.profileImage}
            />
          ) : (
            <View
              style={[
                styles.profileImagePlaceholder,
                { backgroundColor: colors.border },
              ]}
            >
              <IconSymbol
                name="person.fill"
                size={48}
                color={colors.tint}
              />
            </View>
          )}

          <Text style={[styles.name, { color: colors.text }]}>
            {user.fullName}
          </Text>

          {user.bio && (
            <Text style={[styles.bio, { color: colors.textSecondary }]}>
              {user.bio}
            </Text>
          )}

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.tint }]}>
                {listings.length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Listings
              </Text>
            </View>
            <View
              style={[
                styles.statDivider,
                { backgroundColor: colors.border },
              ]}
            />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.tint }]}>
                {joinedYear}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Joined
              </Text>
            </View>
          </View>

          <View style={styles.contactInfo}>
            {user.email && (
              <View style={styles.contactItem}>
                <IconSymbol
                  name="paperplane.fill"
                  size={16}
                  color={colors.tint}
                />
                <Text style={[styles.contactText, { color: colors.text }]}>
                  {user.email}
                </Text>
              </View>
            )}
            {user.phone && (
              <View style={styles.contactItem}>
                <IconSymbol
                  name="heart.fill"
                  size={16}
                  color={colors.tint}
                />
                <Text style={[styles.contactText, { color: colors.text }]}>
                  {user.phone}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Listings Section */}
        {listings.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Active Listings
            </Text>
            <View style={styles.listingsGrid}>
              {listings.map((listing) => {
                const imageUrl =
                  listing.images && listing.images.length > 0
                    ? getImageUrl(listing.images[0], 400, 400)
                    : null;
                const price =
                  listing.listingType === "sell"
                    ? listing.price
                    : listing.rentalRate?.amount;

                return (
                  <TouchableOpacity
                    key={listing._id}
                    style={[
                      styles.listingCard,
                      { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                    onPress={() =>
                      router.push(
                        `/product/buy-lend/${listing.slug.current}`
                      )
                    }
                  >
                    <View
                      style={[
                        styles.listingImage,
                        {
                          backgroundColor: isDark ? colors.neutral : "#F5F5F5",
                        },
                      ]}
                    >
                      {imageUrl ? (
                        <Image
                          source={{ uri: imageUrl }}
                          style={styles.listingImageFill}
                        />
                      ) : (
                        <IconSymbol
                          name="bag.fill"
                          size={32}
                          color={colors.border}
                        />
                      )}
                    </View>
                    <View style={styles.listingInfo}>
                      <Text
                        style={[styles.listingTitle, { color: colors.text }]}
                        numberOfLines={2}
                      >
                        {listing.title}
                      </Text>
                      <Text
                        style={[styles.listingPrice, { color: colors.tint }]}
                      >
                        ₹{price?.toLocaleString("en-IN")}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={styles.emptyListings}>
            <IconSymbol
              name="bag.fill"
              size={40}
              color={colors.textSecondary}
            />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No active listings
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: "center",
  },
  backButton: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  profileHeader: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    alignItems: "center",
    gap: 12,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 8,
  },
  profileImagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  name: {
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
  },
  bio: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    marginVertical: 16,
    width: "100%",
  },
  statItem: {
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    height: 32,
  },
  contactInfo: {
    width: "100%",
    gap: 12,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  contactText: {
    fontSize: 14,
    fontWeight: "500",
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  listingsGrid: {
    gap: 12,
  },
  listingCard: {
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    flexDirection: "row",
    height: 120,
  },
  listingImage: {
    width: 120,
    height: 120,
    justifyContent: "center",
    alignItems: "center",
  },
  listingImageFill: {
    width: "100%",
    height: "100%",
  },
  listingInfo: {
    flex: 1,
    padding: 12,
    justifyContent: "space-between",
  },
  listingTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  listingPrice: {
    fontSize: 16,
    fontWeight: "700",
  },
  emptyListings: {
    paddingVertical: 48,
    alignItems: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "500",
  },
});
