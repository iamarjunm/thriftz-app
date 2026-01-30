import { sanityClient } from "@/lib/sanity";
import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";

export interface Purchase {
  _id: string;
  _type: "purchase";
  userId: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    image?: string;
  }>;
  totalAmount: number;
  status: "pending" | "completed" | "cancelled";
  createdAt: string;
  updatedAt: string;
}

export function useUserPurchases(userId?: string) {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchPurchases = useCallback(async () => {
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

    try {
      const results = await sanityClient.fetch(query, { userId });
      setPurchases(results || []);
    } catch (err) {
      console.error("Error fetching purchases:", err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchPurchases();

    if (!userId) return;

    // Set up real-time listener for purchases (web only)
    const shouldUseRealtime = Platform.OS === "web";
    if (!shouldUseRealtime) return;

    const subscription = sanityClient
      .listen(`*[_type == "purchase" && userId == $userId]`, { userId })
      .subscribe({
        next: (update) => {
          console.log("Purchase update detected:", update);
          fetchPurchases();
        },
        error: (err) => {
          console.error("Real-time purchase listener error:", err);
        },
      });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchPurchases, userId]);

  return { purchases, loading, error, refetch: fetchPurchases };
}
