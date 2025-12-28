// backend/server/functions/routes/cart.js
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { auth } = require('firebase-admin');
const Cart = require('../../models/Cart');
const { sanityClient } = require('../../config/sanity');

// Get cart
router.get('/', async (req, res) => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.json({ success: true, cart: { items: [] } });
    }

    res.json({ success: true, cart: serializeCart(cart) });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch cart' });
  }
});

// Add item to cart
router.post(
  '/items',
  [
    body('productId').optional().isString(),
    body('id').optional().isString(),
    body('title').optional().isString(),
    body('price').optional().isNumeric(),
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
      if (!userId) {
        return res.status(401).json({ success: false, error: 'Authentication required' });
      }

      const { productId, quantity = 1, selectedSize } = req.body;
      let { id, title, price, condition, storeName, type, image } = req.body;

      // If productId is provided, fetch product details from Sanity
      if (productId) {
        try {
          const productQuery = `*[_type == "miniStoreProduct" && _id == $productId][0]{
            _id,
            title,
            price,
            discountedPrice,
            stock,
            hasSizes,
            sizes[] {
              _key,
              size,
              stock
            },
            "imageUrl": images[0].asset->url,
            store->{
              name
            }
          }`;

          const product = await sanityClient.fetch(
            productQuery,
            { productId: String(productId) }
          );

          if (!product) {
            return res.status(404).json({ success: false, error: 'Product not found' });
          }

          // Check stock
          if (product.stock <= 0) {
            return res.status(400).json({ success: false, error: 'Product is out of stock' });
          }

          // If product has sizes and no size is selected, return error
          if (product.hasSizes && !selectedSize) {
            return res.status(400).json({ 
              success: false, 
              error: 'Please select a size',
              requiresSizeSelection: true
            });
          }

          // If product has sizes, validate the selected size
          if (product.hasSizes && selectedSize) {
            const sizeObj = product.sizes?.find(s => s.size === selectedSize);
            if (!sizeObj || sizeObj.stock <= 0) {
              return res.status(400).json({ 
                success: false, 
                error: 'Selected size is out of stock' 
              });
            }
          }

          // Set the product details
          id = product._id;
          title = product.title;
          price = product.discountedPrice || product.price;
          type = 'miniStore';
          storeName = product.store?.name;
          image = product.imageUrl || null;

        } catch (error) {
          console.error('Error fetching product from Sanity:', error);
          return res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch product details' 
          });
        }
      }

      // Validate required fields
      if (!id || !title || typeof price !== 'number' || !type) {
        return res.status(400).json({ 
          success: false, 
          error: 'Missing required fields: id, title, price, type.' 
        });
      }

      const qty = Number(quantity);
      if (!Number.isFinite(qty) || qty < 1) {
        return res.status(400).json({ 
          success: false, 
          error: 'Quantity must be a number >= 1' 
        });
      }

      // Find or create cart
      let cart = await Cart.findOne({ userId });
      if (!cart) {
        cart = new Cart({ userId, items: [] });
      }

      // Check if item already exists in cart
      const existingItemIndex = cart.items.findIndex(
        item => item.id === String(id) && 
               (!selectedSize || item.selectedSize === selectedSize)
      );

      if (existingItemIndex >= 0) {
        // Update quantity if item exists
        cart.items[existingItemIndex].quantity += qty;
      } else {
        // Add new item to cart
        cart.items.push({
          id: String(id),
          title: String(title),
          price: Number(price),
          quantity: qty,
          condition: condition ? String(condition) : 'New',
          storeName: storeName ? String(storeName) : 'Mini Store',
          type: String(type),
          image: image || null,
          selectedSize: selectedSize || null,
          addedAt: new Date()
        });
      }

      await cart.save();
      res.status(200).json({ 
        success: true, 
        cart: serializeCart(cart) 
      });

    } catch (error) {
      console.error('Error adding to cart:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to add item to cart',
        details: error.message 
      });
    }
  }
);

// Update cart item quantity
router.patch('/items/:itemId', async (req, res) => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const { itemId } = req.params;
    const { quantity, selectedSize } = req.body;

    if (typeof quantity !== 'number' || quantity < 1) {
      return res.status(400).json({ success: false, error: 'Invalid quantity' });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(
      item => item._id.toString() === itemId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ success: false, error: 'Item not found in cart' });
    }

    // If the item has a selected size, make sure to match it
    if (selectedSize && cart.items[itemIndex].selectedSize !== selectedSize) {
      return res.status(400).json({ 
        success: false, 
        error: 'Item with selected size not found' 
      });
    }

    cart.items[itemIndex].quantity = quantity;
    await cart.save();

    res.json({ success: true, cart: serializeCart(cart) });
  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({ success: false, error: 'Failed to update cart item' });
  }
});

// Remove item from cart
router.delete('/items/:itemId', async (req, res) => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const { itemId } = req.params;
    const { selectedSize } = req.query;

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Cart not found' });
    }

    const initialLength = cart.items.length;
    
    // Filter out the item to remove, considering the selectedSize if provided
    cart.items = cart.items.filter(item => {
      if (item._id.toString() !== itemId) return true;
      if (selectedSize && item.selectedSize !== selectedSize) return true;
      return false;
    });

    if (cart.items.length === initialLength) {
      return res.status(404).json({ 
        success: false, 
        error: 'Item not found in cart' 
      });
    }

    await cart.save();
    res.json({ success: true, cart: serializeCart(cart) });
  } catch (error) {
    console.error('Error removing item from cart:', error);
    res.status(500).json({ success: false, error: 'Failed to remove item from cart' });
  }
});

// Clear cart
router.delete('/', async (req, res) => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.json({ success: true, message: 'Cart is already empty' });
    }

    cart.items = [];
    await cart.save();

    res.json({ success: true, message: 'Cart cleared successfully' });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ success: false, error: 'Failed to clear cart' });
  }
});

// Helper function to serialize cart for response
function serializeCart(cart) {
  return {
    id: cart._id,
    userId: cart.userId,
    items: cart.items.map(item => ({
      id: item.id,
      title: item.title,
      price: item.price,
      quantity: item.quantity,
      condition: item.condition,
      storeName: item.storeName,
      type: item.type,
      image: item.image,
      selectedSize: item.selectedSize,
      addedAt: item.addedAt
    })),
    createdAt: cart.createdAt,
    updatedAt: cart.updatedAt
  };
}

module.exports = router;