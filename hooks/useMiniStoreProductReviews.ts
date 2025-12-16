import { useState, useEffect } from 'react';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://mujthriftz.in/api';

export interface MiniStoreProductReview {
  _id: string;
  _createdAt: string;
  product: {
    _id: string;
    title: string;
  };
  store: {
    _id: string;
    name: string;
  };
  reviewer: {
    name: string;
    email: string;
    userId?: string;
    profileImage?: {
      asset: {
        _ref: string;
      };
    };
  };
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  isHelpful: number;
  tags?: string[];
  images?: Array<{
    asset: {
      _ref: string;
    };
  }>;
  storeResponse?: {
    response: string;
    respondedAt: string;
    responderName: string;
  };
}

export interface ProductReviewStats {
  averageRating: number;
  total: number;
  ratings: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  ratingPercentages: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  hasReviews: boolean;
}

export function useMiniStoreProductReviews(productId?: string) {
  const [reviews, setReviews] = useState<MiniStoreProductReview[]>([]);
  const [stats, setStats] = useState<ProductReviewStats>({
    averageRating: 0,
    total: 0,
    ratings: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    ratingPercentages: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    hasReviews: false
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReviews = async () => {
    if (!productId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Fetch reviews
      const reviewsResponse = await fetch(
        `${API_URL}/reviews?targetId=${productId}&reviewType=product&limit=50`,
        {
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        }
      );

      if (!reviewsResponse.ok) {
        throw new Error('Failed to fetch reviews');
      }

      const reviewsData = await reviewsResponse.json();
      setReviews(reviewsData.data || []);

      // Fetch stats
      const statsResponse = await fetch(
        `${API_URL}/reviews?targetId=${productId}&reviewType=product&stats=true`,
        {
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        }
      );

      if (!statsResponse.ok) {
        throw new Error('Failed to fetch review stats');
      }

      const statsData = await statsResponse.json();
      setStats(statsData.data || {
        averageRating: 0,
        total: 0,
        ratings: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        ratingPercentages: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        hasReviews: false
      });
    } catch (err) {
      console.error('Error fetching product reviews:', err);
      setError(err instanceof Error ? err.message : 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();

    // Poll for new reviews every 30 seconds
    const interval = setInterval(fetchReviews, 30000);
    return () => clearInterval(interval);
  }, [productId]);

  return { reviews, stats, loading, error, refetch: fetchReviews };
}

export async function submitMiniStoreProductReview(
  productId: string,
  storeId: string,
  reviewData: {
    rating: number;
    title?: string;
    comment: string;
    reviewer: {
      name: string;
      email: string;
      userId?: string;
      profileImage?: string;
    };
    tags?: string[];
  }
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const response = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        reviewType: 'product',
        productId,
        storeId,
        ...reviewData,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to submit review',
      };
    }

    return {
      success: true,
      message: data.message || 'Review submitted successfully',
    };
  } catch (error) {
    console.error('Error submitting product review:', error);
    return {
      success: false,
      error: 'Failed to submit review. Please try again.',
    };
  }
}

export async function markProductReviewHelpful(reviewId: string): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'helpful',
        reviewId,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('Error marking product review helpful:', error);
    return false;
  }
}
