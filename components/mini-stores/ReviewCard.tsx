import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { MiniStoreReview } from '@/hooks/useMiniStoreReviews';
import { getImageUrl } from '@/lib/sanity';

interface ReviewCardProps {
  review: MiniStoreReview;
  onHelpful?: (reviewId: string, currentCount: number) => void;
}

export function ReviewCard({ review, onHelpful }: ReviewCardProps) {
  const { colors, isDark } = useTheme();

  const profileImageUrl = review.reviewer.profileImage 
    ? getImageUrl(review.reviewer.profileImage, 80, 80)
    : null;

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <IconSymbol
            key={star}
            name="star.fill"
            size={16}
            color={star <= rating ? '#F59E0B' : colors.border}
          />
        ))}
      </View>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={styles.reviewerInfo}>
          {profileImageUrl ? (
            <Image source={{ uri: profileImageUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: colors.neutral }]}>
              <Text style={[styles.avatarText, { color: colors.text }]}>
                {review.reviewer.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.reviewerDetails}>
            <View style={styles.nameRow}>
              <Text style={[styles.reviewerName, { color: colors.text }]}>
                {review.reviewer.name}
              </Text>
              {review.isVerifiedPurchase && (
                <View style={[styles.verifiedBadge, { backgroundColor: isDark ? '#059669' : '#D1FAE5' }]}>
                  <IconSymbol name="checkmark.circle" size={12} color="#059669" />
                  <Text style={[styles.verifiedText, { color: '#059669' }]}>Verified</Text>
                </View>
              )}
            </View>
            <Text style={[styles.reviewDate, { color: colors.textSecondary }]}>
              {formatDate(review._createdAt)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.ratingRow}>
        {renderStars(review.rating)}
      </View>

      <Text style={[styles.reviewTitle, { color: colors.text }]}>{review.title}</Text>
      <Text style={[styles.reviewComment, { color: colors.textSecondary }]}>
        {review.comment}
      </Text>

      {review.tags && review.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {review.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={[styles.tag, { backgroundColor: isDark ? colors.neutral : '#F3F4F6' }]}>
              <Text style={[styles.tagText, { color: colors.text }]}>
                {tag.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </Text>
            </View>
          ))}
        </View>
      )}

      {review.storeResponse && (
        <View style={[styles.storeResponse, { backgroundColor: isDark ? colors.neutral : '#F9FAFB', borderColor: colors.border }]}>
          <View style={styles.responseHeader}>
            <IconSymbol name="storefront.fill" size={16} color={colors.tint} />
            <Text style={[styles.responseTitle, { color: colors.text }]}>Store Response</Text>
          </View>
          <Text style={[styles.responseText, { color: colors.textSecondary }]}>
            {review.storeResponse.response}
          </Text>
          <Text style={[styles.responseDate, { color: colors.textSecondary }]}>
            {formatDate(review.storeResponse.respondedAt)}
          </Text>
        </View>
      )}

      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.helpfulButton}
          onPress={() => onHelpful?.(review._id, review.isHelpful)}
        >
          <IconSymbol name="heart.fill" size={16} color={colors.textSecondary} />
          <Text style={[styles.helpfulText, { color: colors.textSecondary }]}>
            Helpful ({review.isHelpful})
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  header: {
    marginBottom: 12,
  },
  reviewerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '600',
  },
  reviewerDetails: {
    marginLeft: 12,
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reviewerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    gap: 4,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '600',
  },
  reviewDate: {
    fontSize: 13,
    marginTop: 2,
  },
  ratingRow: {
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  reviewComment: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
  },
  storeResponse: {
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
  },
  responseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  responseTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  responseText: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 4,
  },
  responseDate: {
    fontSize: 11,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  helpfulButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  helpfulText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
