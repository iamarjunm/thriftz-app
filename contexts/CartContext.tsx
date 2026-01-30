import { auth } from "@/lib/firebase";
import { sanityClient } from "@/lib/sanity";
import { getUid } from "@/lib/userProfileUtils";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartItem = {
  itemId: string;
  productId: string;
  title: string;
  price: number;
  quantity: number;
  storeName: string;
  image: string | null;
  selectedSize: string | null;
  type: string;
  addedAt?: string;
};

type CartState = {
  items: CartItem[];
};

type CartContextType = {
  cart: CartState;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addItem: (params: {
    productId: string;
    quantity?: number;
    selectedSize?: string | null;
  }) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clear: () => Promise<void>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

type SanityCartItem = {
  _key: string;
  _type: "cartItem";
  productId: string;
  title: string;
  price: number;
  quantity: number;
  storeName: string;
  image: string | null;
  selectedSize?: string | null;
  type: string;
  addedAt?: string;
};

function serializeCartItems(items: any[]): CartItem[] {
  const safeItems = Array.isArray(items) ? items : [];
  return safeItems
    .filter((it) => it && typeof it === "object")
    .map((it) => ({
      itemId: String(it._key || ""),
      productId: String(it.productId || ""),
      title: String(it.title || ""),
      price: Number(it.price || 0),
      quantity: Number(it.quantity || 1),
      storeName: String(it.storeName || "Mini Store"),
      image: (it.image ?? null) as string | null,
      selectedSize: (it.selectedSize ?? null) as string | null,
      type: String(it.type || "miniStore"),
      addedAt: it.addedAt,
    }))
    .filter((it) => it.itemId && it.productId);
}

function normalizeCartItems(items: any[]): SanityCartItem[] {
  const safeItems = Array.isArray(items) ? items : [];
  return safeItems
    .filter((it) => it && typeof it === "object")
    .map((it) => ({
      _key: String(
        it._key ||
          `cart_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
      ),
      _type: "cartItem" as const,
      productId: String(it.productId || ""),
      title: String(it.title || ""),
      price: Number(it.price || 0),
      quantity: Number(it.quantity || 1),
      storeName: String(it.storeName || "Mini Store"),
      image: (it.image ?? null) as string | null,
      selectedSize: (it.selectedSize ?? null) as string | null,
      type: String(it.type || "miniStore"),
      addedAt: it.addedAt || new Date().toISOString(),
    }))
    .filter((it) => it.productId);
}

async function ensureUserProfileDocId(uid: string) {
  const existing = await sanityClient.fetch<{ _id: string } | null>(
    `*[_type == "userProfile" && uid == $uid][0]{ _id }`,
    { uid },
  );
  if (existing?._id) return existing._id;

  const created = await sanityClient.create({
    _type: "userProfile",
    uid,
    fullName: "User",
    email: "",
    phone: "",
    joinedDate: new Date().toISOString(),
    monthlyListingsUsed: 0,
    monthlyProductAdsUsed: 0,
    lastListingReset: new Date().toISOString(),
    extraListingsPurchased: 0,
    cartItems: [],
  });
  return created._id;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartState>({ items: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const uid = await getUid();
      const docId = await ensureUserProfileDocId(uid);
      const profile = await sanityClient.getDocument<any>(docId);
      setCart({ items: serializeCartItems(profile?.cartItems || []) });
    } catch (e: any) {
      setError(e?.message || "Failed to load cart");
      setCart({ items: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  const addItem = useCallback(
    async (params: {
      productId: string;
      quantity?: number;
      selectedSize?: string | null;
    }) => {
      // Prevent multiple simultaneous operations
      if (loading) return;

      setLoading(true);
      setError(null);
      try {
        const uid = await getUid();
        const docId = await ensureUserProfileDocId(uid);

        const qty = Number(params.quantity ?? 1);
        if (!Number.isFinite(qty) || qty < 1)
          throw new Error("Quantity must be >= 1");

        const selectedSize = params.selectedSize ?? null;

        // Fetch product and profile in parallel for better performance
        const [product, profile] = await Promise.all([
          sanityClient.fetch<any>(
            `*[_type == "miniStoreProduct" && _id == $productId][0]{
            _id,
            title,
            price,
            discountedPrice,
            stock,
            hasSizes,
            sizes[] { _key, size, stock },
            "imageUrl": images[0].asset->url,
            store->{ name }
          }`,
            { productId: String(params.productId) },
          ),
          sanityClient.getDocument<any>(docId),
        ]);

        if (!product) throw new Error("Product not found");
        if (Number(product.stock || 0) <= 0)
          throw new Error("Product is out of stock");

        if (product.hasSizes && !selectedSize) {
          throw new Error("Please select a size");
        }

        if (product.hasSizes && selectedSize) {
          const sizeObj = product.sizes?.find(
            (s: any) => s.size === selectedSize,
          );
          if (!sizeObj || Number(sizeObj.stock || 0) <= 0) {
            throw new Error("Selected size is out of stock");
          }
        }

        const existingItems = normalizeCartItems(profile?.cartItems || []);
        const existingIndex = existingItems.findIndex(
          (it) =>
            it.productId === product._id &&
            (it.selectedSize ?? null) === (selectedSize ?? null),
        );

        const price = Number(product.discountedPrice || product.price || 0);
        const image = product.imageUrl || null;
        const storeName = product.store?.name || "Mini Store";
        const sizeStock =
          product.hasSizes && selectedSize
            ? product.sizes?.find((s: any) => s.size === selectedSize)?.stock
            : null;
        const maxStock =
          typeof sizeStock === "number"
            ? sizeStock
            : Number(product.stock || 0);

        let updatedItems: SanityCartItem[];
        if (existingIndex >= 0) {
          const nextQty =
            Number(existingItems[existingIndex].quantity || 0) + qty;
          if (Number.isFinite(maxStock) && nextQty > maxStock) {
            throw new Error(`Only ${maxStock} in stock`);
          }
          const existingKey = existingItems[existingIndex]._key;
          updatedItems = existingItems.map((it) =>
            it._key === existingKey
              ? {
                  ...it,
                  quantity: nextQty,
                  price,
                  title: product.title,
                  storeName,
                  image,
                }
              : it,
          );
        } else {
          if (Number.isFinite(maxStock) && qty > maxStock) {
            throw new Error(`Only ${maxStock} in stock`);
          }
          const nowIso = new Date().toISOString();
          const newItem: SanityCartItem = {
            _key: `cart_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
            _type: "cartItem",
            productId: String(product._id),
            title: String(product.title || ""),
            price,
            quantity: qty,
            storeName,
            image,
            selectedSize,
            type: "miniStore",
            addedAt: nowIso,
          };
          updatedItems = [...existingItems, newItem];
        }

        // Use patch with returnDocuments to get updated profile in one call
        const updatedProfile = await sanityClient
          .patch(docId)
          .set({ cartItems: updatedItems })
          .commit({ returnDocuments: true });

        setCart({ items: serializeCartItems(updatedProfile?.cartItems || []) });
      } catch (e: any) {
        setError(e?.message || "Failed to add item");
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [loading],
  );

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      // Prevent multiple simultaneous operations
      if (loading) return;

      setLoading(true);
      setError(null);
      try {
        const qty = Number(quantity);
        if (!Number.isFinite(qty) || qty < 1)
          throw new Error("Invalid quantity");

        const uid = await getUid();
        const docId = await ensureUserProfileDocId(uid);

        // Fetch profile and product in parallel
        const [profile, product] = await Promise.all([
          sanityClient.getDocument<any>(docId),
          sanityClient.fetch<any>(
            `*[_type == "miniStoreProduct" && _id == $productId][0]{
            _id,
            stock,
            hasSizes,
            sizes[] { size, stock }
          }`,
            { productId: String(itemId.split("_")[1]) }, // Extract productId from itemId
          ),
        ]);

        const existingItems = normalizeCartItems(profile?.cartItems || []);
        const item = existingItems.find((it) => it._key === itemId);
        if (!item) throw new Error("Item not found in cart");

        if (!product) throw new Error("Product not found");
        const sizeStock =
          product.hasSizes && item.selectedSize
            ? product.sizes?.find((s: any) => s.size === item.selectedSize)
                ?.stock
            : null;
        const maxStock =
          typeof sizeStock === "number"
            ? sizeStock
            : Number(product.stock || 0);
        if (Number.isFinite(maxStock) && qty > maxStock)
          throw new Error(`Only ${maxStock} in stock`);

        const updatedItems = existingItems.map((it) =>
          it._key === itemId ? { ...it, quantity: qty } : it,
        );

        // Use patch with returnDocuments to get updated profile in one call
        const updatedProfile = await sanityClient
          .patch(docId)
          .set({ cartItems: updatedItems })
          .commit({ returnDocuments: true });

        setCart({ items: serializeCartItems(updatedProfile?.cartItems || []) });
      } catch (e: any) {
        setError(e?.message || "Failed to update quantity");
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [loading],
  );

  const removeItem = useCallback(async (itemId: string) => {
    setLoading(true);
    setError(null);
    try {
      const uid = await getUid();
      const docId = await ensureUserProfileDocId(uid);
      const profile = await sanityClient.getDocument<any>(docId);
      const existingItems = normalizeCartItems(profile?.cartItems || []);
      const updatedItems = existingItems.filter((it) => it._key !== itemId);
      await sanityClient.patch(docId).set({ cartItems: updatedItems }).commit();
      const updatedProfile = await sanityClient.getDocument<any>(docId);
      setCart({ items: serializeCartItems(updatedProfile?.cartItems || []) });
    } catch (e: any) {
      setError(e?.message || "Failed to remove item");
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const uid = await getUid();
      const docId = await ensureUserProfileDocId(uid);
      await sanityClient.patch(docId).set({ cartItems: [] }).commit();
      setCart({ items: [] });
    } catch (e: any) {
      setError(e?.message || "Failed to clear cart");
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Load cart when auth state is ready
    const unsub = auth.onAuthStateChanged((u) => {
      if (u) refresh();
      else setCart({ items: [] });
    });
    return () => unsub();
  }, [refresh]);

  const value = useMemo(
    () => ({
      cart,
      loading,
      error,
      refresh,
      addItem,
      updateQuantity,
      removeItem,
      clear,
    }),
    [cart, loading, error, refresh, addItem, updateQuantity, removeItem, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
