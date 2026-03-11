import { defineType } from "sanity";

export default defineType({
  name: "productListing",
  title: "Product Listing",
  type: "document",
  fields: [
    {
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().max(100),
      description: "Keep it concise (max 100 characters)"
    },
    {
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
        isUnique: (value, context) => context.defaultIsUnique(value, context)
      },
      validation: (Rule) => Rule.required()
    },
    {
      name: "description",
      title: "Description",
      type: "text",
      validation: (Rule) => Rule.required().min(30).max(500),
      description: "Detailed description (30-500 characters)"
    },
    {
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "📚 Textbooks & Study Materials", value: "textbooks" },
          { title: "🛠 Lab Equipment", value: "lab-equipment" },
          { title: "💻 Electronics", value: "electronics" },
          { title: "🪑 Furniture", value: "furniture" },
          { title: "👕 Clothing", value: "clothing" },
          { title: "🎒 Accessories", value: "accessories" },
          { title: "🎮 Gaming", value: "gaming" },
          { title: "🚲 Vehicles", value: "vehicles" },
          { title: "🎨 Art & Collectibles", value: "art-collectibles" },
          { title: "🎭 Miscellaneous", value: "other" }
        ],
        layout: "dropdown"
      },
      validation: (Rule) => Rule.required()
    },
    {
      name: "condition",
      title: "Condition",
      type: "string",
      options: {
        list: [
          { title: "Brand New", value: "new" },
          { title: "Like New", value: "like-new" },
          { title: "Good", value: "good" },
          { title: "Fair", value: "fair" },
          { title: "Poor", value: "poor" }
        ]
      },
      validation: (Rule) => Rule.required()
    },
    {
      name: "listingType",
      title: "Listing Type",
      type: "string",
      options: {
        list: [
          { title: "Sell", value: "sell" },
          { title: "Lend", value: "lend" }
        ]
      },
      validation: (Rule) => Rule.required()
    },
    {
      name: "price",
      title: "Price (₹)",
      type: "number",
      validation: (Rule) => Rule.min(0).precision(2),
      description: "Price in Indian Rupees",
      hidden: ({ document }) => document?.listingType !== "sell"
    },
    {
      name: "rentalRate",
      title: "Rental Rate",
      type: "object",
      hidden: ({ document }) => document?.listingType !== "lend",
      fields: [
        {
          name: "amount",
          title: "Rate (₹)",
          type: "number",
          validation: (Rule) => Rule.min(0).precision(2).required()
        },
        {
          name: "duration",
          title: "Rate Per",
          type: "string",
          options: {
            list: [
              { title: "Per Hour", value: "hour" },
              { title: "Per Day", value: "day" },
              { title: "Per Week", value: "week" },
              { title: "Per Month", value: "month" }
            ]
          },
          validation: (Rule) => Rule.required()
        },
        {
          name: "deposit",
          title: "Security Deposit (₹)",
          type: "number",
          validation: (Rule) => Rule.min(0).precision(2)
        }
      ]
    },
    {
      name: "productAge",
      title: "Product Age",
      type: "object",
      fields: [
        {
          name: "years",
          title: "Years",
          type: "number",
          validation: (Rule) => Rule.min(0).integer()
        },
        {
          name: "months",
          title: "Months",
          type: "number",
          validation: (Rule) => Rule.min(0).max(11).integer()
        }
      ],
      description: "How long have you owned this item?"
    },
    {
      name: "images",
      title: "Images",
      type: "array",
      of: [{ type: "image" }],
      options: {
        hotspot: true,
        layout: "grid"
      },
      validation: (Rule) => Rule.required().min(1).max(10),
      description: "Upload 1-10 clear photos of the item"
    },
    {
      name: "isAnonymous",
      title: "List Anonymously?",
      type: "boolean",
      initialValue: false
    },
    {
      name: "anonymousName",
      title: "Display Name",
      type: "string",
      description: "Visible name if listing anonymously",
      hidden: ({ document }) => !document?.isAnonymous,
      validation: (Rule) => Rule.max(30)
    },
    {
      name: "seller",
      title: "Seller",
      type: "reference",
      to: [{ type: "userProfile" }],
      validation: (Rule) => Rule.required()
    },
    {
      name: "location",
      title: "Location",
      type: "geopoint",
      description: "Approximate location for pickup/delivery"
    },
    {
      name: "tags",
      title: "Tags",
      type: "array",
      of: [{ type: "string" }],
      options: {
        layout: "tags"
      },
      description: "Keywords to help buyers find your listing"
    },
    {
      name: "isAvailable",
      title: "Is Available?",
      type: "boolean",
      initialValue: true,
      description: "Uncheck if item is no longer available"
    },
    {
      name: "expirationDate",
      title: "Expiration Date",
      type: "datetime",
      description: "When this listing should expire (optional)"
    },
    {
      name: "isBoosted",
      title: "Boosted Product?",
      type: "boolean",
      initialValue: false,
      description: "Check if this product is boosted for better visibility"
    },
    {
      name: "approvalStatus",
      title: "Approval Status",
      type: "string",
      options: {
        list: [
          { title: "Pending", value: "pending" },
          { title: "Approved", value: "approved" },
          { title: "Rejected", value: "rejected" }
        ],
        layout: "radio"
      },
      initialValue: "pending",
      description: "New user listings default to pending and must be approved in Thriftz HQ before they appear in the marketplace."
    },
    {
      name: "createdAt",
      title: "Created At",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      readOnly: true
    },
    {
      name: "updatedAt",
      title: "Last Updated",
      type: "datetime",
      description: "Automatically updated when changes are made",
      readOnly: true
    }
  ],
  orderings: [
    {
      title: 'Newest First',
      name: 'createdAtDesc',
      by: [
        { field: 'createdAt', direction: 'desc' }
      ]
    },
    {
      title: 'Price: Low to High',
      name: 'priceAsc',
      by: [
        { field: 'price', direction: 'asc' }
      ]
    }
  ],
  preview: {
    select: {
      title: 'title',
      media: 'images.0',
      condition: 'condition',
      price: 'price',
      listingType: 'listingType'
    },
    prepare(selection) {
      const { title, media, condition, price, listingType } = selection;
      const subtitle = `${condition} • ${listingType === 'sell' ? `₹${price}` : listingType}`;
      return {
        title,
        media,
        subtitle
      };
    }
  }
});