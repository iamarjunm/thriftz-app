import { defineType } from "sanity";

export default defineType({
  name: "productAdBoost",
  title: "Product Ad Boost",
  type: "document",
  fields: [
    { name: "product", title: "Product", type: "reference", to: [{ type: "productListing" }], validation: Rule => Rule.required() },
    { name: "seller", title: "Seller", type: "reference", to: [{ type: "userProfile" }], validation: Rule => Rule.required() },
    { name: "status", title: "Status", type: "string", options: { list: ["active", "expired", "cancelled", "pending"] }, initialValue: "pending" },
    { name: "startTime", title: "Start Time", type: "datetime", initialValue: () => new Date().toISOString() },
    { name: "endTime", title: "End Time", type: "datetime", description: "Boost expires after 48 hours from start time" },
    { name: "razorpayPaymentId", title: "Razorpay Payment ID", type: "string", description: "Payment reference for this boost" },
    { name: "amount", title: "Amount Paid (₹)", type: "number", validation: Rule => Rule.required().min(0) },
    { name: "boostType", title: "Boost Type", type: "string", options: { list: ["subscription_credit", "paid_boost"] }, initialValue: "paid_boost", description: "Whether this boost uses subscription credits or is paid separately" },
    { name: "createdAt", title: "Created At", type: "datetime", initialValue: () => new Date().toISOString(), readOnly: true },
    { name: "updatedAt", title: "Updated At", type: "datetime", initialValue: () => new Date().toISOString() },
    { name: "impressions", title: "Impressions", type: "number", initialValue: 0, description: "Number of times this boosted product was shown" },
    { name: "clicks", title: "Clicks", type: "number", initialValue: 0, description: "Number of clicks on this boosted product" }
  ]
});
