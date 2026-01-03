import { sanityClient } from '@/lib/sanity';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

export interface MiniStoreProduct {
  _id: string;
  _type: 'miniStoreProduct';
  title: string;
  description?: string;
  price: number;
  discountedPrice?: number;
  images?: Array<{
    _key: string;
    _type: 'image';
    asset: {
      _ref: string;
      _type: 'reference';
    };
  }>;
  category?: string;
  stock: number;
  isActive: boolean;
  boosted?: boolean;
  boostLocation?: 'homepage' | 'miniStore';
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
      _type: 'image';
      asset: {
        _ref: string;
        _type: 'reference';
      };
    };
    rating?: number;
    isVerified?: boolean;
  };
}

const QUERY = `*[_type == "miniStoreProduct" && isActive == true] | order(_createdAt desc) {
  _id,
  _type,
  _createdAt,
  title,
  description,
  price,
  discountedPrice,
  images,
  category,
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
    isVerified
  }
}`;

export function useMiniStoreProducts() {
  const [products, setProducts] = useState<MiniStoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Initial fetch
    fetchProducts();

    // Set up real-time listener (web only)
    // Sanity listen relies on browser EventSource/WebSocket behavior and can fail on React Native.
    const shouldUseRealtime = Platform.OS === 'web';
    const subscription = shouldUseRealtime
      ? sanityClient
          .listen(QUERY)
          .subscribe({
            next: (update) => {
              console.log('Mini store products updated:', update);
              // Refetch when data changes
              fetchProducts();
            },
            error: (err) => {
              console.error('Subscription error:', err);
              // Don't block product fetching if realtime fails
            },
          })
      : null;

    // Cleanup subscription on unmount
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await sanityClient.fetch<MiniStoreProduct[]>(QUERY);
      setProducts(data || []);
    } catch (err) {
      console.error('Error fetching mini store products:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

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
    const shouldUseRealtime = Platform.OS === 'web';
    const subscription = shouldUseRealtime
      ? sanityClient
          .listen(query, { productId })
          .subscribe({
            next: (update) => {
              console.log('Product updated:', update);
              fetchProduct();
            },
            error: (err) => {
              console.error('Subscription error:', err);
              // Don't block product fetching if realtime fails
            },
          })
      : null;

    async function fetchProduct() {
      try {
        setLoading(true);
        setError(null);
        const data = await sanityClient.fetch<MiniStoreProduct>(query, { productId });
        setProduct(data);
      } catch (err) {
        console.error('Error fetching product:', err);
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
