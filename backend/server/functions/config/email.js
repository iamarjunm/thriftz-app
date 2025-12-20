const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

// Email templates
const emailTemplates = {
  orderConfirmation: (orderData) => ({
    subject: `Order Confirmed - ${orderData.orderId}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Order Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #8B5CF6, #EC4899); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .order-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .order-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
          .order-row:last-child { border-bottom: none; }
          .total { font-weight: bold; font-size: 18px; color: #8B5CF6; }
          .button { display: inline-block; background: #8B5CF6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Order Confirmed!</h1>
            <p>Thank you for your purchase</p>
          </div>
          <div class="content">
            <h2>Hello ${orderData.customerName},</h2>
            <p>Your order has been successfully placed and confirmed. Here are the details:</p>
            
            <div class="order-details">
              <div class="order-row">
                <strong>Order ID:</strong>
                <span>${orderData.orderId}</span>
              </div>
              <div class="order-row">
                <strong>Payment Method:</strong>
                <span>${orderData.paymentMethod}</span>
              </div>
              <div class="order-row">
                <strong>Order Total:</strong>
                <span class="total">₹${orderData.total}</span>
              </div>
              <div class="order-row">
                <strong>Shipping Address:</strong>
                <span>${orderData.shippingAddress}</span>
              </div>
              <div class="order-row">
                <strong>Order Status:</strong>
                <span style="color: #10B981;">Confirmed</span>
              </div>
            </div>
            
            <h3>What's Next?</h3>
            <ul>
              <li>We'll process your order within 24 hours</li>
              <li>You'll receive shipping updates via email</li>
              <li>Expected delivery: 3-5 business days</li>
            </ul>
            
            <a href="${process.env.FRONTEND_URL || process.env.PRODUCTION_URL || 'https://mujthriftz.in'}" class="button">Continue Shopping</a>
            
            <div class="footer">
              <p>If you have any questions, please contact our support team.</p>
              <p>© 2024 MujThriftz. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  subscriptionConfirmation: (subscriptionData) => ({
    subject: `Subscription Confirmed - ${subscriptionData.planName}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Subscription Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #8B5CF6, #EC4899); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .plan-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .plan-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
          .plan-row:last-child { border-bottom: none; }
          .total { font-weight: bold; font-size: 18px; color: #8B5CF6; }
          .button { display: inline-block; background: #8B5CF6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Subscription Confirmed!</h1>
            <p>Welcome to ${subscriptionData.planName}</p>
          </div>
          <div class="content">
            <h2>Hello ${subscriptionData.customerName},</h2>
            <p>Your subscription has been successfully activated. Here are the details:</p>
            
            <div class="plan-details">
              <div class="plan-row">
                <strong>Plan:</strong>
                <span>${subscriptionData.planName}</span>
              </div>
              <div class="plan-row">
                <strong>Duration:</strong>
                <span>${subscriptionData.duration}</span>
              </div>
              <div class="plan-row">
                <strong>Amount:</strong>
                <span class="total">₹${subscriptionData.amount}</span>
              </div>
              <div class="plan-row">
                <strong>Status:</strong>
                <span style="color: #10B981;">Active</span>
              </div>
            </div>
            
            <h3>What's Included?</h3>
            <ul>
              ${subscriptionData.features.map(feature => `<li>${feature}</li>`).join('')}
            </ul>
            
            <a href="${process.env.FRONTEND_URL || process.env.PRODUCTION_URL || 'https://mujthriftz.in'}" class="button">Start Using Features</a>
            
            <div class="footer">
              <p>If you have any questions, please contact our support team.</p>
              <p>© 2024 MujThriftz. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  promotionalEmail: (emailData) => ({
    subject: emailData.subject,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${emailData.subject}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #8B5CF6, #EC4899); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #8B5CF6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${emailData.subject}</h1>
          </div>
          <div class="content">
            ${emailData.content}
            
            <div class="footer">
              <p>© 2024 MujThriftz. All rights reserved.</p>
              <p><a href="[UNSUBSCRIBE_LINK]" style="color: #8B5CF6;">Unsubscribe</a></p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  registrationWelcome: (userData) => ({
    subject: `Welcome to MujThriftz, ${userData.fullName}! 🎉`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to MujThriftz</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #8B5CF6, #EC4899); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .welcome-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
          .features { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .feature-item { display: flex; align-items: center; margin: 15px 0; }
          .feature-icon { width: 30px; height: 30px; background: #8B5CF6; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; margin-right: 15px; font-weight: bold; }
          .button { display: inline-block; background: #8B5CF6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to MujThriftz!</h1>
            <p>Your campus marketplace journey begins here</p>
          </div>
          <div class="content">
            <div class="welcome-box">
              <h2>Hello ${userData.fullName}!</h2>
              <p>Welcome to MujThriftz - your ultimate campus marketplace! We're excited to have you join our community of students buying, selling, and connecting.</p>
            </div>
            
            <div class="features">
              <h3>🚀 What You Can Do:</h3>
              <div class="feature-item">
                <div class="feature-icon">🛒</div>
                <div>
                  <strong>Buy & Sell</strong> - List your items or find great deals from fellow students
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">🏪</div>
                <div>
                  <strong>Mini Stores</strong> - Discover curated collections from student entrepreneurs
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">💬</div>
                <div>
                  <strong>Direct Chat</strong> - Connect with sellers and buyers instantly
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">📱</div>
                <div>
                  <strong>Easy Management</strong> - Track orders, manage listings, and more
                </div>
              </div>
            </div>
            
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || process.env.PRODUCTION_URL || 'https://mujthriftz.in'}" class="button">Start Exploring</a>
            </div>
            
            <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
              <h4 style="margin-top: 0; color: #1e40af;">💡 Pro Tips:</h4>
              <ul style="margin-bottom: 0;">
                <li>Complete your profile to build trust with other users</li>
                <li>Use clear photos and detailed descriptions for better sales</li>
                <li>Check out our subscription plans for premium features</li>
                <li>Join our community for the latest updates and tips</li>
              </ul>
            </div>
            
            <div class="footer">
              <p>If you have any questions, feel free to reach out to our support team.</p>
              <p>Happy shopping and selling! 🎉</p>
              <p>© 2024 MujThriftz. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  })
};

// Email sending functions
const sendEmail = async (to, template, data) => {
  try {
    console.log('📧 sendEmail called with:', { to, template, data });
    console.log('🔑 Resend API Key available:', !!process.env.RESEND_API_KEY);
    
    const emailTemplate = emailTemplates[template](data);
    console.log('📝 Email template generated:', { subject: emailTemplate.subject, hasHtml: !!emailTemplate.html });
    
    const result = await resend.emails.send({
      from: 'MujThriftz <noreply@mujthriftz.in>',
      to: [to],
      subject: emailTemplate.subject,
      html: emailTemplate.html,
    });

    console.log('✅ Email sent successfully:', result);
    return { success: true, data: result };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return { success: false, error: error.message };
  }
};

// Specific email functions
const sendOrderConfirmation = async (orderData) => {
  return await sendEmail(orderData.customerEmail, 'orderConfirmation', orderData);
};

const sendSubscriptionConfirmation = async (subscriptionData) => {
  return await sendEmail(subscriptionData.customerEmail, 'subscriptionConfirmation', subscriptionData);
};

const sendPromotionalEmail = async (emailData) => {
  return await sendEmail(emailData.to, 'promotionalEmail', emailData);
};

const sendBulkEmail = async (recipients, emailData) => {
  const results = [];
  
  for (const recipient of recipients) {
    const result = await sendEmail(recipient.email, 'promotionalEmail', {
      ...emailData,
      to: recipient.email
    });
    results.push({ recipient, result });
  }
  
  return results;
};

const sendRegistrationWelcome = async (userData) => {
  return await sendEmail(userData.email, 'registrationWelcome', userData);
};

// Mini Store Order Confirmation Email
const sendMiniStoreOrderConfirmation = async (data) => {
  const { orderId, buyerEmail, buyerName, storeName, total, products } = data;
  
  try {
    console.log('📧 sendMiniStoreOrderConfirmation called with:', { orderId, buyerEmail, buyerName, storeName, total });
    console.log('🔑 Resend API Key available:', !!process.env.RESEND_API_KEY);
    
    const emailTemplate = {
      subject: `Order Confirmed - ${storeName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Order Confirmed</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #28a745, #20c997); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .order-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .order-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .order-row:last-child { border-bottom: none; }
            .total { font-weight: bold; font-size: 18px; color: #28a745; }
            .button { display: inline-block; background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .product-item { background: #f8f9fa; padding: 10px; border-radius: 6px; margin: 8px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Order Confirmed!</h1>
              <p>Your order has been confirmed by ${storeName}</p>
            </div>
            <div class="content">
              <h2>Hello ${buyerName},</h2>
              <p>Great news! Your order has been confirmed by <strong>${storeName}</strong> and is now being prepared for shipment.</p>
              
              <div class="order-details">
                <div class="order-row">
                  <strong>Order ID:</strong>
                  <span>#${orderId}</span>
                </div>
                <div class="order-row">
                  <strong>Store:</strong>
                  <span>${storeName}</span>
                </div>
                <div class="order-row">
                  <strong>Order Total:</strong>
                  <span class="total">₹${total}</span>
                </div>
                <div class="order-row">
                  <strong>Order Status:</strong>
                  <span style="color: #28a745;">Confirmed</span>
                </div>
              </div>
              
              <h3>Order Items:</h3>
              ${products.map(item => `
                <div class="product-item">
                  <strong>${item.product?.title || 'Product'}</strong><br>
                  Quantity: ${item.quantity}<br>
                  Price: ₹${item.product?.price || 0}
                </div>
              `).join('')}
              
              <h3>What Happens Next:</h3>
              <ul>
                <li>📦 Your order is being prepared for shipment</li>
                <li>🚚 You'll receive a shipping notification soon</li>
                <li>📱 Track your order status in real-time</li>
              </ul>
              
              <p>We'll keep you updated on your order progress. Thank you for choosing ${storeName}!</p>
              
              <a href="${process.env.FRONTEND_URL || process.env.PRODUCTION_URL || 'https://mujthriftz.in'}" class="button">View Order Status</a>
              
              <div class="footer">
                <p>Thank you for your business!</p>
                <p>© 2024 MujThriftz. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    console.log('📝 Email template generated:', { subject: emailTemplate.subject, hasHtml: !!emailTemplate.html });
    
    const result = await resend.emails.send({
      from: 'MujThriftz <noreply@mujthriftz.in>',
      to: [buyerEmail],
      subject: emailTemplate.subject,
      html: emailTemplate.html,
    });

    console.log('✅ Mini store order confirmation email sent successfully:', result);
    return { success: true, data: result };
  } catch (error) {
    console.error('❌ Error sending mini store order confirmation email:', error);
    return { success: false, error: error.message };
  }
};

// Mini Store Order Cancellation Email
const sendMiniStoreOrderCancellation = async (data) => {
  const { orderId, buyerEmail, buyerName, storeName, total, products, cancellationReason } = data;
  
  try {
    console.log('📧 sendMiniStoreOrderCancellation called with:', { orderId, buyerEmail, buyerName, storeName, total, cancellationReason });
    console.log('🔑 Resend API Key available:', !!process.env.RESEND_API_KEY);
    
    const emailTemplate = {
      subject: `Order Cancelled - ${storeName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Order Cancelled</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #dc3545, #c82333); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .order-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .order-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .order-row:last-child { border-bottom: none; }
            .total { font-weight: bold; font-size: 18px; color: #dc3545; }
            .button { display: inline-block; background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .cancellation-reason { background: #fff5f5; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #dc3545; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>❌ Order Cancelled</h1>
              <p>We regret to inform you</p>
            </div>
            <div class="content">
              <h2>Hello ${buyerName},</h2>
              <p>We regret to inform you that your order has been cancelled by <strong>${storeName}</strong>.</p>
              
              <div class="order-details">
                <div class="order-row">
                  <strong>Order ID:</strong>
                  <span>#${orderId}</span>
                </div>
                <div class="order-row">
                  <strong>Store:</strong>
                  <span>${storeName}</span>
                </div>
                <div class="order-row">
                  <strong>Order Total:</strong>
                  <span class="total">₹${total}</span>
                </div>
                <div class="order-row">
                  <strong>Order Status:</strong>
                  <span style="color: #dc3545;">Cancelled</span>
                </div>
              </div>
              
              <div class="cancellation-reason">
                <h3>Reason for Cancellation:</h3>
                <p>${cancellationReason}</p>
              </div>
              
              <h3>What This Means:</h3>
              <ul>
                <li>❌ Your order has been cancelled</li>
                <li>💰 If you paid online, refund will be processed within 5-7 business days</li>
                <li>🛒 You can place a new order anytime</li>
              </ul>
              
              <p>If you have any questions about this cancellation, please contact ${storeName} directly.</p>
              
              <a href="${process.env.FRONTEND_URL || process.env.PRODUCTION_URL || 'https://mujthriftz.in'}" class="button">Continue Shopping</a>
              
              <div class="footer">
                <p>We apologize for any inconvenience this may have caused.</p>
                <p>© 2024 MujThriftz. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    console.log('📝 Email template generated:', { subject: emailTemplate.subject, hasHtml: !!emailTemplate.html });
    
    const result = await resend.emails.send({
      from: 'MujThriftz <noreply@mujthriftz.in>',
      to: [buyerEmail],
      subject: emailTemplate.subject,
      html: emailTemplate.html,
    });

    console.log('✅ Mini store order cancellation email sent successfully:', result);
    return { success: true, data: result };
  } catch (error) {
    console.error('❌ Error sending mini store order cancellation email:', error);
    return { success: false, error: error.message };
  }
};

// Mini Store Order Shipped Email
const sendMiniStoreOrderShipped = async (data) => {
  const { orderId, buyerEmail, buyerName, storeName, total, products } = data;
  
  try {
    console.log('📧 sendMiniStoreOrderShipped called with:', { orderId, buyerEmail, buyerName, storeName, total });
    console.log('🔑 Resend API Key available:', !!process.env.RESEND_API_KEY);
    
    const emailTemplate = {
      subject: `Order Shipped - ${storeName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Order Shipped</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #6f42c1, #5a32a3); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .order-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .order-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .order-row:last-child { border-bottom: none; }
            .total { font-weight: bold; font-size: 18px; color: #6f42c1; }
            .button { display: inline-block; background: #6f42c1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .shipping-info { background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #6f42c1; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚚 Order Shipped!</h1>
              <p>Your order is on its way</p>
            </div>
            <div class="content">
              <h2>Hello ${buyerName},</h2>
              <p>Exciting news! Your order from <strong>${storeName}</strong> has been shipped and is now on its way to you.</p>
              
              <div class="order-details">
                <div class="order-row">
                  <strong>Order ID:</strong>
                  <span>#${orderId}</span>
                </div>
                <div class="order-row">
                  <strong>Store:</strong>
                  <span>${storeName}</span>
                </div>
                <div class="order-row">
                  <strong>Order Total:</strong>
                  <span class="total">₹${total}</span>
                </div>
                <div class="order-row">
                  <strong>Order Status:</strong>
                  <span style="color: #6f42c1;">Shipped</span>
                </div>
              </div>
              
              <div class="shipping-info">
                <h3>📦 Shipping Information:</h3>
                <p>Your order is now in transit and should arrive soon. You can track your order status in real-time.</p>
              </div>
              
              <h3>What to Expect:</h3>
              <ul>
                <li>📱 Real-time order tracking updates</li>
                <li>📧 Delivery notification when your order arrives</li>
                <li>✅ Easy order confirmation upon delivery</li>
              </ul>
              
              <p>Thank you for your patience! Your order is in good hands.</p>
              
              <a href="${process.env.FRONTEND_URL || process.env.PRODUCTION_URL || 'https://mujthriftz.in'}" class="button">Track Order</a>
              
              <div class="footer">
                <p>We're excited to deliver your order!</p>
                <p>© 2024 MujThriftz. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    console.log('📝 Email template generated:', { subject: emailTemplate.subject, hasHtml: !!emailTemplate.html });
    
    const result = await resend.emails.send({
      from: 'MujThriftz <noreply@mujthriftz.in>',
      to: [buyerEmail],
      subject: emailTemplate.subject,
      html: emailTemplate.html,
    });

    console.log('✅ Mini store order shipped email sent successfully:', result);
    return { success: true, data: result };
  } catch (error) {
    console.error('❌ Error sending mini store order shipped email:', error);
    return { success: false, error: error.message };
  }
};

// Mini Store Order Delivered Email
const sendMiniStoreOrderDelivered = async (data) => {
  const { orderId, buyerEmail, buyerName, storeName, total, products } = data;
  
  try {
    console.log('📧 sendMiniStoreOrderDelivered called with:', { orderId, buyerEmail, buyerName, storeName, total });
    console.log('🔑 Resend API Key available:', !!process.env.RESEND_API_KEY);
    
    const emailTemplate = {
      subject: `Order Delivered - ${storeName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Order Delivered</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #20c997, #17a2b8); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .order-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .order-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .order-row:last-child { border-bottom: none; }
            .total { font-weight: bold; font-size: 18px; color: #20c997; }
            .button { display: inline-block; background: #20c997; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .delivery-success { background: #d4edda; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #28a745; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Order Delivered!</h1>
              <p>Your order has arrived successfully</p>
            </div>
            <div class="content">
              <h2>Hello ${buyerName},</h2>
              <p>Fantastic! Your order from <strong>${storeName}</strong> has been delivered successfully.</p>
              
              <div class="order-details">
                <div class="order-row">
                  <strong>Order ID:</strong>
                  <span>#${orderId}</span>
                </div>
                <div class="order-row">
                  <strong>Store:</strong>
                  <span>${storeName}</span>
                </div>
                <div class="order-row">
                  <strong>Order Total:</strong>
                  <span class="total">₹${total}</span>
                </div>
                <div class="order-row">
                  <strong>Order Status:</strong>
                  <span style="color: #28a745;">Delivered</span>
                </div>
              </div>
              
              <div class="delivery-success">
                <h3>✅ Delivery Confirmation:</h3>
                <p>Your order has been delivered and is now in your possession. Please check that all items are as expected.</p>
              </div>
              
              <h3>Next Steps:</h3>
              <ul>
                <li>📦 Unpack and inspect your order</li>
                <li>⭐ Leave a review for ${storeName} if you're satisfied</li>
                <li>🛒 Shop for more great products</li>
              </ul>
              
              <p>We hope you love your purchase! Thank you for choosing ${storeName}.</p>
              
              <a href="${process.env.FRONTEND_URL || process.env.PRODUCTION_URL || 'https://mujthriftz.in'}" class="button">Shop Again</a>
              
              <div class="footer">
                <p>Enjoy your purchase!</p>
                <p>© 2024 MujThriftz. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    console.log('📝 Email template generated:', { subject: emailTemplate.subject, hasHtml: !!emailTemplate.html });
    
    const result = await resend.emails.send({
      from: 'MujThriftz <noreply@mujthriftz.in>',
      to: [buyerEmail],
      subject: emailTemplate.subject,
      html: emailTemplate.html,
    });

    console.log('✅ Mini store order delivered email sent successfully:', result);
    return { success: true, data: result };
  } catch (error) {
    console.error('❌ Error sending mini store order delivered email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendEmail,
  sendOrderConfirmation,
  sendSubscriptionConfirmation,
  sendPromotionalEmail,
  sendBulkEmail,
  sendRegistrationWelcome,
  sendMiniStoreOrderConfirmation,
  sendMiniStoreOrderCancellation,
  sendMiniStoreOrderShipped,
  sendMiniStoreOrderDelivered
};
