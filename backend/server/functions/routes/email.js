const express = require('express');
const router = express.Router();
const { 
  sendOrderConfirmation, 
  sendSubscriptionConfirmation, 
  sendPromotionalEmail, 
  sendBulkEmail,
  sendRegistrationWelcome,
  sendMiniStoreOrderConfirmation,
  sendMiniStoreOrderCancellation,
  sendMiniStoreOrderShipped,
  sendMiniStoreOrderDelivered
} = require('../config/email');
const { sanityClient } = require('../config/sanity');
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);



// Send subscription confirmation email
router.post('/subscription-confirmation', async (req, res) => {
  try {
    const { subscriptionData } = req.body;
    
    if (!subscriptionData || !subscriptionData.customerEmail) {
      return res.status(400).json({ error: 'Subscription data and customer email are required' });
    }

    const result = await sendSubscriptionConfirmation(subscriptionData);
    
    if (result.success) {
      res.json({ success: true, message: 'Subscription confirmation email sent successfully' });
    } else {
      res.status(500).json({ error: 'Failed to send subscription confirmation email', details: result.error });
    }
  } catch (error) {
    console.error('Error sending subscription confirmation email:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Send promotional email to single recipient
router.post('/promotional', async (req, res) => {
  try {
    const { emailData } = req.body;
    
    if (!emailData || !emailData.to || !emailData.subject || !emailData.content) {
      return res.status(400).json({ error: 'Email data, recipient, subject, and content are required' });
    }

    const result = await sendPromotionalEmail(emailData);
    
    if (result.success) {
      res.json({ success: true, message: 'Promotional email sent successfully' });
    } else {
      res.status(500).json({ error: 'Failed to send promotional email', details: result.error });
    }
  } catch (error) {
    console.error('Error sending promotional email:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Send bulk promotional emails
router.post('/bulk-promotional', async (req, res) => {
  try {
    const { emailData, recipientType = 'all' } = req.body;
    
    if (!emailData || !emailData.subject || !emailData.content) {
      return res.status(400).json({ error: 'Email data, subject, and content are required' });
    }

    // Get recipients based on type
    let recipients = [];
    
    if (recipientType === 'all') {
      // Get all users with emails
      const users = await sanityClient.fetch(`
        *[_type == "userProfile" && email != null]{
          _id,
          fullName,
          email
        }
      `);
      recipients = users;
    } else if (recipientType === 'subscribers') {
      // Get users with active subscriptions using the new schema
      const subscribers = await sanityClient.fetch(`
        *[_type == "userProfile" && email != null && currentSubscription != null]{
          _id,
          fullName,
          email,
          currentSubscription->{
            status,
            endDate
          }
        }
      `);
      
      // Filter for active subscriptions (not expired)
      const activeSubscribers = subscribers.filter(user => {
        if (!user.currentSubscription) return false;
        const endDate = new Date(user.currentSubscription.endDate);
        const now = new Date();
        return user.currentSubscription.status === 'active' && endDate > now;
      });
      
      recipients = activeSubscribers.map(user => ({
        _id: user._id,
        fullName: user.fullName,
        email: user.email
      }));
    } else if (recipientType === 'custom') {
      // Use custom recipient list
      recipients = req.body.recipients || [];
    }

    if (recipients.length === 0) {
      return res.status(400).json({ error: 'No recipients found for the specified type' });
    }

    console.log(`Sending bulk email to ${recipients.length} recipients`);

    const results = await sendBulkEmail(recipients, emailData);
    
    const successful = results.filter(r => r.result.success).length;
    const failed = results.filter(r => !r.result.success).length;

    res.json({ 
      success: true, 
      message: `Bulk email completed. ${successful} successful, ${failed} failed`,
      results: {
        total: recipients.length,
        successful,
        failed,
        details: results
      }
    });
  } catch (error) {
    console.error('Error sending bulk promotional email:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get email statistics
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await sanityClient.fetch(`count(*[_type == "userProfile" && email != null])`);
    
    // Get active subscribers using the new schema
    const activeSubscribers = await sanityClient.fetch(`
      *[_type == "userProfile" && email != null && currentSubscription != null]{
        currentSubscription->{
          status,
          endDate
        }
      }
    `);
    
    // Filter for active subscriptions (not expired)
    const subscribers = activeSubscribers.filter(user => {
      if (!user.currentSubscription) return false;
      const endDate = new Date(user.currentSubscription.endDate);
      const now = new Date();
      return user.currentSubscription.status === 'active' && endDate > now;
    }).length;
    
    res.json({
      success: true,
      totalUsers,
      subscribers,
      emailTypes: ['order-confirmation', 'subscription-confirmation', 'promotional', 'bulk-promotional']
    });
  } catch (error) {
    console.error('Error getting email stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mini Store Order Confirmation Email
router.post('/mini-store-order-confirmation', async (req, res) => {
  try {
    const { orderId, buyerEmail, buyerName, storeName, total, products } = req.body;

    console.log('📧 Mini store order confirmation email request received:', { orderId, buyerEmail, buyerName, storeName, total });

    if (!buyerEmail || !buyerName || !storeName) {
      console.log('❌ Missing required fields:', { buyerEmail, buyerName, storeName });
      return res.status(400).json({ error: 'Buyer email, name, and store name are required' });
    }

    console.log('📤 Attempting to send mini store order confirmation email...');

    const result = await sendMiniStoreOrderConfirmation({ orderId, buyerEmail, buyerName, storeName, total, products });
    
    console.log('📧 Mini store order confirmation email result:', result);
    
    if (result.success) {
      console.log('✅ Mini store order confirmation email sent successfully');
      res.json({ success: true, message: 'Order confirmation email sent successfully' });
    } else {
      console.log('❌ Failed to send mini store order confirmation email:', result.error);
      res.status(500).json({ error: 'Failed to send order confirmation email' });
    }
  } catch (error) {
    console.error('❌ Error in mini store order confirmation email route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mini Store Order Cancellation Email
router.post('/mini-store-order-cancellation', async (req, res) => {
  try {
    const { orderId, buyerEmail, buyerName, storeName, total, products, cancellationReason } = req.body;

    console.log('📧 Mini store order cancellation email request received:', { orderId, buyerEmail, buyerName, storeName, total, cancellationReason });

    if (!buyerEmail || !buyerName || !storeName || !cancellationReason) {
      console.log('❌ Missing required fields:', { buyerEmail, buyerName, storeName, cancellationReason });
      return res.status(400).json({ error: 'Buyer email, name, store name, and cancellation reason are required' });
    }

    console.log('📤 Attempting to send mini store order cancellation email...');

    const result = await sendMiniStoreOrderCancellation({ orderId, buyerEmail, buyerName, storeName, total, products, cancellationReason });
    
    console.log('📧 Mini store order cancellation email result:', result);
    
    if (result.success) {
      console.log('✅ Mini store order cancellation email sent successfully');
      res.json({ success: true, message: 'Order cancellation email sent successfully' });
    } else {
      console.log('❌ Failed to send mini store order cancellation email:', result.error);
      res.status(500).json({ error: 'Failed to send order cancellation email' });
    }
  } catch (error) {
    console.error('❌ Error in mini store order cancellation email route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mini Store Order Shipped Email
router.post('/mini-store-order-shipped', async (req, res) => {
  try {
    const { orderId, buyerEmail, buyerName, storeName, total, products } = req.body;

    console.log('📧 Mini store order shipped email request received:', { orderId, buyerEmail, buyerName, storeName, total });

    if (!buyerEmail || !buyerName || !storeName) {
      console.log('❌ Missing required fields:', { buyerEmail, buyerName, storeName });
      return res.status(400).json({ error: 'Buyer email, name, and store name are required' });
    }

    console.log('📤 Attempting to send mini store order shipped email...');

    const result = await sendMiniStoreOrderShipped({ orderId, buyerEmail, buyerName, storeName, total, products });
    
    console.log('📧 Mini store order shipped email result:', result);
    
    if (result.success) {
      console.log('✅ Mini store order shipped email sent successfully');
      res.json({ success: true, message: 'Order shipped email sent successfully' });
    } else {
      console.log('❌ Failed to send mini store order shipped email:', result.error);
      res.status(500).json({ error: 'Failed to send order shipped email' });
    }
  } catch (error) {
    console.error('❌ Error in mini store order shipped email route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mini Store Order Delivered Email
router.post('/mini-store-order-delivered', async (req, res) => {
  try {
    const { orderId, buyerEmail, buyerName, storeName, total, products } = req.body;

    console.log('📧 Mini store order delivered email request received:', { orderId, buyerEmail, buyerName, storeName, total });

    if (!buyerEmail || !buyerName || !storeName) {
      console.log('❌ Missing required fields:', { buyerEmail, buyerName, storeName });
      return res.status(400).json({ error: 'Buyer email, name, and store name are required' });
    }

    console.log('📤 Attempting to send mini store order delivered email...');

    const result = await sendMiniStoreOrderDelivered({ orderId, buyerEmail, buyerName, storeName, total, products });
    
    console.log('📧 Mini store order delivered email result:', result);
    
    if (result.success) {
      console.log('✅ Mini store order delivered email sent successfully');
      res.json({ success: true, message: 'Order delivered email sent successfully' });
    } else {
      console.log('❌ Failed to send mini store order delivered email:', result.error);
      res.status(500).json({ error: 'Failed to send order delivered email' });
    }
  } catch (error) {
    console.error('❌ Error in mini store order delivered email route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Test Email Endpoint
router.post('/test', async (req, res) => {
  try {
    console.log('🧪 Test email endpoint called');
    console.log('🔑 Resend API Key available:', !!process.env.RESEND_API_KEY);
    console.log('🔑 Resend API Key length:', process.env.RESEND_API_KEY ? process.env.RESEND_API_KEY.length : 0);
    
    const testResult = await resend.emails.send({
      from: 'MujThriftz <noreply@mujthriftz.in>',
      to: ['test@example.com'],
      subject: 'Test Email from MujThriftz',
      html: '<h1>Test Email</h1><p>This is a test email to verify the email system is working.</p>',
    });
    
    console.log('✅ Test email result:', testResult);
    res.json({ success: true, message: 'Test email sent successfully', result: testResult });
  } catch (error) {
    console.error('❌ Test email failed:', error);
    res.status(500).json({ error: 'Test email failed', details: error.message });
  }
});

// Registration Welcome Email
router.post('/registration-welcome', async (req, res) => {
  try {
    const { fullName, email } = req.body;

    console.log('📧 Registration welcome email request received:', { fullName, email });

    if (!fullName || !email) {
      console.log('❌ Missing required fields:', { fullName, email });
      return res.status(400).json({ error: 'Full name and email are required' });
    }

    console.log('🔑 Resend API Key available:', !!process.env.RESEND_API_KEY);
    console.log('📤 Attempting to send email via sendRegistrationWelcome...');

    const result = await sendRegistrationWelcome({ fullName, email });
    
    console.log('📧 Email send result:', result);
    
    if (result.success) {
      console.log('✅ Registration welcome email sent successfully');
      res.json({ success: true, message: 'Registration welcome email sent successfully' });
    } else {
      console.log('❌ Failed to send registration welcome email:', result.error);
      res.status(500).json({ error: 'Failed to send registration welcome email', details: result.error });
    }
  } catch (error) {
    console.error('💥 Error sending registration welcome email:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
