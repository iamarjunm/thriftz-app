import { sanityClient } from "@/lib/sanity";
import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";
import { useUserCollege } from "./useUserCollege";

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
  condition: "new" | "like-new" | "good" | "fair" | "poor";
  listingType: "sell" | "lend";
  price?: number;
  rentalRate?: {
    amount: number;
    duration: "hour" | "day" | "week" | "month";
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
    college?: {
      _id: string;
      name: string;
    };
  };
  college?: {
    _id: string;
    name: string;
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

const QUERY_TEMPLATE = (
  collegeId?: string,
) => `*[_type == "productListing" && !isAvailable != true ${collegeId ? `&& seller->college._ref == "${collegeId}"` : ""
} && (!defined(approvalStatus) || approvalStatus == "approved")] | order(_createdAt desc) {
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
    phone,
    college->{
      _id,
      name
    }
  },
  college->{
    _id,
    name
  },
  location,
  tags,
  isAvailable,
  expirationDate,
  isBoosted,
  approvalStatus
}`;

export function useProductListings() {
  const { college, loading: collegeLoading } = useUserCollege();
  const [products, setProducts] = useState<ProductListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Guest mode (no college): fetch all listings globally
      // Logged in: fetch listings from user's college only
      if (!college?._id) {
        console.log("Guest mode: fetching all marketplace listings (not filtered by college)");
      } else {
        console.log(
          "Fetching marketplace products for college:",
          college._id,
          college.name,
        );
      }

      const query = QUERY_TEMPLATE(college?._id);
      const data = await sanityClient.fetch(query);

      console.log(
        `Fetched ${data?.length || 0} marketplace products ${college ? `for ${college.name}` : "(all colleges)"}`,
      );

      setProducts(data || []);
    } catch (err) {
      console.error("Error fetching product listings:", err);
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [college?._id]);

  useEffect(() => {
    // Wait for college to load before fetching
    if (collegeLoading) {
      return;
    }

    // Fetch products
    fetchProducts();

    // Set up real-time listener for product listings (web only)
    const shouldUseRealtime = Platform.OS === "web";
    if (!shouldUseRealtime) {
      return;
    }

    // In guest mode, listen to all listings; otherwise filter by college
    const queryFilter = college?._id
      ? `&& seller->college._ref == "${college._id}"`
      : "";

    const subscription = sanityClient
      .listen(
        `*[_type == "productListing" && !isAvailable != true && (!defined(approvalStatus) || approvalStatus == "approved") ${queryFilter}]`,
      )
      .subscribe({
        next: (update) => {
          console.log("Product listing update detected:", update);
          fetchProducts();
        },
        error: (err) => {
          console.error("Real-time product listener error:", err);
        },
      });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchProducts, college?._id, collegeLoading]);

  return { products, loading, error, refetch: fetchProducts };
}

export function useProductBySlug(slug: string) {
  const { college } = useUserCollege();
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
        const query = `*[_type == "productListing" && (slug.current == $slug || _id == $slug) && !isAvailable != true && (!defined(approvalStatus) || approvalStatus == "approved") ${college?._id ? `&& seller->college._ref == "${college._id}"` : ""
          }][0] {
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
          college->{
            _id,
            name
          },
          location,
          tags,
          isAvailable,
          expirationDate,
          isBoosted,
          approvalStatus
        }`;
        const data = await sanityClient.fetch(query, { slug });
        setProduct(data);
      } catch (err) {
        console.error("Error fetching product:", err);
        setError(err instanceof Error ? err.message : "Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug, college?._id]);

  return { product, loading, error };
}
