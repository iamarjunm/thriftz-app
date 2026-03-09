import { sanityClient } from "@/lib/sanity";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { useUserCollege } from "./useUserCollege";

export interface MiniStoreProduct {
  _id: string;
  _type: "miniStoreProduct";
  _createdAt: string;
  title: string;
  description?: string;
  price: number;
  discountedPrice?: number;
  images?: Array<{
    _key: string;
    _type: "image";
    asset: {
      _ref: string;
      _type: "reference";
    };
  }>;
  category?: string;
  tags?: string[];
  stock: number;
  isActive: boolean;
  boosted?: boolean;
  boostLocation?: "homepage" | "miniStore";
  boostTime?: number;
  boostedAt?: string;
  hasSizes?: boolean;
  sizes?: Array<{
    _key: string;
    size: string;
    stock: number;
  }>;
  store?: {
    _id: string;
    name: string;
    slug?: {
      current: string;
    };
    logo?: {
      _type: "image";
      asset: {
        _ref: string;
        _type: "reference";
      };
    };
    rating?: number;
    isVerified?: boolean;
  };
  college?: {
    _id: string;
    name: string;
  };
}

const QUERY_TEMPLATE = (
  collegeId?: string,
) => `*[_type == "miniStoreProduct" && isActive == true] | order(_createdAt desc) {
  _id,
  _type,
  _createdAt,
  title,
  description,
  price,
  discountedPrice,
  images,
  category,
  tags,
  stock,
  isActive,
  boosted,
  boostLocation,
  boostTime,
  boostedAt,
  hasSizes,
  sizes,
  store->{
    _id,
    name,
    slug,
    logo,
    rating,
    isVerified,
    college->{
      _id,
      name
    }
  }
}`;

export function useMiniStoreProducts() {
  const { college, loading: collegeLoading } = useUserCollege();
  const [products, setProducts] = useState<MiniStoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all mini store products (available to all colleges)
      console.log("Fetching all mini store products");

      const query = QUERY_TEMPLATE();
      const data = await sanityClient.fetch<MiniStoreProduct[]>(query);

      console.log(`Fetched ${data?.length || 0} mini store products`);

      if (!data || data.length === 0) {
        console.log("No mini store products found.");
      }
      setProducts(data || []);
    } catch (err) {
      console.error("Error fetching mini store products:", err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Wait for college to load before fetching
    if (collegeLoading) {
      return;
    }

    // Fetch products
    fetchProducts();

    // Set up real-time listener (web only)
    const shouldUseRealtime = Platform.OS === "web";
    const query = QUERY_TEMPLATE();
    const subscription = shouldUseRealtime
      ? sanityClient.listen(query).subscribe({
        next: (update) => {
          // Refetch when data changes
          fetchProducts();
        },
        error: (err) => {
          console.error("Subscription error:", err);
          // Don't block product fetching if realtime fails
        },
      })
      : null;

    // Cleanup subscription on unmount
    return () => {
      subscription?.unsubscribe();
    };
  }, [collegeLoading]);

  const refetch = () => {
    fetchProducts();
  };

  return {
    products,
    loading,
    error,
    refetch,
  };
}

// Hook to fetch a single product by ID
export function useMiniStoreProduct(productId: string) {
  const [product, setProduct] = useState<MiniStoreProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!productId) {
      setLoading(false);
      return;
    }

    const query = `*[_type == "miniStoreProduct" && _id == $productId][0] {
      _id,
      _type,
      _createdAt,
      title,
      description,
      price,
      discountedPrice,
      images,
      category,
      tags,
      stock,
      isActive,
      boosted,
      boostLocation,
      boostTime,
      boostedAt,
      hasSizes,
      sizes,
      store->{
        _id,
        name,
        slug,
        logo,
        rating,
        isVerified,
        description,
        contactEmail,
        contactPhone
      }
    }`;

    // Initial fetch
    fetchProduct();

    // Set up real-time listener (web only)
    const shouldUseRealtime = Platform.OS === "web";
    const subscription = shouldUseRealtime
      ? sanityClient.listen(query, { productId }).subscribe({
        next: (update) => {
          console.log("Product updated:", update);
          fetchProduct();
        },
        error: (err) => {
          console.error("Subscription error:", err);
          // Don't block product fetching if realtime fails
        },
      })
      : null;

    async function fetchProduct() {
      try {
        setLoading(true);
        setError(null);
        const data = await sanityClient.fetch<MiniStoreProduct>(query, {
          productId,
        });
        setProduct(data);
      } catch (err) {
        console.error("Error fetching product:", err);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    }

    return () => {
      subscription?.unsubscribe();
    };
  }, [productId]);

  return {
    product,
    loading,
    error,
  };
}
