import { defineType } from "sanity";

export default defineType({
  name: "miniStoreOrder",
  title: "Mini Store Order",
  type: "document",
  fields: [
    { name: "store", title: "Store", type: "reference", to: [{ type: "miniStore" }], validation: Rule => Rule.required() },
    { name: "buyer", title: "Buyer", type: "reference", to: [{ type: "userProfile" }], validation: Rule => Rule.required() },
    {
      name: "products",
      title: "Products",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "product", title: "Product", type: "reference", to: [{ type: "miniStoreProduct" }] },
            { name: "quantity", title: "Quantity", type: "number", validation: Rule => Rule.min(1) },
            { name: "size", title: "Size", type: "string", description: "Size selected for this product (if applicable)" }
          ]
        }
      ]
    },
    { name: "total", title: "Total Amount", type: "number", validation: Rule => Rule.required().min(0) },
    { name: "status", title: "Order Status", type: "string", options: { list: [{ title: "Pending", value: "pending" }, { title: "Confirmed", value: "confirmed" }, { title: "Shipped", value: "shipped" }, { title: "Delivered", value: "delivered" }, { title: "Cancelled", value: "cancelled" }] }, initialValue: "pending" },
    { name: "paymentType", title: "Payment Type", type: "string", options: { list: [{ title: "COD", value: "cod" }, { title: "Prepaid", value: "prepaid" }] } },
    { name: "orderId", title: "Order ID", type: "string", description: "Unique order identifier", validation: Rule => Rule.required() },
    { name: "razorpayOrderId", title: "Razorpay Order ID", type: "string", description: "Razorpay order ID for prepaid orders" },
    { name: "razorpayPaymentId", title: "Razorpay Payment ID", type: "string", description: "Razorpay payment ID for prepaid orders" },

    // Discount Information
    {
      name: "discount",
      title: "Applied Discount",
      type: "reference",
      to: [{ type: "discountCode" }],
      weak: true,
      description: "Reference to the applied discount code"
    },
    {
      name: "discountCode",
      title: "Discount Code",
      type: "string",
      description: "The discount code that was applied"
    },
    {
      name: "discountType",
      title: "Discount Type",
      type: "string",
      options: {
        list: [
          { title: "Percentage", value: "percentage" },
          { title: "Fixed Amount", value: "fixed" },
          { title: "Free Shipping", value: "shipping" }
        ]
      },
      description: "Type of discount applied"
    },
    {
      name: "discountValue",
      title: "Discount Value",
      type: "number",
      description: "The value of the discount (percentage or fixed amount)"
    },

    // Customer Information
    { name: "customerName", title: "Customer Full Name", type: "string", validation: Rule => Rule.required() },
    { name: "customerEmail", title: "Customer Email", type: "string", validation: Rule => Rule.required().email() },
    { name: "customerPhone", title: "Customer Phone Number", type: "string", validation: Rule => Rule.required() },

    // Shipping Address Details
    { name: "shippingAddress", title: "Shipping Address", type: "text", validation: Rule => Rule.required() },
    { name: "shippingCity", title: "City", type: "string", validation: Rule => Rule.required() },
    { name: "shippingState", title: "State", type: "string", validation: Rule => Rule.required() },
    { name: "shippingPincode", title: "Pincode", type: "string", validation: Rule => Rule.required().length(6) },
    { name: "deliveryInstructions", title: "Delivery Instructions", type: "text", description: "Any special delivery instructions" },

    { name: "cancellationReason", title: "Cancellation Reason", type: "text", description: "Reason provided when order is cancelled", hidden: ({ document }) => document?.status !== "cancelled" },
    { name: "cancellationIsDelivered", title: "Was Delivered?", type: "boolean", description: "Whether the product was delivered before cancellation", hidden: ({ document }) => document?.status !== "cancelled" },
    { name: "cancellationHasPaid", title: "Has Paid?", type: "boolean", description: "Whether the customer had already paid", hidden: ({ document }) => document?.status !== "cancelled" },
    { name: "cancellationContactPhone", title: "Cancellation Contact Phone", type: "string", description: "Phone number provided for cancellation follow-up", hidden: ({ document }) => document?.status !== "cancelled" },
    { name: "createdAt", title: "Created At", type: "datetime", initialValue: () => new Date().toISOString(), readOnly: true }
  ]
});
