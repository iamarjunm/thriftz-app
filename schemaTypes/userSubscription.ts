import { defineType } from "sanity";

export default defineType({
  name: "userSubscription",
  title: "User Subscription",
  type: "document",
  fields: [
    { name: "user", title: "User", type: "reference", to: [{ type: "userProfile" }], validation: Rule => Rule.required() },
    { name: "plan", title: "Subscription Plan", type: "reference", to: [{ type: "subscriptionPlan" }], validation: Rule => Rule.required() },
    { name: "status", title: "Status", type: "string", options: { list: ["active", "cancelled", "expired", "pending", "free"] }, initialValue: "free" },
    { name: "startDate", title: "Start Date", type: "datetime", initialValue: () => new Date().toISOString() },
    { name: "endDate", title: "End Date", type: "datetime", description: "For free plans, this can be left empty" },
    { name: "razorpaySubscriptionId", title: "Razorpay Subscription ID", type: "string", description: "Only for paid subscriptions" },
    { name: "autoRenew", title: "Auto Renew", type: "boolean", initialValue: false, description: "Only applicable for paid plans" },
    { name: "createdAt", title: "Created At", type: "datetime", initialValue: () => new Date().toISOString(), readOnly: true },
    { name: "updatedAt", title: "Updated At", type: "datetime", initialValue: () => new Date().toISOString() },
    { name: "cancelledAt", title: "Cancelled At", type: "datetime", description: "When the subscription was cancelled" },
    { name: "cancellationReason", title: "Cancellation Reason", type: "string", description: "Optional reason for cancellation" },
    { name: "isCurrentSubscription", title: "Is Current Active Subscription", type: "boolean", initialValue: false, description: "Mark as true for the user's current active subscription" },
    { name: "monthlyListingsUsed", title: "Monthly Listings Used", type: "number", initialValue: 0, description: "Number of listings used this month" },
    { name: "monthlyProductAdsUsed", title: "Monthly Product Ads Used", type: "number", initialValue: 0, description: "Number of product ads used this month" },
    { name: "lastListingReset", title: "Last Listing Reset Date", type: "datetime", description: "Date when monthly listings were last reset", initialValue: () => new Date().toISOString() }
  ],
  preview: {
    select: {
      title: 'user.fullName',
      subtitle: 'plan.name',
      media: 'user.profileImage'
    }
  }
});
