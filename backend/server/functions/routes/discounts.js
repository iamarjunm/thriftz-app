const express = require('express');
const { client } = require('../config/sanity');

const router = express.Router();

// Apply discount code
router.post('/apply', async (req, res) => {
  try {
    const { code, storeId } = req.body;
    
    if (!code || !storeId) {
      return res.status(400).json({ error: 'Code and storeId are required' });
    }

    const query = `*[_type == "discountCode" && code == $code && store._ref == $storeId && isActive == true && (validUntil >= now() || !defined(validUntil))][0]`;
    const params = { code, storeId };
    
    const discount = await client.fetch(query, params);

    if (!discount) {
      return res.status(404).json({ error: 'Invalid or expired discount code' });
    }

    res.json({
      _id: discount._id,
      code: discount.code,
      discountType: discount.discountType,
      discountValue: discount.discountValue,
      minOrderValue: discount.minOrderValue,
      maxDiscount: discount.maxDiscount,
      usageLimit: discount.usageLimit,
      timesUsed: discount.timesUsed || 0
    });
  } catch (error) {
    console.error('Error applying discount code:', error);
    res.status(500).json({ error: 'Failed to apply discount code' });
  }
});

// Get all discount codes for a store (admin only)
router.get('/store/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;
    
    const query = `*[_type == "discountCode" && store._ref == $storeId] | order(_createdAt desc)`;
    const params = { storeId };
    
    const discounts = await client.fetch(query, params);
    res.json(discounts);
  } catch (error) {
    console.error('Error fetching discount codes:', error);
    res.status(500).json({ error: 'Failed to fetch discount codes' });
  }
});

// Create new discount code (admin only)
router.post('/', async (req, res) => {
  try {
    const {
      code,
      storeId,
      discountType,
      discountValue,
      minOrderValue = 0,
      maxDiscount,
      usageLimit,
      validUntil,
      isActive = true
    } = req.body;

    if (!code || !storeId || !discountType || !discountValue) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if code already exists
    const existingCode = await client.fetch(
      `*[_type == "discountCode" && code == $code && store._ref == $storeId][0]`,
      { code, storeId }
    );

    if (existingCode) {
      return res.status(400).json({ error: 'Discount code already exists for this store' });
    }

    const newDiscount = {
      _type: 'discountCode',
      code,
      store: {
        _type: 'reference',
        _ref: storeId
      },
      discountType,
      discountValue: Number(discountValue),
      minOrderValue: Number(minOrderValue) || 0,
      timesUsed: 0,
      isActive: Boolean(isActive)
    };

    if (maxDiscount) newDiscount.maxDiscount = Number(maxDiscount);
    if (usageLimit) newDiscount.usageLimit = Number(usageLimit);
    if (validUntil) newDiscount.validUntil = validUntil;

    const result = await client.create(newDiscount);
    res.status(201).json(result);
  } catch (error) {
    console.error('Error creating discount code:', error);
    res.status(500).json({ error: 'Failed to create discount code' });
  }
});

// Update discount code (admin only)
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Remove immutable fields
    const { _id, _type, _createdAt, store, ...validUpdates } = updates;

    // Convert number fields
    const numberFields = ['discountValue', 'minOrderValue', 'maxDiscount', 'usageLimit', 'timesUsed'];
    const processedUpdates = {};
    
    Object.entries(validUpdates).forEach(([key, value]) => {
      if (numberFields.includes(key) && value !== undefined) {
        processedUpdates[key] = Number(value);
      } else if (value !== undefined) {
        processedUpdates[key] = value;
      }
    });

    const updated = await client
      .patch(id)
      .set(processedUpdates)
      .commit();

    res.json(updated);
  } catch (error) {
    console.error('Error updating discount code:', error);
    res.status(500).json({ error: 'Failed to update discount code' });
  }
});

// Delete discount code (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await client.delete(id);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting discount code:', error);
    res.status(500).json({ error: 'Failed to delete discount code' });
  }
});

module.exports = router;
