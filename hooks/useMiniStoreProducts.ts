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
) => `*[_type == "miniStoreProduct" && isActive == true ${collegeId
  ? `&& (!defined(store->college) || store->college._ref == "${collegeId}")`
  : ""
}] | order(_createdAt desc) {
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

      // Don't early return if no college, instead log and continue with global fetch
      if (!college?._id) {
        console.log("No college selected, fetching products globally for guest mode");
      } else if (college) {
        console.log("Fetching products for college:", college._id, college.name);
      }

      // Only fetch products for user's college if available
      const query = QUERY_TEMPLATE(college?._id);
      const data = await sanityClient.fetch<MiniStoreProduct[]>(query);

      console.log(
        `Fetched ${data?.length || 0} mini store products ${college ? `for college ${college.name}` : "globally"}`,
      );

      // Only show products for the user's college; do not fetch all as fallback
      if (!data || data.length === 0) {
        console.log("No products found for this college.");
      }

      console.log(`Fetched ${data?.length || 0} products`);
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

    // Set up real-time listener (web only) - only if we have a college
    const shouldUseRealtime = Platform.OS === "web" && college?._id;
    const query = QUERY_TEMPLATE(college?._id);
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
  }, [college?._id, collegeLoading]);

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
