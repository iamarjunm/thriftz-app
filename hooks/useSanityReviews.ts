import { sanityClient } from '@/lib/sanity';
import { useEffect, useState } from 'react';

// Review interface based on schemaTypes/miniStoreReview.ts
export interface SanityMiniStoreReview {
  _id: string;
  _createdAt: string;
  _updatedAt: string;
  store: {
    _id: string;
    name: string;
  };
  reviewer: {
    name: string;
    email: string;
    userId?: string;
    profileImage?: any;
  };
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  isHelpful: number;
  tags: string[];
  images?: any[];
  storeResponse?: {
    response: string;
    respondedAt: string;
    responderName: string;
  };
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

// Sanity query for fetching reviews
const REVIEWS_QUERY = (storeId: string, limit = 20) => `
  *[_type == "miniStoreReview" && store._ref == $storeId && isApproved == true] | order(_createdAt desc) [0...$limit] {
    _id,
    _createdAt,
    _updatedAt,
    store->{_id, name},
    reviewer,
    rating,
    title,
    comment,
    isVerifiedPurchase,
    isApproved,
    isHelpful,
    tags,
    images,
    storeResponse
  }
`;

// Sanity query for review statistics
const REVIEWS_STATS_QUERY = (storeId: string) => `
  {
    "total": count(*[_type == "miniStoreReview" && store._ref == $storeId && isApproved == true]),
    "averageRating": math::avg(*[_type == "miniStoreReview" && store._ref == $storeId && isApproved == true].rating),
    "ratings": {
      "5": count(*[_type == "miniStoreReview" && store._ref == $storeId && isApproved == true && rating == 5]),
      "4": count(*[_type == "miniStoreReview" && store._ref == $storeId && isApproved == true && rating == 4]),
      "3": count(*[_type == "miniStoreReview" && store._ref == $storeId && isApproved == true && rating == 3]),
      "2": count(*[_type == "miniStoreReview" && store._ref == $storeId && isApproved == true && rating == 2]),
      "1": count(*[_type == "miniStoreReview" && store._ref == $storeId && isApproved == true && rating == 1])
    }
  }
`;

export function useSanityMiniStoreReviews(storeId?: string) {
  const [reviews, setReviews] = useState<SanityMiniStoreReview[]>([]);
  const [stats, setStats] = useState<ReviewStats>({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!storeId) {
      setReviews([]);
      setStats({
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      });
      setLoading(false);
      return;
    }

    let subscription: any;

    const fetchReviews = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch reviews
        const reviewsData = await sanityClient.fetch(REVIEWS_QUERY(storeId), { storeId, limit: 20 });
        
        // Fetch stats
        const statsData = await sanityClient.fetch(REVIEWS_STATS_QUERY(storeId), { storeId });

        setReviews(reviewsData || []);
        
        if (statsData) {
          setStats({
            averageRating: statsData.averageRating || 0,
            totalReviews: statsData.total || 0,
            ratingDistribution: {
              5: statsData.ratings?.['5'] || 0,
              4: statsData.ratings?.['4'] || 0,
              3: statsData.ratings?.['3'] || 0,
              2: statsData.ratings?.['2'] || 0,
              1: statsData.ratings?.['1'] || 0
            }
          });
        }
      } catch (err: any) {
        console.error('Error fetching reviews from Sanity:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();

    // Set up real-time listener for reviews
    subscription = sanityClient
      .listen(`*[_type == "miniStoreReview" && store._ref == $storeId]`, { storeId })
      .subscribe((update: any) => {
        console.log('Review update received:', update);
        fetchReviews(); // Refetch when changes occur
      });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [storeId]);

  return { reviews, stats, loading, error };
}

export function useSanityStoreReviewStats(storeId?: string) {
  const [stats, setStats] = useState<ReviewStats>({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!storeId) {
      setStats({
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      });
      return;
    }

    let subscription: any;

    const fetchStats = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await sanityClient.fetch(REVIEWS_STATS_QUERY(storeId), { storeId });
        
        if (data) {
          setStats({
            averageRating: data.averageRating || 0,
            totalReviews: data.total || 0,
            ratingDistribution: {
              5: data.ratings?.['5'] || 0,
              4: data.ratings?.['4'] || 0,
              3: data.ratings?.['3'] || 0,
              2: data.ratings?.['2'] || 0,
              1: data.ratings?.['1'] || 0
            }
          });
        }
      } catch (err: any) {
        console.error('Error fetching store review stats from Sanity:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();

    // Set up real-time listener
    subscription = sanityClient
      .listen(`*[_type == "miniStoreReview" && store._ref == $storeId]`, { storeId })
      .subscribe((update: any) => {
        console.log('Stats update received:', update);
        fetchStats();
      });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [storeId]);

  return { stats, loading, error };
}

// Function to submit review directly to Sanity
export async function submitSanityMiniStoreReview(reviewData: {
  storeId: string;
  reviewer: {
    name: string;
    email: string;
    userId?: string;
    profileImage?: string;
  };
  rating: number;
  title: string;
  comment: string;
  tags?: string[];
}) {
  try {
    const reviewDoc = {
      _type: 'miniStoreReview',
      store: {
        _type: 'reference',
        _ref: reviewData.storeId
      },
      reviewer: reviewData.reviewer,
      rating: reviewData.rating,
      title: reviewData.title,
      comment: reviewData.comment,
      tags: reviewData.tags || [],
      isVerifiedPurchase: false,
      isApproved: true, // Published immediately
      isHelpful: 0,
      _createdAt: new Date().toISOString()
    };

    const result = await sanityClient.create(reviewDoc);
    
    return {
      success: true,
      message: 'Review published successfully!',
      data: result
    };
  } catch (error: any) {
    console.error('Error submitting review to Sanity:', error);
    return {
      success: false,
      message: 'Failed to submit review',
      error: error.message
    };
  }
}

// Function to mark review as helpful
export async function markSanityReviewHelpful(reviewId: string, currentCount: number) {
  try {
    await sanityClient.patch(reviewId)
      .set({ isHelpful: currentCount + 1 })
      .commit();
    
    return {
      success: true,
      message: 'Review marked as helpful'
    };
  } catch (error: any) {
    console.error('Error marking review as helpful:', error);
    return {
      success: false,
      message: 'Failed to mark review as helpful',
      error: error.message
    };
  }
}
