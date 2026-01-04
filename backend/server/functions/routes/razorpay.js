const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const { CREDIT_RULES } = require('../config/creditrules');
const { sanityClient } = require('../config/sanity');
const firebaseAuth = require('../middleware/firebaseauth');
const { applyCredits } = require('../services/creditservice');
const razorpayCheckoutPage = require('./razorpayCheckoutPage');

// Initialize Razorpay
console.log('Razorpay Key ID:', process.env.RAZORPAY_KEY_ID);
console.log('Razorpay Key Secret:', process.env.RAZORPAY_KEY_SECRET ? '***' : 'NOT SET');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Hosted checkout page (no native SDK required)
router.use(razorpayCheckoutPage);

// Create Razorpay order
router.post('/create-order', async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt, notes } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const options = {
      amount: Math.round(amount * 100), // Convert to paise
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
      notes: notes || {},
    };

    const order = await razorpay.orders.create(options);
    
    res.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
    });
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    console.error('Error details:', error.message);
    res.status(500).json({ error: 'Failed to create order', details: error.message });
  }
});


// Verify payment signature
router.post('/verify-payment',firebaseAuth, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment details' });
    }

    // Create the signature string
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    
    // Verify the signature
    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      res.json({ 
        verified: true, 
        message: 'Payment verified successfully' 
      });
    } else {
      res.status(400).json({ 
        verified: false, 
        error: 'Invalid signature' 
      });
    }
    
    //calculate credits to add
    
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ error: 'Failed to verify payment' });
  }
});

// Get payment details
router.get('/payment/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    const payment = await razorpay.payments.fetch(paymentId);
    
    res.json({
      id: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      method: payment.method,
      created_at: payment.created_at,
    });
  } catch (error) {
    console.error('Error fetching payment:', error);
    res.status(500).json({ error: 'Failed to fetch payment details' });
  }
});

module.exports = router;


// // Verify payment signature
// router.post('/verify-payment',firebaseAuth, async (req, res) => {
//   try {
//     const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

//     if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
//       return res.status(400).json({ error: 'Missing payment details' });
//     }

//     // Create the signature string
//     const body = razorpay_order_id + "|" + razorpay_payment_id;
    
//     // Verify the signature
//     const crypto = require('crypto');
//     const expectedSignature = crypto
//       .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
//       .update(body.toString())
//       .digest('hex');

//     if (expectedSignature === razorpay_signature) {
//       res.json({ 
//         verified: true, 
//         message: 'Payment verified successfully' 
//       });
//     } else {
//       res.status(400).json({ 
//         verified: false, 
//         error: 'Invalid signature' 
//       });
//     }
    
//     //calculate credits to add
    
//   } catch (error) {
//     console.error('Error verifying payment:', error);
//     res.status(500).json({ error: 'Failed to verify payment' });
//   }
// });
