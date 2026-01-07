import { sanityClient } from '@/lib/sanity';
import { useEffect, useState } from 'react';

export interface Purchase {
  _id: string;
  _type: 'purchase';
  userId: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    image?: string;
  }>;
  totalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export function useUserPurchases(userId?: string) {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId) {
      setPurchases([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Query for user purchases
    const query = `*[_type == "purchase" && userId == $userId] | order(createdAt desc) {
      _id,
      _type,
      userId,
      items[]{
        productId,
        productName,
        quantity,
        price,
        image
      },
      totalAmount,
      status,
      createdAt,
      updatedAt
    }`;

    sanityClient.fetch(query, { userId })
      .then((results) => {
        setPurchases(results || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching purchases:', err);
        setError(err);
        setLoading(false);
      });

    // Set up real-time listener
    const subscription = sanityClient.listen(query, { userId }, (update) => {
      setPurchases((prev) => {
        const index = prev.findIndex((p) => p._id === update._id);
        if (index >= 0) {
          const newPurchases = [...prev];
          newPurchases[index] = update;
          return newPurchases;
        } else {
          return [...prev, update];
        }
      });
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [userId]);

  return { purchases, loading, error, refetch: () => {} };
}
