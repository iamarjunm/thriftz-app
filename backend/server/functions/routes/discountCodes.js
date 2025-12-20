// routes/discountCodes.js
const express = require('express');
const router = express.Router();
const { createClient } = require('@sanity/client');

// Sanity client configuration
// NOTE: Replace with your actual Sanity project details
const sanityClient = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  token: process.env.SANITY_TOKEN,
  useCdn: false,
  apiVersion: '2023-01-01',
});

// Helper function for safe number formatting
const toFixed = (num, fixed) => {
  const re = new RegExp('^-?\\d+(?:.\\d{0,' + (fixed || -1) + '})?');
  return Number(num.toString().match(re)[0]);
};

/**
 * @swagger
 * /api/discount-codes/apply:
 * post:
 * ... (same Swagger documentation as before)
 */
router.post('/apply', async (req, res) => {
  const { code, cartTotal, cartItems, userId } = req.body;

  if (!code || typeof cartTotal === 'undefined' || !cartItems) {
    return res.status(400).json({ isValid: false, error: 'Missing required fields: code, cartTotal, or cartItems.' });
  }

  const sanitizedCode = code.toUpperCase();
  const sanitizedCartTotal = Number(cartTotal);
  if (isNaN(sanitizedCartTotal)) {
    return res.status(400).json({ isValid: false, error: 'cartTotal must be a number.' });
  }

  try {
    const query = `*[_type == "discountCode" && code == $code][0]{
      _id,
      code,
      discountType,
      discountValue,
      minimumOrderValue,
      maximumDiscountAmount,
      applicableStores,
      specificStore->{_id},
      usageLimit,
      usagePerUser,
      currentUsage,
      validFrom,
      validUntil,
      isActive,
      isFirstTimeUser
    }`;
    const params = { code: sanitizedCode };
    const discount = await sanityClient.fetch(query, params);

    // 2. Validate the discount code
    if (!discount) {
      return res.status(400).json({ isValid: false, error: 'Invalid discount code.' });
    }

    if (!discount.isActive) {
      return res.status(400).json({ isValid: false, error: 'Discount code is not active.' });
    }
    
    const now = new Date();
    // Use .getTime() for reliable date comparisons
    if (new Date(discount.validFrom).getTime() > now.getTime() || (discount.validUntil && new Date(discount.validUntil).getTime() < now.getTime())) {
        return res.status(400).json({ isValid: false, error: 'Discount code has expired or is not yet active.' });
    }

    if (discount.usageLimit > 0 && discount.currentUsage >= discount.usageLimit) {
      return res.status(400).json({ isValid: false, error: 'Discount code has reached its usage limit.' });
    }

    if (discount.minimumOrderValue && sanitizedCartTotal < discount.minimumOrderValue) {
      return res.status(400).json({ 
        isValid: false, 
        error: `Minimum order value of ₹${discount.minimumOrderValue.toFixed(2)} not met.` 
      });
    }

    // 3. Validate per-user usage limit (placeholder)
    if (userId && discount.usagePerUser > 0) {
      console.log(`User-specific usage check for code ${sanitizedCode} on user ${userId} is not implemented.`);
    }

    // 4. Validate applicable stores
    if (discount.applicableStores === 'specific' && discount.specificStore) {
      const isApplicable = cartItems.some(item => item.storeId === discount.specificStore._id);
      if (!isApplicable) {
        return res.status(400).json({ isValid: false, error: 'This discount code is not valid for items in your cart.' });
      }
    }

    // 5. Calculate the discount amount
    let discountAmount = 0;
    let message = '';

    switch (discount.discountType) {
      case 'percentage':
        discountAmount = (sanitizedCartTotal * discount.discountValue) / 100;
        if (discount.maximumDiscountAmount > 0 && discountAmount > discount.maximumDiscountAmount) {
          discountAmount = discount.maximumDiscountAmount;
          message = `Discount applied. Capped at maximum amount of ₹${discount.maximumDiscountAmount}.`;
        }
        break;
      case 'fixed':
        // Ensure fixed discount doesn't exceed the cart total
        discountAmount = Math.min(sanitizedCartTotal, discount.discountValue);
        break;
      case 'shipping':
        // Return early for shipping discounts
        return res.status(200).json({
          isValid: true,
          discount: {
            code: discount.code,
            type: 'shipping',
            value: 0,
            amount: 0,
            message: 'Free shipping has been applied.',
          },
        });
      default:
        return res.status(400).json({ isValid: false, error: 'Invalid discount type.' });
    }

    // 6. Return the valid discount details
    res.status(200).json({
      isValid: true,
      discount: {
        code: discount.code,
        type: discount.discountType,
        value: discount.discountValue,
        // Use toFixed to ensure two decimal places for currency
        amount: toFixed(discountAmount, 2),
        message: message || 'Discount applied successfully.',
      },
    });

  } catch (err) {
    console.error('Error applying discount code:', err);
    res.status(500).json({ isValid: false, error: 'An unexpected error occurred.' });
  }
});

module.exports = router;