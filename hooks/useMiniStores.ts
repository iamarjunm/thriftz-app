import { useEffect, useState } from "react";
import { sanityClient } from "../lib/sanity";

export interface MiniStore {
  _id: string;
  _createdAt: string;
  name: string;
  slug: { current: string };
  description?: string;
  coverImage?: any;
  logo?: any;
  categories: string;
  paymentOptions: string[];
  contactLink?: string;
  subscriptionPlan: "starter" | "boosted" | "premium";
  bannerImages?: any[];
  owner: {
    _id: string;
    name: string;
    email: string;
  };
  college?: {
    _id: string;
    name: string;
  };
  productCount?: number;
  rating?: number;
  totalReviews?: number;
  averageRating?: number;
}

// Fetch ALL stores — no college filter. College filtering is handled
// at the product level (useMiniStoreProducts), not at the store level.
const ALL_STORES_QUERY = `*[_type == "miniStore"] | order(_createdAt desc) {
  _id,
  _createdAt,
  name,
  slug,
  description,
  coverImage,
  logo,
  categories,
  paymentOptions,
  contactLink,
  subscriptionPlan,
  bannerImages,
  owner->{
    _id,
    name,
    email
  },
  college->{
    _id,
    name
  },
  "productCount": count(*[_type == "miniStoreProduct" && references(^._id) && (status == "active" || isActive == true)]),
  "totalReviews": count(*[_type == "miniStoreReview" && references(^._id) && isApproved == true]),
  "averageRating": math::avg(*[_type == "miniStoreReview" && references(^._id) && isApproved == true].rating),
  "rating": coalesce(math::avg(*[_type == "miniStoreReview" && references(^._id) && isApproved == true].rating), 0)
}`;

// Keep this for backwards compatibility if used elsewhere
const STORES_QUERY_TEMPLATE = (collegeId?: string) => collegeId
  ? `*[_type == "miniStore" && college._ref == "${collegeId}"] | order(_createdAt desc) {
  _id, _createdAt, name, slug, description, coverImage, logo, categories,
  paymentOptions, contactLink, subscriptionPlan, bannerImages,
  owner->{ _id, name, email },
  college->{ _id, name },
  "productCount": count(*[_type == "miniStoreProduct" && references(^._id) && (status == "active" || isActive == true)]),
  "totalReviews": count(*[_type == "miniStoreReview" && references(^._id) && isApproved == true]),
  "rating": coalesce(math::avg(*[_type == "miniStoreReview" && references(^._id) && isApproved == true].rating), 0)
}`
  : ALL_STORES_QUERY;

const SINGLE_STORE_QUERY = `*[_type == "miniStore" && _id == $storeId][0] {
  _id,
  _createdAt,
  name,
  slug,
  description,
  coverImage,
  logo,
  categories,
  paymentOptions,
  contactLink,
  subscriptionPlan,
  bannerImages,
  owner->{
    _id,
    name,
    email
  },
  college->{
    _id,
    name
  },
  "productCount": count(*[_type == "miniStoreProduct" && references(^._id) && (status == "active" || isActive == true)]),
  "totalReviews": count(*[_type == "miniStoreReview" && references(^._id) && isApproved == true]),
  "averageRating": math::avg(*[_type == "miniStoreReview" && references(^._id) && isApproved == true].rating),
  "rating": coalesce(math::avg(*[_type == "miniStoreReview" && references(^._id) && isApproved == true].rating), 0)
}`;

const STORE_BY_SLUG_QUERY = `*[_type == "miniStore" && slug.current == $slug][0] {
  _id,
  _createdAt,
  name,
  slug,
  description,
  coverImage,
  logo,
  categories,
  paymentOptions,
  contactLink,
  subscriptionPlan,
  bannerImages,
  owner->{
    _id,
    name,
    email
  },
  college->{
    _id,
    name
  },
  "productCount": count(*[_type == "miniStoreProduct" && store._ref == ^._id && isActive == true]),
  "rating": 4.5,
  "totalReviews": count(*[_type == "miniStoreReview" && store._ref == ^._id && isApproved == true]),
  "averageRating": math::avg(*[_type == "miniStoreReview" && store._ref == ^._id && isApproved == true].rating)
}`;

export function useMiniStores() {
  const [stores, setStores] = useState<MiniStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let subscription: any;

    const fetchStores = async () => {
      try {
        setLoading(true);
        const query = ALL_STORES_QUERY;

        const data = await sanityClient.fetch(query);
        setStores(data || []);
        setError(null);
      } catch (err) {
        console.error("Error fetching stores:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch stores");
      } finally {
        setLoading(false);
      }
    };

    fetchStores();

    // Real-time listener for live Sanity updates
    subscription = sanityClient.listen(ALL_STORES_QUERY).subscribe(
      (_update: any) => {
        fetchStores();
      },
      (err: any) => {
        console.error("Listener error:", err);
      },
    );

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []); // No dependency on college — always show all stores

  const refetch = async () => {
    try {
      setLoading(true);
      const data = await sanityClient.fetch(ALL_STORES_QUERY);
      setStores(data || []);
      setError(null);
    } catch (err) {
      console.error("Error refetching stores:", err);
      setError(err instanceof Error ? err.message : "Failed to refetch stores");
    } finally {
      setLoading(false);
    }
  };

  return { stores, loading, error, refetch };
}

export function useMiniStore(storeId: string | null) {
  const [store, setStore] = useState<MiniStore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!storeId) {
      setStore(null);
      setLoading(false);
      return;
    }

    let subscription: any;

    const fetchStore = async () => {
      try {
        setLoading(true);
        const data = await sanityClient.fetch(SINGLE_STORE_QUERY, { storeId });
        setStore(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching store:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch store");
      } finally {
        setLoading(false);
      }
    };

    fetchStore();

    // Set up real-time listener on all platforms
    subscription = sanityClient
      .listen(SINGLE_STORE_QUERY, { storeId })
      .subscribe((update: any) => {
        console.log("Single store update received:", update);
        fetchStore(); // Refetch when changes occur
      });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [storeId]);

  return { store, loading, error };
}

export function useMiniStoreBySlug(slug: string | null) {
  const [store, setStore] = useState<MiniStore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setStore(null);
      setLoading(false);
      return;
    }

    let subscription: any;

    const fetchStore = async () => {
      try {
        setLoading(true);
        const data = await sanityClient.fetch(STORE_BY_SLUG_QUERY, { slug });
        setStore(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching store by slug:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch store");
      } finally {
        setLoading(false);
      }
    };

    fetchStore();

    // Set up real-time listener on all platforms
    subscription = sanityClient
      .listen(STORE_BY_SLUG_QUERY, { slug })
      .subscribe((update: any) => {
        console.log("Store update received:", update);
        fetchStore(); // Refetch when changes occur
      });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [slug]);

  return { store, loading, error };
}
