import { sanityClient } from '@/lib/sanity';
import { useCallback, useEffect, useState } from 'react';

export type ProductListing = {
  _id: string;
  _createdAt: string;
  _updatedAt: string;
  title: string;
  slug: {
    current: string;
  };
  description: string;
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  listingType: 'sell' | 'lend';
  price?: number;
  rentalRate?: {
    amount: number;
    duration: 'hour' | 'day' | 'week' | 'month';
    deposit?: number;
  };
  productAge?: {
    years?: number;
    months?: number;
  };
  images: any[] | null;
  isAnonymous: boolean;
  anonymousName?: string;
  seller: {
    _id: string;
    uid?: string;
    fullName: string;
    profileImage?: any;
    email?: string;
    phone?: string;
  };
  location?: {
    lat: number;
    lng: number;
  };
  tags?: string[];
  isAvailable: boolean;
  expirationDate?: string;
  isBoosted: boolean;
};

const QUERY = `*[_type == "productListing" && isAvailable == true] | order(_createdAt desc) {
  _id,
  _createdAt,
  _updatedAt,
  title,
  slug,
  description,
  category,
  condition,
  listingType,
  price,
  rentalRate,
  productAge,
  images,
  isAnonymous,
  anonymousName,
  seller->{
    _id,
    uid,
    fullName,
    profileImage,
    email,
    phone
  },
  location,
  tags,
  isAvailable,
  expirationDate,
  isBoosted
}`;

export function useProductListings() {
  const [products, setProducts] = useState<ProductListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await sanityClient.fetch(QUERY);
      setProducts(data || []);
    } catch (err) {
      console.error('Error fetching product listings:', err);
      setError(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, loading, error, refetch: fetchProducts };
}

export function useProductBySlug(slug: string) {
  const [product, setProduct] = useState<ProductListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const query = `*[_type == "productListing" && slug.current == $slug][0] {
          _id,
          _createdAt,
          _updatedAt,
          title,
          slug,
          description,
          category,
          condition,
          listingType,
          price,
          rentalRate,
          productAge,
          images,
          isAnonymous,
          anonymousName,
          seller->{
            _id,
            uid,
            fullName,
            profileImage,
            email,
            phone
          },
          location,
          tags,
          isAvailable,
          expirationDate,
          isBoosted
        }`;
        const data = await sanityClient.fetch(query, { slug });
        setProduct(data);
      } catch (err) {
        console.error('Error fetching product:', err);
        setError(err instanceof Error ? err.message : 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  return { product, loading, error };
}
