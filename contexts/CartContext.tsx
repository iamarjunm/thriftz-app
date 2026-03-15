import { auth } from "@/lib/firebase";
import { sanityClient, sanityCreate, sanityPatch } from "@/lib/sanity";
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
  image?: string;
  selectedSize?: string;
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
    .map((it) => {
      const baseItem: SanityCartItem = {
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
        type: String(it.type || "miniStore"),
        addedAt: it.addedAt || new Date().toISOString(),
      };
      
      if (it.image) baseItem.image = String(it.image);
      if (it.selectedSize) baseItem.selectedSize = String(it.selectedSize);

      return baseItem;
    })
    .filter((it) => it.productId);
}

const noCdnClient = sanityClient.withConfig({ useCdn: false });

async function ensureUserProfileDocId(uid: string) {
  const existing = await noCdnClient.fetch<{ _id: string } | null>(
    `*[_type == "userProfile" && uid == $uid][0]{ _id }`,
    { uid },
  );
  if (existing?._id) return existing._id;

  const created = await sanityCreate("userProfile", {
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
  if (!created?._id) {
    throw new Error("Failed to create user profile");
  }
  return String(created._id);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartState>({ items: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Queue to serialize cart operations and prevent race conditions
  const queueRef = React.useRef<Promise<void>>(Promise.resolve());

  const enqueue = useCallback(<T,>(operation: () => Promise<T>): Promise<T> => {
    return new Promise<T>((resolve, reject) => {
      queueRef.current = queueRef.current
        .then(() => operation())
        .then(resolve)
        .catch(reject);
    });
  }, []);

  const refresh = useCallback(async () => {
    return enqueue(async () => {
    setLoading(true);
    setError(null);
    try {
      const uid = await getUid();
      const docId = await ensureUserProfileDocId(uid);
      const profile = await noCdnClient.getDocument<any>(docId);
      setCart({ items: serializeCartItems(profile?.cartItems || []) });
    } catch (e: any) {
      setError(e?.message || "Failed to load cart");
      setCart({ items: [] });
    } finally {
      setLoading(false);
    }
    });
  }, [enqueue]);

  const addItem = useCallback(
    async (params: {
      productId: string;
      quantity?: number;
      selectedSize?: string | null;
    }) => {
      return enqueue(async () => {
      // Allow concurrent adds, but just set loading
      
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
          noCdnClient.fetch<any>(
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
          noCdnClient.getDocument<any>(docId),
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
          updatedItems = existingItems.map((it) => {
            if (it._key === existingKey) {
              const updatedItem: SanityCartItem = {
                  ...it,
                  quantity: nextQty,
                  price,
                  title: product.title,
                  storeName,
              };
              if (image) updatedItem.image = image;
              return updatedItem;
            }
            return it;
          });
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
            type: "miniStore",
            addedAt: nowIso,
          };
          
          if (image) newItem.image = image;
          if (selectedSize) newItem.selectedSize = selectedSize;
          
          updatedItems = [...existingItems, newItem];
        }

        // Patch via backend (Sanity token stays server-side)
        await sanityPatch(docId, { cartItems: updatedItems });
        // Optimistically update the cart state with the fully known updatedItems
        // backend patch may not return the full document
        setCart({ items: serializeCartItems(updatedItems) });
      } catch (e: any) {
        setError(e?.message || "Failed to add item");
        throw e;
      } finally {
        setLoading(false);
      }
      });
    },
    [enqueue],
  );

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      return enqueue(async () => {
      // Allow concurrent updates
      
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
          noCdnClient.getDocument<any>(docId),
          noCdnClient.fetch<any>(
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

        await sanityPatch(docId, { cartItems: updatedItems });
        setCart({ items: serializeCartItems(updatedItems) });
      } catch (e: any) {
        setError(e?.message || "Failed to update quantity");
        throw e;
      } finally {
        setLoading(false);
      }
      });
    },
    [enqueue],
  );

  const removeItem = useCallback(async (itemId: string) => {
    return enqueue(async () => {
    setLoading(true);
    setError(null);
    try {
      const uid = await getUid();
      const docId = await ensureUserProfileDocId(uid);
      const profile = await noCdnClient.getDocument<any>(docId);
      const existingItems = normalizeCartItems(profile?.cartItems || []);
      const updatedItems = existingItems.filter((it) => it._key !== itemId);
      await sanityPatch(docId, { cartItems: updatedItems });
      setCart({ items: serializeCartItems(updatedItems) });
    } catch (e: any) {
      setError(e?.message || "Failed to remove item");
      throw e;
    } finally {
      setLoading(false);
    }
    });
  }, [enqueue]);

  const clear = useCallback(async () => {
    return enqueue(async () => {
    setLoading(true);
    setError(null);
    try {
      const uid = await getUid();
      const docId = await ensureUserProfileDocId(uid);
      await sanityPatch(docId, { cartItems: [] });
      setCart({ items: [] });
    } catch (e: any) {
      setError(e?.message || "Failed to clear cart");
      throw e;
    } finally {
      setLoading(false);
    }
    });
  }, [enqueue]);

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
