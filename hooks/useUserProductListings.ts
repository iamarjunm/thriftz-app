import { useAuth } from '@/contexts/AuthContext';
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
  approvalStatus: 'pending' | 'approved' | 'rejected';
};

const QUERY = `*[_type == "productListing" && seller->uid == $uid && isAvailable == true] | order(_createdAt desc) {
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
  isBoosted,
  approvalStatus
}`;

export function useUserProductListings() {
  const [products, setProducts] = useState<ProductListing[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      if (!user?.uid) {
        setProducts([]);
        return;
      }

      const result = await sanityClient.fetch<ProductListing[]>(QUERY, { uid: user.uid });
      setProducts(result);
    } catch (error) {
      console.error('Error fetching user product listings:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, loading, refetch: fetchProducts };
}
