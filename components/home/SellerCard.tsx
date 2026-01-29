import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { getImageUrl } from "@/lib/sanity";
import { useRouter } from "expo-router";
import React from "react";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

export type Seller = {
  _id: string;
  uid: string;
  fullName: string;
  profileImage?: any;
  email?: string;
  phone?: string;
};

interface SellerCardProps {
  seller: Seller;
}

export function SellerCard({ seller }: SellerCardProps) {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const profileImageUrl = seller.profileImage
    ? getImageUrl(seller.profileImage, 200, 200)
    : null;

  const handleViewProfile = () => {
    router.push({
      pathname: "/user/[uid]",
      params: { uid: seller.uid },
    });
  };

  const handleContact = () => {
    // TODO: Implement messaging/contact feature
    console.log("Contact seller:", seller._id);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? colors.neutral : "#F9FAFB",
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.sellerInfo}>
        {profileImageUrl ? (
          <Image source={{ uri: profileImageUrl }} style={styles.avatar} />
        ) : (
          <View
            style={[
              styles.avatarPlaceholder,
              { backgroundColor: colors.border },
            ]}
          >
            <IconSymbol name="person.fill" size={24} color={colors.tint} />
          </View>
        )}

        <View style={styles.details}>
          <ThemedText style={styles.name}>{seller.fullName}</ThemedText>
          {seller.email && (
            <ThemedText
              style={[styles.email, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {seller.email}
            </ThemedText>
          )}
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.button,
            styles.secondaryButton,
            {
              borderColor: colors.border,
              backgroundColor: isDark ? colors.card : "#FFFFFF",
            },
          ]}
          onPress={handleViewProfile}
        >
          <IconSymbol name="person.fill" size={16} color={colors.tint} />
          <ThemedText style={[styles.buttonText, { color: colors.tint }]}>
            View Profile
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.button,
            styles.primaryButton,
            { backgroundColor: colors.tint },
          ]}
          onPress={handleContact}
        >
          <IconSymbol name="message.fill" size={16} color="#FFFFFF" />
          <ThemedText style={[styles.buttonText, { color: "#FFFFFF" }]}>
            Contact
          </ThemedText>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 16,
  },
  sellerInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 2,
  },
  email: {
    fontSize: 13,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  button: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  primaryButton: {
    // Primary style applied dynamically
  },
  secondaryButton: {
    borderWidth: 1,
  },
  buttonText: {
    fontWeight: "600",
    fontSize: 14,
  },
});
