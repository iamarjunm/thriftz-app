import { createClient } from '@sanity/client';
import { useEffect, useState } from 'react';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://mujthriftz.in/api';

// Create Sanity client directly
const sanityClient = createClient({
  projectId: 'd1luwhf2',
  dataset: 'production',
  apiVersion: '2024-01-01',
  token: 'skjrxgsL8YXlkxiwYXTISMRU3FLKyeGSboaLyd9ZnnFcdfP3EPrs750y3vaOilG8GxOcQEd8E7epCuDOeRD9T5oopG0H8gupZKwfyRAp46anXfxdkiL9Twx4cqK1hEmqyVZnNkb05D3hKbIqPM2v83SKQALjTsKKPJ5KVVD6igX6R3ZWDzX0',
  useCdn: false,
});

export interface MiniStoreReview {
  _id: string;
  _createdAt: string;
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

export function useMiniStoreReviews(storeId?: string) {
  const [reviews, setReviews] = useState<MiniStoreReview[]>([]);
  const [stats, setStats] = useState<ReviewStats>({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!storeId) {
      setLoading(false);
      return;
    }

    const fetchReviews = async () => {
      setLoading(true);
      setError(null);

      try {
        // First, try to fetch from Sanity (primary source)
        try {
          console.log('Fetching store reviews from Sanity for store:', storeId);
          const sanityQuery = `*[_type == "miniStoreReview" && store._ref == "${storeId}" && isApproved == true] | order(_createdAt desc) [0...50]`;
          const sanityReviews = await sanityClient.fetch(sanityQuery);
          
          console.log('Sanity store reviews fetched:', sanityReviews);
          
          if (sanityReviews && sanityReviews.length > 0) {
            // Transform Sanity reviews to match our interface
            const transformedReviews = sanityReviews.map((review: any) => ({
              _id: review._id,
              _createdAt: review._createdAt,
              store: {
                _id: review.store?._ref,
                name: 'Store', // We'll need to fetch this separately if needed
              },
              reviewer: review.reviewer,
              rating: review.rating,
              title: review.title,
              comment: review.comment,
              isVerifiedPurchase: review.isVerifiedPurchase || false,
              isApproved: review.isApproved,
              isHelpful: review.isHelpful || 0,
              tags: review.tags || [],
              images: review.images || [],
              storeResponse: review.storeResponse,
            }));
            
            setReviews(transformedReviews);
            
            // Calculate stats from Sanity reviews
            const totalReviews = transformedReviews.length;
            const averageRating = totalReviews > 0 
              ? transformedReviews.reduce((sum: number, review: any) => sum + review.rating, 0) / totalReviews 
              : 0;
            
            const ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
            transformedReviews.forEach((review: any) => {
              const ratingKey = review.rating as keyof typeof ratingDistribution;
              if (ratingKey in ratingDistribution) {
                ratingDistribution[ratingKey]++;
              }
            });
            
            setStats({
              averageRating,
              totalReviews,
              ratingDistribution,
            });
            
            console.log('Store stats calculated from Sanity:', { averageRating, totalReviews });
          }
        } catch (sanityError) {
          console.error('Error fetching from Sanity:', sanityError);
          // Fallback to API if Sanity fails
        }

        // Fallback to API if Sanity has no reviews or fails
        if (reviews.length === 0) {
          console.log('Fallback to API for store reviews');
          const reviewsResponse = await fetch(
            `${API_URL}/reviews?targetId=${storeId}&reviewType=store&limit=50`,
            {
              headers: {
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache'
              }
            }
          );

          if (reviewsResponse.ok) {
            const reviewsData = await reviewsResponse.json();
            setReviews(reviewsData.data || []);
          }

          // Fetch stats from API
          const statsResponse = await fetch(
            `${API_URL}/reviews?targetId=${storeId}&reviewType=store&stats=true`,
            {
              headers: {
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache'
              }
            }
          );

          if (statsResponse.ok) {
            const statsData = await statsResponse.json();
            
            if (statsData.success && statsData.data) {
              const { averageRating, total, ratings } = statsData.data;
              setStats({
                averageRating: averageRating || 0,
                totalReviews: total || 0,
                ratingDistribution: {
                  5: ratings['5'] || 0,
                  4: ratings['4'] || 0,
                  3: ratings['3'] || 0,
                  2: ratings['2'] || 0,
                  1: ratings['1'] || 0
                }
              });
            }
          }
        }
      } catch (err: any) {
        console.error('Error fetching reviews:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();

    // Poll for updates every 10 seconds (more frequent since reviews are published immediately)
    const interval = setInterval(fetchReviews, 10000);

    return () => clearInterval(interval);
  }, [storeId]);

  return { reviews, stats, loading, error };
}

export async function submitMiniStoreReview(reviewData: {
  storeId: string;
  reviewer: {
    name: string;
    email: string;
    userId?: string;
  };
  rating: number;
  title: string;
  comment: string;
  tags?: string[];
}) {
  try {
    const response = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache'
      },
      body: JSON.stringify({
        reviewType: 'store',
        ...reviewData
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to submit review');
    }

    return { success: true, data: data.data };
  } catch (error: any) {
    console.error('Error submitting review:', error);
    return { success: false, error: error.message };
  }
}

export async function markReviewHelpful(reviewId: string, currentCount: number) {
  try {
    const response = await fetch(`${API_URL}/reviews`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache'
      },
      body: JSON.stringify({
        reviewId,
        action: 'helpful'
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to mark review as helpful');
    }

    return { success: true };
  } catch (error: any) {
    console.error('Error marking review helpful:', error);
    return { success: false, error: error.message };
  }
}
