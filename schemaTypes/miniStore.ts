// miniStore.ts - CORRECTED REFERENCE

import { defineType } from "sanity";

export default defineType({
  name: "miniStore",
  title: "Mini Store",
  type: "document",
  fields: [
    { name: "name", title: "Store Name", type: "string", validation: Rule => Rule.required() },
    {
      name: "entryCode",
      title: "Entry Code",
      type: "string",
      description: "16-digit randomized code for admin portal access (auto-generated)",
      validation: Rule => Rule.required().length(16).regex(/^\d{16}$/, { name: "16-digit-number" }),
      readOnly: false,
      initialValue: () => {
        // Generate a random 16-digit number
        return Math.floor(1000000000000000 + Math.random() * 9000000000000000).toString();
      }
    },
    {
      name: "regenerateEntryCode",
      title: "Regenerate Entry Code",
      type: "boolean",
      description: "Check this box to generate a new entry code (uncheck after saving)",
      initialValue: false
    },
    { name: "slug", title: "Slug", type: "slug", options: { source: "name", maxLength: 96 }, validation: Rule => Rule.required() },
    { name: "description", title: "Description", type: "text" },
    { name: "coverImage", title: "Cover Image", type: "image", options: { hotspot: true } },
    {
      name: "categories",
      title: "Categories",
      type: "string",
      options: {
        list: [
          { title: "Clothing & Fashion", value: "clothing-fashion" },
          { title: "Electronics", value: "electronics" },
          { title: "Books", value: "books" },
          { title: "Accessories", value: "accessories" },
          { title: "Home & Garden", value: "home-garden" },
          { title: "Sports & Outdoors", value: "sports-outdoors" },
          { title: "Beauty & Health", value: "beauty-health" },
          { title: "Flowers", value: "flowers" },
          { title: "Other", value: "other" }
        ],
        layout: "dropdown"
      },
      validation: Rule => Rule.required()
    },
    {
      name: "paymentOptions",
      title: "Payment Options",
      type: "array",
      of: [{ type: "string" }],
      options: {
        list: [
          { title: "Prepaid", value: "prepaid" },
          { title: "Cash on Delivery (COD)", value: "cod" }
        ],
        layout: "checkbox"
      },
      description: "Select which payment methods are available for this store.",
      validation: Rule => Rule.required().min(1)
    },
    { name: "owner", title: "Owner", type: "reference", to: [{ type: "userProfile" }], validation: Rule => Rule.required() },
    {
      name: "college",
      title: "College",
      type: "reference",
      to: [{ type: "college" }],
      description: "The college this mini store belongs to",
      validation: Rule => Rule.required()
    },
    { name: "bannerImages", title: "Banner Images", type: "array", of: [{ type: "image" }], options: { hotspot: true } },
    {
      name: "designPreset",
      title: "Store Design Preset",
      type: "reference",
      to: [{ type: "miniStoreDesignSchema" }],
      description: "Choose a design preset for your store's look and feel.",
    },
    { name: "contactLink", title: "Contact Link", type: "url", description: "A link for customers to contact the store (e.g., WhatsApp, email, etc.)" },
    {
      name: "subscriptionPlan",
      title: "Subscription Plan",
      type: "string",
      options: {
        list: [
          { title: "Starter", value: "starter" },
          { title: "Boosted", value: "boosted" },
          { title: "Premium", value: "premium" }
        ],
        layout: "dropdown"
      },
      description: "Select the subscription plan for this store",
      validation: Rule => Rule.required()
    },
    { name: "logo", title: "Store Logo", type: "image", options: { hotspot: true }, description: "Upload the store's logo." },
  ]
});