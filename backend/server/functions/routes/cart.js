// backend/server/functions/routes/cart.js
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const firebaseAuth = require('../middleware/firebaseauth');
const { sanityClient } = require('../config/sanity');

router.use(firebaseAuth);

async function getUserProfileDocumentIdByUid(uid) {
  const user = await sanityClient.fetch(
    `*[_type == "userProfile" && uid == $uid][0]{ _id }`,
    { uid: String(uid) }
  );
  return user?._id || null;
}

async function ensureUserProfileDocumentId(uid) {
  const existingId = await getUserProfileDocumentIdByUid(uid);
  if (existingId) return existingId;

  const newProfile = {
    _type: 'userProfile',
    uid: String(uid),
    fullName: '',
    email: '',
    phone: null,
    bio: '',
    socialLinks: [],
    joinedDate: new Date().toISOString(),
    monthlyListingsUsed: 0,
    monthlyProductAdsUsed: 0,
    lastListingReset: new Date().toISOString(),
    isAdmin: false,
    cartItems: [],
  };

  const created = await sanityClient.create(newProfile);
  return created?._id || null;
}

function serializeCartItems(items) {
  const safeItems = Array.isArray(items) ? items : [];
  return safeItems.map((item) => ({
    itemId: item._key,
    productId: item.productId,
    title: item.title,
    price: item.price,
    quantity: item.quantity,
    storeName: item.storeName,
    image: item.image,
    selectedSize: item.selectedSize ?? null,
    type: item.type || 'miniStore',
    addedAt: item.addedAt,
  }));
}

function normalizeCartItems(items) {
  const safeItems = Array.isArray(items) ? items : [];
  return safeItems
    .filter((it) => it && typeof it === 'object')
    .map((it) => ({
      _key: it._key || `cart_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
      _type: it._type || 'cartItem',
      productId: String(it.productId || ''),
      title: String(it.title || ''),
      price: Number(it.price || 0),
      quantity: Number(it.quantity || 1),
      storeName: String(it.storeName || 'Mini Store'),
      image: it.image ?? null,
      selectedSize: it.selectedSize ?? null,
      type: it.type || 'miniStore',
      addedAt: it.addedAt || new Date().toISOString(),
    }))
    .filter((it) => it.productId);
}

// Get cart
router.get('/', async (req, res) => {
  try {
    const userId = req.user?.uid;
    const docId = await ensureUserProfileDocumentId(userId);
    if (!docId) {
      return res.status(404).json({ success: false, error: 'User profile not found' });
    }

    const profile = await sanityClient.getDocument(docId);
    const items = serializeCartItems(profile?.cartItems);
    res.json({ success: true, cart: { items } });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch cart' });
  }
});

// Add item to cart
router.post(
  '/items',
  [
    body('productId').isString(),
    body('quantity').optional().isInt({ min: 1 }),
    body('selectedSize').optional().isString(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const userId = req.user?.uid;
      const docId = await ensureUserProfileDocumentId(userId);
      if (!docId) {
        return res.status(404).json({ success: false, error: 'User profile not found' });
      }

      const { productId, quantity = 1, selectedSize } = req.body;

      let product;
      try {
        const productQuery = `*[_type == "miniStoreProduct" && _id == $productId][0]{
          _id,
          title,
          price,
          discountedPrice,
          stock,
          hasSizes,
          sizes[] { _key, size, stock },
          "imageUrl": images[0].asset->url,
          store->{ name }
        }`;
        product = await sanityClient.fetch(productQuery, { productId: String(productId) });
      } catch (e) {
        console.error('Error fetching product from Sanity:', e);
        return res.status(500).json({ success: false, error: 'Failed to fetch product details' });
      }

      if (!product) {
        return res.status(404).json({ success: false, error: 'Product not found' });
      }

      if (product.stock <= 0) {
        return res.status(400).json({ success: false, error: 'Product is out of stock' });
      }

      if (product.hasSizes && !selectedSize) {
        return res.status(400).json({
          success: false,
          error: 'Please select a size',
          requiresSizeSelection: true,
        });
      }

      if (product.hasSizes && selectedSize) {
        const sizeObj = product.sizes?.find((s) => s.size === selectedSize);
        if (!sizeObj || sizeObj.stock <= 0) {
          return res.status(400).json({ success: false, error: 'Selected size is out of stock' });
        }
      }

      const qty = Number(quantity);
      if (!Number.isFinite(qty) || qty < 1) {
        return res.status(400).json({ success: false, error: 'Quantity must be a number >= 1' });
      }

      const profile = await sanityClient.getDocument(docId);
      const existingItems = Array.isArray(profile?.cartItems) ? profile.cartItems : [];
      const normalized = normalizeCartItems(existingItems);
      const existingIndex = normalized.findIndex((it) =>
        it.productId === product._id && (it.selectedSize ?? null) === (selectedSize ?? null)
      );

      const nowIso = new Date().toISOString();
      const price = Number(product.discountedPrice || product.price);
      const image = product.imageUrl || null;
      const storeName = product.store?.name || 'Mini Store';

      const sizeStock = product.hasSizes && selectedSize ? product.sizes?.find((s) => s.size === selectedSize)?.stock : null;
      const maxStock = typeof sizeStock === 'number' ? sizeStock : Number(product.stock || 0);

      if (existingIndex >= 0) {
        const existingKey = normalized[existingIndex]._key;
        const nextQty = Number(normalized[existingIndex].quantity || 0) + qty;
        if (Number.isFinite(maxStock) && nextQty > maxStock) {
          return res.status(400).json({ success: false, error: `Only ${maxStock} in stock` });
        }

        const updatedItems = normalized.map((it) => {
          if (it._key !== existingKey) return it;
          return {
            ...it,
            quantity: nextQty,
            price,
            title: product.title,
            storeName,
            image,
          };
        });
        await sanityClient.patch(docId).set({ cartItems: updatedItems }).commit();
      } else {
        if (Number.isFinite(maxStock) && qty > maxStock) {
          return res.status(400).json({ success: false, error: `Only ${maxStock} in stock` });
        }
        const newItem = {
          _key: `cart_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
          _type: 'cartItem',
          productId: product._id,
          title: product.title,
          price,
          quantity: qty,
          storeName,
          image,
          selectedSize: selectedSize || null,
          type: 'miniStore',
          addedAt: nowIso,
        };
        await sanityClient.patch(docId).set({ cartItems: [...normalized, newItem] }).commit();
      }

      const updated = await sanityClient.getDocument(docId);
      return res.status(200).json({ success: true, cart: { items: serializeCartItems(updated?.cartItems) } });
    } catch (error) {
      console.error('Error adding to cart:', error);
      res.status(500).json({ success: false, error: 'Failed to add item to cart', details: error.message });
    }
  }
);

