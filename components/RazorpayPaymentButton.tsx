import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { processPayment } from "@/lib/razorpaySDK";
import React, { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from "react-native";

interface RazorpayPaymentButtonProps {
  amount: number;
  email: string;
  contact: string;
  userName?: string;
  receipt?: string;
  notes?: Record<string, string>;
  onSuccess?: (paymentResponse: any) => void;
  onError?: (error: Error) => void;
  testMode?: boolean;
}

/**
 * Razorpay Payment Button Component
 * Usage:
 * <RazorpayPaymentButton
 *   amount={500}
 *   email="user@example.com"
 *   contact="9999999999"
 *   userName="John Doe"
 *   notes={{ orderId: '12345' }}
 *   onSuccess={(response) => console.log('Payment successful', response)}
 *   onError={(error) => console.log('Payment failed', error)}
 * />
 */
export const RazorpayPaymentButton: React.FC<RazorpayPaymentButtonProps> = ({
  amount,
  email,
  contact,
  userName = "Customer",
  receipt = `receipt_${Date.now()}`,
  notes = {},
  onSuccess,
  onError,
  testMode = false,
}) => {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    if (loading) return;

    setLoading(true);

    try {
      // These should come from your environment or app context
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";
      const razorpayKeyId =
        process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || "rzp_live_8lxjmbn8PmGpQN";

      const paymentResponse = await processPayment(
        amount,
        email,
        contact,
        userName,
        receipt,
        notes,
        apiUrl,
        razorpayKeyId,
      );

      // Payment successful
      alert("Success", "Payment completed successfully!");
      onSuccess?.(paymentResponse);
    } catch (error: any) {
      console.error("Payment error:", error);

      const errorMessage =
        error.message || "An error occurred during payment. Please try again.";
      alert("Payment Failed", errorMessage);
      onError?.(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity
      style={[styles.button, loading && styles.buttonDisabled]}
      onPress={handlePayment}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.buttonText}>Pay ₹{(amount / 100).toFixed(2)}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#7B61FF",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
