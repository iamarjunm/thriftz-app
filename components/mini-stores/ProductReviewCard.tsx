import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { markProductReviewHelpful, MiniStoreProductReview } from "@/hooks/useMiniStoreProductReviews";
import { getImageUrl } from "@/lib/sanity";
import { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface ProductReviewCardProps {
  review: MiniStoreProductReview;
  onHelpfulPress?: () => void;
}

export function ProductReviewCard({
  review,
  onHelpfulPress,
}: ProductReviewCardProps) {
  const { colors, isDark } = useTheme();
  const [helpfulCount, setHelpfulCount] = useState(review.isHelpful || 0);
  const [hasMarkedHelpful, setHasMarkedHelpful] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  const profileImageUrl = review.reviewer.profileImage?.asset?._ref
    ? getImageUrl(review.reviewer.profileImage, 80, 80)
    : null;

  const handleHelpfulPress = async () => {
    if (hasMarkedHelpful || isSubmitting) return;

    setIsSubmitting(true);
    const success = await markProductReviewHelpful(review._id);

    if (success) {
      setHelpfulCount((prev) => prev + 1);
      setHasMarkedHelpful(true);
      onHelpfulPress?.();
    }

    setIsSubmitting(false);
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? colors.neutral : colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.reviewerInfo}>
          {profileImageUrl ? (
            <Image source={{ uri: profileImageUrl }} style={styles.avatar} />
          ) : (
            <View
              style={[
                styles.avatarPlaceholder,
                { backgroundColor: `${colors.tint}26` },
              ]}
            >
              <Text style={[styles.avatarText, { color: colors.tint }]}>
                {review.reviewer.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.reviewerMeta}>
            <Text style={[styles.reviewerName, { color: colors.text }]}>
              {review.reviewer.name}
            </Text>
            <Text style={[styles.reviewDate, { color: colors.textSecondary }]}>
              {formatDate(review._createdAt)}
            </Text>
          </View>
        </View>

        {/* Rating */}
        <View
          style={[
            styles.ratingBadge,
            { backgroundColor: isDark ? colors.card : "#FFF9E6" },
          ]}
        >
          <IconSymbol name="star.fill" size={14} color="#F59E0B" />
          <Text style={styles.ratingText}>{review.rating.toFixed(1)}</Text>
        </View>
      </View>

      {/* Title */}
      {review.title && (
        <Text style={[styles.title, { color: colors.text }]}>
          {review.title}
        </Text>
      )}

      {/* Comment */}
      <Text style={[styles.comment, { color: colors.text }]}>
        {review.comment}
      </Text>

      {/* Tags */}
      {review.tags && review.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {review.tags.map((tag, index) => (
            <View
              key={index}
              style={[
                styles.tag,
                { backgroundColor: isDark ? colors.card : "#FFFFFF" },
              ]}
            >
              <Text style={[styles.tagText, { color: colors.textSecondary }]}>
                {tag}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Store Response */}
      {review.storeResponse && (
        <View
          style={[
            styles.storeResponse,
            {
              backgroundColor: isDark ? colors.card : "#F9FAFB",
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.storeResponseHeader}>
            <IconSymbol name="storefront.fill" size={16} color={colors.tint} />
            <Text style={[styles.storeResponseLabel, { color: colors.tint }]}>
              Store Response
            </Text>
          </View>
          <Text style={[styles.storeResponseText, { color: colors.text }]}>
            {review.storeResponse.response}
          </Text>
          <Text
            style={[styles.storeResponseDate, { color: colors.textSecondary }]}
          >
            {formatDate(review.storeResponse.respondedAt)}
          </Text>
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.helpfulButton,
            {
              backgroundColor: hasMarkedHelpful
                ? `${colors.tint}15`
                : isDark
                  ? colors.card
                  : "#F3F4F6",
            },
          ]}
          onPress={handleHelpfulPress}
          disabled={hasMarkedHelpful || isSubmitting}
        >
          <IconSymbol
            name={hasMarkedHelpful ? "checkmark.circle" : "checkmark.circle"}
            size={16}
            color={hasMarkedHelpful ? colors.tint : colors.textSecondary}
          />
          <Text
            style={[
              styles.helpfulText,
              { color: hasMarkedHelpful ? colors.tint : colors.textSecondary },
            ]}
          >
            Helpful {helpfulCount > 0 ? `(${helpfulCount})` : ""}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  reviewerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "700",
  },
  reviewerMeta: {
    marginLeft: 12,
    flex: 1,
  },
  reviewerName: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  reviewDate: {
    fontSize: 12,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#F59E0B",
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
  },
  comment: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "500",
  },
  storeResponse: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  storeResponseHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  storeResponseLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  storeResponseText: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 6,
  },
  storeResponseDate: {
    fontSize: 11,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  helpfulButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  helpfulText: {
    fontSize: 13,
    fontWeight: "500",
  },
});
