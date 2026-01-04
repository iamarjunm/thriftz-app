const express = require('express');
const router = express.Router();

// Hosted Razorpay checkout page.
// This avoids needing a native Razorpay SDK in the Expo app.
router.get('/checkout', (req, res) => {
  const { order_id, amount, name, email, phone, redirect_uri } = req.query;

  if (!order_id || !redirect_uri) {
    return res.status(400).send('Missing order_id or redirect_uri');
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!keyId) {
    return res.status(500).send('RAZORPAY_KEY_ID is not configured');
  }

  const safe = (v) => String(v || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeRedirect = safe(redirect_uri);

  // amount should be in paise for Razorpay Checkout.
  const amountPaise = amount ? Number(amount) : undefined;

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Razorpay Checkout</title>
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial; padding: 18px; }
    .card { max-width: 520px; margin: 0 auto; border: 1px solid #eee; border-radius: 14px; padding: 18px; }
    h1 { font-size: 18px; margin: 0 0 8px 0; }
    p { margin: 0 0 14px 0; color: #444; }
    button { width: 100%; padding: 14px; border-radius: 12px; border: none; font-weight: 700; font-size: 16px; background: #7B61FF; color: #fff; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Complete Payment</h1>
    <p>Opening Razorpay…</p>
    <button id="payBtn">Pay Now</button>
  </div>

  <script>
    const redirectUri = "${safeRedirect}";

    function go(params) {
      const qs = new URLSearchParams(params).toString();
      window.location.href = redirectUri + (redirectUri.includes('?') ? '&' : '?') + qs;
    }

    const options = {
      key: "${safe(keyId)}",
      order_id: "${safe(order_id)}",
      ${amountPaise ? `amount: ${Math.round(amountPaise)},` : ''}
      currency: "INR",
      name: "${safe(name || 'Thriftz')}" ,
      prefill: {
        name: "${safe(name || '')}",
        email: "${safe(email || '')}",
        contact: "${safe(phone || '')}"
      },
      handler: function (response) {
        go({
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_signature: response.razorpay_signature
        });
      },
      modal: {
        ondismiss: function () {
          go({ cancelled: '1' });
        }
      }
    };

    function open() {
      try {
        const rzp = new Razorpay(options);
        rzp.open();
      } catch (e) {
        go({ error: 'checkout_failed' });
      }
    }

    document.getElementById('payBtn').addEventListener('click', open);
    setTimeout(open, 500);
  </script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  res.status(200).send(html);
});

module.exports = router;
