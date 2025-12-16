import { defineType } from "sanity";

export default defineType({
  name: "subscriptionPlan",
  title: "Subscription Plan",
  type: "document",
  fields: [
    { name: "name", title: "Plan Name", type: "string", validation: Rule => Rule.required() },
    { name: "slug", title: "Plan Slug", type: "slug", options: { source: "name" } },
    { name: "planType", title: "Plan Type", type: "string", options: { list: ["free", "paid"] }, initialValue: "paid", validation: Rule => Rule.required() },
    { name: "price", title: "Monthly Price (₹)", type: "number", validation: Rule => Rule.min(0), description: "Leave as 0 for free plans" },
    { name: "extraListings", title: "Extra Listings", type: "number", validation: Rule => Rule.required().min(0), description: "Additional listings beyond the free tier" },
    { name: "productAdsPerMonth", title: "Product Ads Per Month", type: "number", validation: Rule => Rule.required().min(0), description: "Number of product ads allowed per month" },
    { name: "features", title: "Features", type: "array", of: [{ type: "string" }] },
    { name: "isActive", title: "Is Active", type: "boolean", initialValue: true },
    { name: "sortOrder", title: "Sort Order", type: "number", initialValue: 0 },
    { name: "description", title: "Plan Description", type: "text", rows: 3 },
    { name: "campusTopSeller", title: "Campus Top Seller Badge", type: "boolean", initialValue: false, description: "Whether this plan includes the campus top seller badge" },
    { name: "priorityInSearch", title: "Priority in Search Results", type: "boolean", initialValue: false, description: "Whether this plan gets priority in campus search results" }
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'planType',
      media: 'isActive'
    }
  }
});
