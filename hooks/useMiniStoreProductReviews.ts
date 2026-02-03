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
      // First, try to fetch from Sanity (primary source)
      try {
        console.log('Fetching reviews from Sanity for product:', productId);
        const sanityQuery = `*[_type == "miniStoreProductReview" && product._ref == "${productId}" && isApproved == true] | order(_createdAt desc) [0...50]`;
        const sanityReviews = await sanityClient.fetch(sanityQuery);
        
        console.log('Sanity reviews fetched:', sanityReviews);
        
        if (sanityReviews && sanityReviews.length > 0) {
          // Transform Sanity reviews to match our interface
          const transformedReviews = sanityReviews.map((review: any) => ({
            _id: review._id,
            _createdAt: review._createdAt,
            product: {
              _id: review.product?._ref,
              title: 'Product', // We'll need to fetch this separately if needed
            },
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
            ? transformedReviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
            : 0;
          
          const ratings = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
          transformedReviews.forEach(review => {
            ratings[review.rating as keyof typeof ratings]++;
          });
          
          const ratingPercentages = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
          Object.keys(ratings).forEach(rating => {
            ratingPercentages[rating as keyof typeof ratingPercentages] = 
              totalReviews > 0 ? (ratings[rating as keyof typeof ratings] / totalReviews) * 100 : 0;
          });
          
          setStats({
            averageRating,
            total: totalReviews,
            ratings,
            ratingPercentages,
            hasReviews: totalReviews > 0
          });
          
          console.log('Stats calculated from Sanity:', { averageRating, totalReviews });
        }
      } catch (sanityError) {
        console.error('Error fetching from Sanity:', sanityError);
        // Fallback to API if Sanity fails
      }

      // Fallback to API if Sanity has no reviews or fails
      if (reviews.length === 0) {
        console.log('Fallback to API for reviews');
        const reviewsResponse = await fetch(
          `${API_URL}/reviews?targetId=${productId}&reviewType=product&limit=50`,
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
          `${API_URL}/reviews?targetId=${productId}&reviewType=product&stats=true`,
          {
            headers: {
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache'
            }
          }
        );

        if (statsResponse.ok) {
          const statsData = await statsResponse.json();
          setStats(statsData.data || {
            averageRating: 0,
            total: 0,
            ratings: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
            ratingPercentages: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
            hasReviews: false
          });
        }
      }
    } catch (err) {
      console.error('Error fetching product reviews:', err);
      setError(err instanceof Error ? err.message : 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  // Immediate refetch function for real-time updates
  const refetchImmediately = async () => {
    // Clear cache and fetch immediately from Sanity
    try {
      console.log('Immediate refetch from Sanity for product:', productId);
      const sanityQuery = `*[_type == "miniStoreProductReview" && product._ref == "${productId}" && isApproved == true] | order(_createdAt desc) [0...50]`;
      const sanityReviews = await sanityClient.fetch(sanityQuery);
      
      console.log('Sanity reviews fetched immediately:', sanityReviews);
      
      if (sanityReviews && sanityReviews.length > 0) {
        // Transform Sanity reviews to match our interface
        const transformedReviews = sanityReviews.map((review: any) => ({
          _id: review._id,
          _createdAt: review._createdAt,
          product: {
            _id: review.product?._ref,
            title: 'Product',
          },
          store: {
            _id: review.store?._ref,
            name: 'Store',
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
        
        const ratings = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        transformedReviews.forEach((review: any) => {
          const ratingKey = review.rating as keyof typeof ratings;
          if (ratingKey in ratings) {
            ratings[ratingKey]++;
          }
        });
        
        const ratingPercentages = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        Object.keys(ratings).forEach((rating: any) => {
          const ratingKey = rating as keyof typeof ratingPercentages;
          if (ratingKey in ratingPercentages) {
            ratingPercentages[ratingKey] = totalReviews > 0 ? (ratings[ratingKey] / totalReviews) * 100 : 0;
          }
        });
        
        setStats({
          averageRating,
          total: totalReviews,
          ratings,
          ratingPercentages,
          hasReviews: totalReviews > 0
        });
        
        console.log('Stats calculated from Sanity (immediate):', { averageRating, totalReviews });
      }
    } catch (err) {
      console.error('Error immediate refetching reviews:', err);
    }
  };

  useEffect(() => {
    fetchReviews();

    // Poll for new reviews every 10 seconds (reduced from 30 for better UX)
    const interval = setInterval(fetchReviews, 10000);
    return () => clearInterval(interval);
  }, [productId]);

  return { reviews, stats, loading, error, refetch: fetchReviews, refetchImmediately };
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
    console.log('Submitting review to API:', {
      url: `${API_URL}/reviews`,
      data: {
        reviewType: 'product',
        productId,
        storeId,
        ...reviewData,
      },
    });

    // First, submit to API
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

    console.log('API Response Status:', response.status);
    console.log('API Response Headers:', response.headers);

    const data = await response.json();
    console.log('API Response Data:', data);

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to submit review',
      };
    }

    // Then, store in Sanity for persistence
    try {
      const sanityDoc = {
        _type: 'miniStoreProductReview',
        product: {
          _type: 'reference',
          _ref: productId,
        },
        store: {
          _type: 'reference',
          _ref: storeId,
        },
        reviewer: {
          name: reviewData.reviewer.name,
          email: reviewData.reviewer.email,
          userId: reviewData.reviewer.userId,
          profileImage: reviewData.reviewer.profileImage,
        },
        rating: reviewData.rating,
        title: reviewData.title || '',
        comment: reviewData.comment,
        isVerifiedPurchase: false,
        isApproved: true, // Auto-approve reviews
        isHelpful: 0,
        tags: reviewData.tags || [],
        _createdAt: new Date().toISOString(),
      };

      console.log('Creating product review in Sanity:', sanityDoc);
      const sanityResult = await sanityClient.create(sanityDoc);
      console.log('Product review stored in Sanity:', sanityResult);
    } catch (sanityError) {
      console.error('Error storing product review in Sanity:', sanityError);
      // Don't fail the entire submission if Sanity fails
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

export async function submitMiniStoreReview(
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
    console.log('Submitting store review to API:', {
      url: `${API_URL}/reviews`,
      data: {
        reviewType: 'store',
        storeId,
        ...reviewData,
      },
    });

    // First, submit to API
    const response = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        reviewType: 'store',
        storeId,
        ...reviewData,
      }),
    });

    console.log('Store Review API Response Status:', response.status);
    console.log('Store Review API Response Headers:', response.headers);

    const data = await response.json();
    console.log('Store Review API Response Data:', data);

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to submit review',
      };
    }

    // Then, store in Sanity for persistence
    try {
      const sanityDoc = {
        _type: 'miniStoreReview',
        store: {
          _type: 'reference',
          _ref: storeId,
        },
        reviewer: {
          name: reviewData.reviewer.name,
          email: reviewData.reviewer.email,
          userId: reviewData.reviewer.userId,
          profileImage: reviewData.reviewer.profileImage,
        },
        rating: reviewData.rating,
        title: reviewData.title || '',
        comment: reviewData.comment,
        isVerifiedPurchase: false,
        isApproved: true, // Auto-approve reviews
        isHelpful: 0,
        tags: reviewData.tags || [],
        _createdAt: new Date().toISOString(),
      };

      console.log('Creating store review in Sanity:', sanityDoc);
      const sanityResult = await sanityClient.create(sanityDoc);
      console.log('Store review stored in Sanity:', sanityResult);
    } catch (sanityError) {
      console.error('Error storing store review in Sanity:', sanityError);
      // Don't fail the entire submission if Sanity fails
    }

    return {
      success: true,
      message: data.message || 'Review submitted successfully',
    };
  } catch (error) {
    console.error('Error submitting store review:', error);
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
