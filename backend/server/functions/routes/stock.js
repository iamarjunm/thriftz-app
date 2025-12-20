const express = require('express');
const router = express.Router();
const { client } = require('../config/sanity');

// Decrease stock when order is completed
router.post('/decrease', async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ error: 'Items array is required' });
    }

    const stockUpdates = [];

    for (const item of items) {
      const { productId, size, quantity } = item;

      if (!productId || !quantity) {
        return res.status(400).json({ error: 'Product ID and quantity are required for each item' });
      }

      // Get current product data
      const product = await client.fetch(`*[_type == "miniStoreProduct" && _id == $productId][0]`, {
        productId
      });

      if (!product) {
        return res.status(404).json({ error: `Product ${productId} not found` });
      }

      let updateData = {};

      if (size && product.sizeStock) {
        // Handle size-specific stock
        const sizeStockArray = product.sizeStock.map(sizeStock => {
          if (sizeStock.size === size) {
            const newStock = Math.max(0, sizeStock.stock - quantity);
            return { ...sizeStock, stock: newStock };
          }
          return sizeStock;
        });

        updateData.sizeStock = sizeStockArray;

        // Update total stock as well
        const totalStock = sizeStockArray.reduce((sum, sizeStock) => sum + sizeStock.stock, 0);
        updateData.stock = totalStock;
      } else {
        // Handle regular stock
        const newStock = Math.max(0, product.stock - quantity);
        updateData.stock = newStock;
      }

      // Update the product in Sanity
      const updateResult = await client
        .patch(productId)
        .set(updateData)
        .commit();

      stockUpdates.push({
        productId,
        size,
        quantityDecreased: quantity,
        newStock: size ? updateData.sizeStock.find(s => s.size === size)?.stock : updateData.stock,
        updated: updateResult
      });
    }

    res.json({
      success: true,
      message: 'Stock updated successfully',
      updates: stockUpdates
    });

  } catch (error) {
    console.error('Error decreasing stock:', error);
    res.status(500).json({ 
      error: 'Failed to decrease stock',
      details: error.message 
    });
  }
});

// Check stock availability before adding to cart
router.post('/check', async (req, res) => {
  try {
    const { productId, size, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    // Get current product data
    const product = await client.fetch(`*[_type == "miniStoreProduct" && _id == $productId][0]`, {
      productId
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    let availableStock = 0;
    let isAvailable = false;

    if (size && product.sizeStock) {
      // Check size-specific stock
      const sizeStock = product.sizeStock.find(s => s.size === size);
      if (sizeStock) {
        availableStock = sizeStock.stock;
        isAvailable = availableStock >= quantity;
      }
    } else {
      // Check regular stock
      availableStock = product.stock || 0;
      isAvailable = availableStock >= quantity;
    }

    res.json({
      productId,
      size,
      requestedQuantity: quantity,
      availableStock,
      isAvailable,
      message: isAvailable 
        ? 'Stock available' 
        : `Only ${availableStock} items available`
    });

  } catch (error) {
    console.error('Error checking stock:', error);
    res.status(500).json({ 
      error: 'Failed to check stock',
      details: error.message 
    });
  }
});

// Get current stock for a product
router.get('/:productId', async (req, res) => {
  try {
    const { productId } = req.params;

    // Get current product data
    const product = await client.fetch(`*[_type == "miniStoreProduct" && _id == $productId][0]{
      _id,
      name,
      stock,
      sizeStock[]{
        size,
        stock
      }
    }`, {
      productId
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const stockInfo = {
      productId: product._id,
      productName: product.name,
      totalStock: product.stock || 0,
      sizeStock: product.sizeStock || [],
      lastUpdated: new Date().toISOString()
    };

    res.json(stockInfo);

  } catch (error) {
    console.error('Error getting product stock:', error);
    res.status(500).json({ 
      error: 'Failed to get product stock',
      details: error.message 
    });
  }
});

// Increase stock (for admin purposes)
router.post('/increase', async (req, res) => {
  try {
    const { productId, size, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({ error: 'Product ID and quantity are required' });
    }

    // Get current product data
    const product = await client.fetch(`*[_type == "miniStoreProduct" && _id == $productId][0]`, {
      productId
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    let updateData = {};

    if (size && product.sizeStock) {
      // Handle size-specific stock
      const sizeStockArray = product.sizeStock.map(sizeStock => {
        if (sizeStock.size === size) {
          return { ...sizeStock, stock: sizeStock.stock + quantity };
        }
        return sizeStock;
      });

      updateData.sizeStock = sizeStockArray;

      // Update total stock as well
      const totalStock = sizeStockArray.reduce((sum, sizeStock) => sum + sizeStock.stock, 0);
      updateData.stock = totalStock;
    } else {
      // Handle regular stock
      updateData.stock = (product.stock || 0) + quantity;
    }

    // Update the product in Sanity
    const updateResult = await client
      .patch(productId)
      .set(updateData)
      .commit();

    res.json({
      success: true,
      message: 'Stock increased successfully',
      productId,
      size,
      quantityIncreased: quantity,
      newStock: size ? updateData.sizeStock.find(s => s.size === size)?.stock : updateData.stock,
      updated: updateResult
    });

  } catch (error) {
    console.error('Error increasing stock:', error);
    res.status(500).json({ 
      error: 'Failed to increase stock',
      details: error.message 
    });
  }
});

module.exports = router;
