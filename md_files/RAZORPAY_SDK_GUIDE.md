# Razorpay Native SDK Integration

This guide explains how to use the native Razorpay SDK in the Thriftz app (no external browser).

## Installation

The Razorpay SDK is already configured. The package `react-native-razorpay` needs to be installed:

```bash
npm install react-native-razorpay
```

For Expo, you may need to use a custom development client:

```bash
expo prebuild --clean
expo run:android
# or
expo run:ios
```

## Environment Variables

Ensure these are in your `.env`:

```
EXPO_PUBLIC_API_URL=https://mujthriftz.in/api
EXPO_PUBLIC_RAZORPAY_KEY_ID=rzp_live_8lxjmbn8PmGpQN
```

## Usage

### Simple Payment Button

```tsx
import { RazorpayPaymentButton } from "@/components/RazorpayPaymentButton";

export default function CheckoutScreen() {
  return (
    <View>
      <RazorpayPaymentButton
        amount={50000} // Amount in paise (₹500)
        email="user@example.com"
        contact="9999999999"
        userName="John Doe"
        notes={{ orderId: "ORDER123" }}
        onSuccess={(response) => {
          console.log("Payment successful:", response);
          // Handle successful payment
        }}
        onError={(error) => {
          console.log("Payment failed:", error);
          // Handle payment error
        }}
      />
    </View>
  );
}
```

### Custom Implementation

```tsx
import { processPayment } from "@/lib/razorpaySDK";

const handlePayment = async () => {
  try {
    const response = await processPayment(
      50000, // amount in paise
      "user@example.com",
      "9999999999",
      "John Doe",
      `receipt_${Date.now()}`,
      { orderId: "ORDER123" },
      "https://mujthriftz.in/api",
      "rzp_live_8lxjmbn8PmGpQN",
    );

    console.log("Payment verified:", response);
    // Update order/subscription status
  } catch (error) {
    console.error("Payment error:", error);
  }
};
```

## API Functions

### `openRazorpayPayment(options)`

Opens the native Razorpay payment modal directly in the app.

**Parameters:**

- `key`: Razorpay public key
- `order_id`: Order ID from backend
- `amount`: Amount in paise
- `currency`: Currency code (default: 'INR')
- `email`: Customer email
- `contact`: Customer phone
- `name`: Business name
- `prefill`: Pre-fill customer details
- `notes`: Custom notes/metadata

**Returns:** Promise<PaymentResponse>

### `createRazorpayOrder(amount, receipt, notes, apiUrl)`

Creates an order on the backend.

**Parameters:**

- `amount`: Amount in rupees
- `receipt`: Receipt identifier
- `notes`: Custom metadata
- `apiUrl`: Backend API URL

**Returns:** Promise with order ID and details

### `verifyPaymentSignature(paymentData, apiUrl)`

Verifies the payment signature with the backend.

**Parameters:**

- `paymentData`: Payment response from Razorpay
- `apiUrl`: Backend API URL

**Returns:** Promise<boolean>

### `processPayment(...)`

Complete payment flow (create order → open modal → verify signature).

## Backend Integration

The backend has these endpoints ready:

### POST `/api/razorpay/create-order`

Creates a Razorpay order.

**Request:**

```json
{
  "amount": 500,
  "currency": "INR",
  "receipt": "receipt_123",
  "notes": { "orderId": "ORDER123" }
}
```

**Response:**

```json
{
  "id": "order_ABC123",
  "amount": 50000,
  "currency": "INR"
}
```

### POST `/api/razorpay/verify-payment`

Verifies payment signature.

**Request:**

```json
{
  "razorpay_order_id": "order_ABC123",
  "razorpay_payment_id": "pay_ABC123",
  "razorpay_signature": "signature_hash"
}
```

**Response:**

```json
{
  "verified": true,
  "message": "Payment verified successfully"
}
```

### GET `/api/razorpay/payment/:paymentId`

Fetches payment details.

**Response:**

```json
{
  "id": "pay_ABC123",
  "amount": 50000,
  "currency": "INR",
  "status": "captured",
  "method": "card",
  "created_at": 1234567890
}
```

## Payment Flow

1. **Create Order** → Backend creates Razorpay order
2. **Open Modal** → Native Razorpay modal opens in-app (no browser)
3. **User Pays** → User completes payment in native interface
4. **Verify** → Backend verifies payment signature (HMAC-SHA256)
5. **Success** → Order/subscription created with payment reference

## Testing

Test credentials are included. Use these test card details:

- **Card Number:** 4111 1111 1111 1111
- **Expiry:** Any future date
- **CVV:** Any 3 digits

## Error Handling

Common error codes:

- `E_CANCELLED`: User cancelled the payment
- `E_INVALID_ORDER`: Order ID is invalid
- `E_NETWORK`: Network error occurred
- Signature mismatch: Invalid payment (security risk)

## Security Notes

✅ Private key never exposed to client
✅ Signature verification on backend
✅ Amount verification prevents tampering
✅ Order ID tied to user session
✅ Uses HMAC-SHA256 for signature validation

## Troubleshooting

### Payment modal not opening

- Ensure `react-native-razorpay` is installed with dev client
- Check that `EXPO_PUBLIC_RAZORPAY_KEY_ID` is set correctly
- Verify order ID is valid

### Signature verification fails

- Ensure `RAZORPAY_KEY_SECRET` is correct in backend `.env`
- Check that both order ID and payment ID match
- Verify no data tampering occurred

### Network errors

- Check backend is running and accessible
- Verify `EXPO_PUBLIC_API_URL` is correct
- Check for CORS issues if on different domain