// Update cart item quantity
router.patch('/items/:itemId', async (req, res) => {
  try {
    const userId = req.user?.uid;
    const docId = await ensureUserProfileDocumentId(userId);
    if (!docId) {
      return res.status(404).json({ success: false, error: 'User profile not found' });
    }

    const { itemId } = req.params;
    const { quantity } = req.body;

    if (typeof quantity !== 'number' || quantity < 1) {
      return res.status(400).json({ success: false, error: 'Invalid quantity' });
    }

    const profile = await sanityClient.getDocument(docId);
    const existingItems = Array.isArray(profile?.cartItems) ? profile.cartItems : [];
    const normalized = normalizeCartItems(existingItems);
    const item = normalized.find((it) => it._key === itemId);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Item not found in cart' });
    }

    let product;
    try {
      const productQuery = `*[_type == "miniStoreProduct" && _id == $productId][0]{
        _id,
        stock,
        hasSizes,
        sizes[] { size, stock }
      }`;
      product = await sanityClient.fetch(productQuery, { productId: String(item.productId) });
    } catch (e) {
      console.error('Error fetching product for quantity validation:', e);
      return res.status(500).json({ success: false, error: 'Failed to validate stock' });
    }

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const sizeStock = product.hasSizes && item.selectedSize ? product.sizes?.find((s) => s.size === item.selectedSize)?.stock : null;
    const maxStock = typeof sizeStock === 'number' ? sizeStock : Number(product.stock || 0);
    if (Number.isFinite(maxStock) && Number(quantity) > maxStock) {
      return res.status(400).json({ success: false, error: `Only ${maxStock} in stock` });
    }

    const updatedItems = normalized.map((it) => (it._key === itemId ? { ...it, quantity: Number(quantity) } : it));
    await sanityClient.patch(docId).set({ cartItems: updatedItems }).commit();

    const updated = await sanityClient.getDocument(docId);
    res.json({ success: true, cart: { items: serializeCartItems(updated?.cartItems) } });
  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({ success: false, error: 'Failed to update cart item' });
  }
});

// Remove item from cart
router.delete('/items/:itemId', async (req, res) => {
  try {
    const userId = req.user?.uid;
    const docId = await ensureUserProfileDocumentId(userId);
    if (!docId) {
      return res.status(404).json({ success: false, error: 'User profile not found' });
    }

    const { itemId } = req.params;

    const profile = await sanityClient.getDocument(docId);
    const existingItems = Array.isArray(profile?.cartItems) ? profile.cartItems : [];
    const normalized = normalizeCartItems(existingItems);
    const updatedItems = normalized.filter((it) => it._key !== itemId);
    await sanityClient.patch(docId).set({ cartItems: updatedItems }).commit();

    const updated = await sanityClient.getDocument(docId);
    res.json({ success: true, cart: { items: serializeCartItems(updated?.cartItems) } });
  } catch (error) {
    console.error('Error removing item from cart:', error);
    res.status(500).json({ success: false, error: 'Failed to remove item from cart' });
  }
});

// Clear cart
router.delete('/', async (req, res) => {
  try {
    const userId = req.user?.uid;
    const docId = await ensureUserProfileDocumentId(userId);
    if (!docId) {
      return res.status(404).json({ success: false, error: 'User profile not found' });
    }

    await sanityClient
      .patch(docId)
      .set({ cartItems: [] })
      .commit();

    res.json({ success: true, cart: { items: [] } });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ success: false, error: 'Failed to clear cart' });
  }
});

module.exports = router;