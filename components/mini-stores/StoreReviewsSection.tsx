import { ReviewCard } from '@/components/mini-stores/ReviewCard';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { StarRating } from '@/components/ui/StarRating';
import { useTheme } from '@/contexts/ThemeContext';
import { markSanityReviewHelpful, SanityMiniStoreReview, useSanityMiniStoreReviews } from '@/hooks/useSanityReviews';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface StoreReviewsSectionProps {
  storeId: string;
  storeName: string;
  showWriteReviewButton?: boolean;
  initialRating?: number;
  initialReviewCount?: number;
}

export function StoreReviewsSection({ 
  storeId, 
  storeName, 
  showWriteReviewButton = true,
  initialRating,
  initialReviewCount
}: StoreReviewsSectionProps) {
  const { colors } = useTheme();
  const router = useRouter();
  const { reviews, stats, loading, error } = useSanityMiniStoreReviews(storeId);
  
  // Use initial values if provided, otherwise use fetched stats
  const displayRating = initialRating !== undefined ? initialRating : stats.averageRating;
  const displayReviewCount = initialReviewCount !== undefined ? initialReviewCount : stats.totalReviews;
  const [refreshing, setRefreshing] = useState(false);

  const handleWriteReview = () => {
    router.push(`/store/${storeId}/review`);
  };

  const handleHelpful = async (reviewId: string, currentCount: number) => {
    const result = await markSanityReviewHelpful(reviewId, currentCount);
    if (result.success) {
      // The hook will automatically refresh the data
      Alert.alert('Success', 'Review marked as helpful!');
    } else {
      Alert.alert('Error', 'Failed to mark review as helpful');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // The hook will automatically refresh
    setTimeout(() => setRefreshing(false), 1000);
  };

  if (loading && reviews.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading reviews...
          </Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={[styles.errorContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <IconSymbol name="house.fill" size={48} color={colors.textSecondary} />
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            Unable to Load Reviews
          </Text>
          <Text style={[styles.errorMessage, { color: colors.textSecondary }]}>
            {error}
          </Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.tint }]}
            onPress={onRefresh}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Stats */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.titleSection}>
          <Text style={[styles.title, { color: colors.text }]}>
            Customer Reviews
          </Text>
          {displayReviewCount > 0 && (
            <View style={styles.statsRow}>
              <StarRating rating={displayRating} size={20} showValue />
              <Text style={[styles.totalReviews, { color: colors.textSecondary }]}>
                {displayReviewCount} {displayReviewCount === 1 ? 'review' : 'reviews'}
              </Text>
            </View>
          )}
        </View>
        
        {showWriteReviewButton && (
          <TouchableOpacity
            style={[styles.writeReviewButton, { backgroundColor: colors.tint }]}
            onPress={handleWriteReview}
          >
            <IconSymbol name="star.fill" size={16} color="#FFFFFF" />
            <Text style={styles.writeReviewButtonText}>Write Review</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Rating Distribution */}
      {displayReviewCount > 0 && (
        <View style={[styles.ratingDistribution, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.distributionTitle, { color: colors.text }]}>
            Rating Distribution
          </Text>
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = stats.ratingDistribution[rating as keyof typeof stats.ratingDistribution];
            const percentage = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
            
            return (
              <View key={rating} style={styles.ratingRow}>
                <View style={styles.ratingLabel}>
                  <Text style={[styles.ratingNumber, { color: colors.text }]}>
                    {rating}
                  </Text>
                  <IconSymbol name="star.fill" size={12} color="#F59E0B" />
                </View>
                <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { 
                        backgroundColor: colors.tint,
                        width: `${percentage}%` 
                      }
                    ]} 
                  />
                </View>
                <Text style={[styles.ratingCount, { color: colors.textSecondary }]}>
                  {count}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      {/* Reviews List */}
      <ScrollView
        style={styles.reviewsContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {reviews.length > 0 ? (
          <View style={styles.reviewsList}>
            {reviews.map((review: SanityMiniStoreReview) => (
              <ReviewCard
                key={review._id}
                review={review}
                onHelpful={() => handleHelpful(review._id, review.isHelpful)}
              />
            ))}
          </View>
        ) : (
          <View style={[styles.noReviews, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <IconSymbol name="star.fill" size={48} color={colors.textSecondary} />
            <Text style={[styles.noReviewsTitle, { color: colors.text }]}>
              No reviews yet
            </Text>
            <Text style={[styles.noReviewsSubtitle, { color: colors.textSecondary }]}>
              Be the first to share your experience with {storeName}
            </Text>
            {showWriteReviewButton && (
              <TouchableOpacity
                style={[styles.firstReviewButton, { backgroundColor: colors.tint }]}
                onPress={handleWriteReview}
              >
                <IconSymbol name="star.fill" size={16} color="#FFFFFF" />
                <Text style={styles.firstReviewButtonText}>Write First Review</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 16,
  },
  loadingContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  errorContainer: {
    margin: 16,
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  errorMessage: {
    fontSize: 14,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  titleSection: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  totalReviews: {
    fontSize: 14,
  },
  writeReviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  writeReviewButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  ratingDistribution: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  distributionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ratingLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: 40,
  },
  ratingNumber: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  ratingCount: {
    fontSize: 14,
    width: 30,
    textAlign: 'right',
  },
  reviewsContainer: {
    flex: 1,
  },
  reviewsList: {
    gap: 16,
  },
  noReviews: {
    margin: 16,
    padding: 32,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 16,
  },
  noReviewsTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  noReviewsSubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  firstReviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  firstReviewButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
