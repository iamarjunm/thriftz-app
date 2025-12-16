import { defineType } from "sanity";

export default defineType({
  name: "requestProduct",
  title: "Request Product",
  type: "document",
  fields: [
    {
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().max(100),
      description: "What product/service are you looking for? (max 100 characters)"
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
      description: "Detailed description of what you're looking for (30-500 characters)"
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
      name: "requestType",
      title: "Request Type",
      type: "string",
      options: {
        list: [
          { title: "Buy", value: "buy" },
          { title: "Rent", value: "rent" },
        ],
        layout: "radio"
      },
      validation: (Rule) => Rule.required()
    },
    {
      name: "priceRange",
      title: "Expected Price Range",
      type: "string",
      options: {
        list: [
          { title: "Under ₹500", value: "under-500" },
          { title: "₹500 - ₹1000", value: "500-1000" },
          { title: "₹1000 - ₹2000", value: "1000-2000" },
          { title: "₹2000 - ₹5000", value: "2000-5000" },
          { title: "₹5000 - ₹10000", value: "5000-10000" },
          { title: "Over ₹10000", value: "over-10000" },
          { title: "Negotiable", value: "negotiable" }
        ]
      },
      validation: (Rule) => Rule.required()
    },
    {
      name: "productAge",
      title: "Preferred Product Age",
      type: "object",
      fields: [
        {
          name: "years",
          title: "Max Years",
          type: "number",
          validation: (Rule) => Rule.min(0).integer()
        },
        {
          name: "months",
          title: "Max Months",
          type: "number",
          validation: (Rule) => Rule.min(0).max(11).integer()
        }
      ],
      description: "Maximum age you're willing to accept (leave blank for any age)"
    },
    {
      name: "condition",
      title: "Minimum Condition",
      type: "string",
      options: {
        list: [
          { title: "Brand New", value: "new" },
          { title: "Like New", value: "like-new" },
          { title: "Good", value: "good" },
          { title: "Fair", value: "fair" },
          { title: "Poor", value: "poor" },
          { title: "Any Condition", value: "any" }
        ]
      },
      initialValue: "good"
    },
    {
      name: "images",
      title: "Reference Images (Optional)",
      type: "array",
      of: [{ type: "image" }],
      options: { 
        hotspot: true,
        layout: "grid"
      },
      validation: (Rule) => Rule.max(5),
      description: "Upload reference images if you have specific requirements"
    },
    {
      name: "isAnonymous",
      title: "Request Anonymously?",
      type: "boolean",
      initialValue: true
    },
    {
      name: "anonymousName",
      title: "Display Name",
      type: "string",
      description: "Visible name if requesting anonymously",
      hidden: ({ document }) => !document?.isAnonymous,
      validation: (Rule) => Rule.max(30)
    },
    {
      name: "requestedBy",
      title: "Requested By",
      type: "reference",
      to: [{ type: "userProfile" }],
      validation: (Rule) => Rule.required()
    },
    {
      name: "location",
      title: "Preferred Location",
      type: "geopoint",
      description: "Your approximate location for pickup/delivery"
    },
    {
      name: "tags",
      title: "Tags",
      type: "array",
      of: [{ type: "string" }],
      options: {
        layout: "tags"
      },
      description: "Keywords to help sellers find your request"
    },
    {
      name: "isActive",
      title: "Is Active?",
      type: "boolean",
      initialValue: true,
      description: "Uncheck if request is no longer needed"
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
    }
  ],
  preview: {
    select: {
      title: 'title',
      category: 'category',
      requestType: 'requestType',
      priceRange: 'priceRange',
      createdAt: 'createdAt'
    },
    prepare(selection) {
      const { title, category, requestType, priceRange, createdAt } = selection;
      const date = new Date(createdAt).toLocaleDateString();
      const subtitle = `${category} • ${requestType} • ${priceRange} • ${date}`;
      return {
        title,
        subtitle
      };
    }
  }
});