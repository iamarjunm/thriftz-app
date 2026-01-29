import RazorpayCheckout from "react-native-razorpay";

interface RazorpayOptions {
  key: string;
  order_id: string;
  amount?: number;
  currency?: string;
  name?: string;
  description?: string;
  email?: string;
  contact?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
}

interface PaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

/**
 * Opens Razorpay payment modal natively (no external browser)
 * Uses react-native-razorpay SDK for seamless in-app payment experience
 */
export const openRazorpayPayment = async (
  options: RazorpayOptions,
): Promise<PaymentResponse> => {
  return new Promise((resolve, reject) => {
    try {
      const razorpayOptions = {
        key: options.key,
        order_id: options.order_id,
        amount: options.amount || 0,
        currency: options.currency || "INR",
        name: options.name || "Thriftz",
        description: options.description || "Payment",
        email: options.email || "",
        contact: options.contact || "",
        prefill: {
          name: options.prefill?.name || "",
          email: options.prefill?.email || "",
          contact: options.prefill?.contact || "",
        },
        notes: options.notes || {},
        theme: {
          color: "#7B61FF", // Thriftz brand color
        },
      };

      RazorpayCheckout.open(razorpayOptions)
        .then((data: PaymentResponse) => {
          // Payment successful
          resolve({
            razorpay_payment_id: data.razorpay_payment_id,
            razorpay_order_id: data.razorpay_order_id,
            razorpay_signature: data.razorpay_signature,
          });
        })
        .catch((error: any) => {
          // Payment failed or user cancelled
          if (error.code === "E_CANCELLED") {
            reject(new Error("Payment cancelled by user"));
          } else {
            reject(
              new Error(`Payment failed: ${error.message || "Unknown error"}`),
            );
          }
        });
    } catch (error: any) {
      reject(new Error(`Failed to open payment: ${error.message}`));
    }
  });
};

/**
 * Verify payment on the backend
 * Returns true if payment is valid, false otherwise
 */
export const verifyPaymentSignature = async (
  paymentData: PaymentResponse,
  apiUrl: string,
): Promise<boolean> => {
  try {
    const response = await fetch(`${apiUrl}/api/razorpay/verify-payment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        razorpay_order_id: paymentData.razorpay_order_id,
        razorpay_payment_id: paymentData.razorpay_payment_id,
        razorpay_signature: paymentData.razorpay_signature,
      }),
    });

    const result = await response.json();
    return result.verified === true;
  } catch (error: any) {
    console.error("Error verifying payment:", error);
    return false;
  }
};

/**
 * Create a Razorpay order on the backend
 */
export const createRazorpayOrder = async (
  amount: number,
  receipt: string,
  notes: Record<string, string> = {},
  apiUrl: string,
): Promise<{ id: string; amount: number; currency: string }> => {
  try {
    const response = await fetch(`${apiUrl}/api/razorpay/create-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount,
        currency: "INR",
        receipt,
        notes,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to create order: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      id: data.id,
      amount: data.amount,
      currency: data.currency,
    };
  } catch (error: any) {
    throw new Error(`Error creating order: ${error.message}`);
  }
};

/**
 * Complete payment flow:
 * 1. Create order on backend
 * 2. Open Razorpay payment modal
 * 3. Verify payment signature
 * 4. Return payment details
 */
export const processPayment = async (
  amount: number,
  email: string,
  contact: string,
  name: string = "Customer",
  receipt: string = `receipt_${Date.now()}`,
  notes: Record<string, string> = {},
  apiUrl: string,
  razorpayKeyId: string,
): Promise<PaymentResponse> => {
  try {
    // Step 1: Create order on backend
    const order = await createRazorpayOrder(amount, receipt, notes, apiUrl);

    // Step 2: Open payment modal
    const paymentResponse = await openRazorpayPayment({
      key: razorpayKeyId,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      name: "Thriftz",
      email,
      contact,
      prefill: {
        name,
        email,
        contact,
      },
      notes,
    });

    // Step 3: Verify signature on backend
    const isVerified = await verifyPaymentSignature(paymentResponse, apiUrl);

    if (!isVerified) {
      throw new Error("Payment verification failed. Please contact support.");
    }

    return paymentResponse;
  } catch (error: any) {
    throw error;
  }
};
