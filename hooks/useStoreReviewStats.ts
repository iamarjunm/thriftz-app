import { useEffect, useState } from 'react';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://mujthriftz.in/api';

export interface StoreReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  hasReviews: boolean;
}

export function useStoreReviewStats(storeId?: string) {
  const [stats, setStats] = useState<StoreReviewStats>({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    hasReviews: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!storeId) {
      setStats({
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        hasReviews: false
      });
      return;
    }

    const fetchStats = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `${API_URL}/reviews?targetId=${storeId}&reviewType=store&stats=true`,
          {
            headers: {
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache'
            }
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch review stats');
        }

        const data = await response.json();
        
        if (data.success && data.data) {
          const { averageRating, total, ratings } = data.data;
          setStats({
            averageRating: averageRating || 0,
            totalReviews: total || 0,
            ratingDistribution: {
              5: ratings['5'] || 0,
              4: ratings['4'] || 0,
              3: ratings['3'] || 0,
              2: ratings['2'] || 0,
              1: ratings['1'] || 0
            },
            hasReviews: (total || 0) > 0
          });
        }
      } catch (err: any) {
        console.error('Error fetching store review stats:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();

    // Poll for updates every 10 seconds (more frequent since reviews are published immediately)
    const interval = setInterval(fetchStats, 10000);

    return () => clearInterval(interval);
  }, [storeId]);

  return { stats, loading, error };
}
