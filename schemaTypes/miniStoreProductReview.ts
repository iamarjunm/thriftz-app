import { defineType } from "sanity";

export default defineType({
  name: "miniStoreProductReview",
  title: "Mini Store Product Review",
  type: "document",
  fields: [
    {
      name: "product",
      title: "Product",
      type: "reference",
      to: [{ type: "miniStoreProduct" }],
      validation: Rule => Rule.required()
    },
    {
      name: "store",
      title: "Store",
      type: "reference",
      to: [{ type: "miniStore" }],
      validation: Rule => Rule.required(),
      description: "Auto-populated from product's store"
    },
    {
      name: "reviewer",
      title: "Reviewer",
      type: "object",
      fields: [
        {
          name: "name",
          title: "Name",
          type: "string",
          validation: Rule => Rule.required()
        },
        {
          name: "email",
          title: "Email",
          type: "string",
          validation: Rule => Rule.required().email()
        },
        {
          name: "userId",
          title: "User ID",
          type: "string",
          description: "Firebase user ID"
        },
        {
          name: "profileImage",
          title: "Profile Image",
          type: "image",
          options: { hotspot: true }
        }
      ],
      validation: Rule => Rule.required()
    },
    {
      name: "rating",
      title: "Rating",
      type: "number",
      validation: Rule => Rule.required().min(1).max(5),
      description: "Rating from 1 to 5 stars"
    },
    {
      name: "title",
      title: "Review Title",
      type: "string",
      validation: Rule => Rule.required().max(100)
    },
    {
      name: "comment",
      title: "Review Comment",
      type: "text",
      validation: Rule => Rule.required().max(1000)
    },
    {
      name: "isVerifiedPurchase",
      title: "Verified Purchase",
      type: "boolean",
      initialValue: false,
      description: "Whether this review is from a verified purchase"
    },
    {
      name: "purchaseDate",
      title: "Purchase Date",
      type: "datetime",
      description: "Date when the product was purchased (for verified reviews)"
    },
    {
      name: "isApproved",
      title: "Approved",
      type: "boolean",
      initialValue: true,
      description: "Whether this review is approved for display"
    },
    {
      name: "isHelpful",
      title: "Helpful Count",
      type: "number",
      initialValue: 0,
      description: "Number of users who found this review helpful"
    },
    {
      name: "productVariant",
      title: "Product Variant",
      type: "object",
      fields: [
        {
          name: "size",
          title: "Size",
          type: "string"
        },
        {
          name: "color",
          title: "Color",
          type: "string"
        },
        {
          name: "other",
          title: "Other Variant Info",
          type: "string"
        }
      ],
      description: "Specific variant of the product being reviewed"
    },
    {
      name: "pros",
      title: "Pros",
      type: "array",
      of: [{ type: "string" }],
      description: "What the reviewer liked about the product"
    },
    {
      name: "cons",
      title: "Cons",
      type: "array",
      of: [{ type: "string" }],
      description: "What the reviewer didn't like about the product"
    },
    {
      name: "tags",
      title: "Review Tags",
      type: "array",
      of: [{ type: "string" }],
      options: {
        list: [
          { title: "Great Quality", value: "great-quality" },
          { title: "Good Value", value: "good-value" },
          { title: "Fast Shipping", value: "fast-shipping" },
          { title: "As Described", value: "as-described" },
          { title: "Would Buy Again", value: "would-buy-again" },
          { title: "Recommend", value: "recommend" },
          { title: "Poor Quality", value: "poor-quality" },
          { title: "Not As Described", value: "not-as-described" },
          { title: "Overpriced", value: "overpriced" },
          { title: "Defective", value: "defective" }
        ]
      },
      description: "Tags that describe this product review"
    },
    {
      name: "images",
      title: "Review Images",
      type: "array",
      of: [{
        type: "image",
        options: { hotspot: true }
      }],
      options: {
        layout: "grid"
      },
      description: "Images of the actual product from the reviewer"
    },
    {
      name: "storeResponse",
      title: "Store Response",
      type: "object",
      fields: [
        {
          name: "response",
          title: "Response Text",
          type: "text",
          validation: Rule => Rule.max(500)
        },
        {
          name: "respondedAt",
          title: "Responded At",
          type: "datetime"
        },
        {
          name: "responderName",
          title: "Responder Name",
          type: "string"
        }
      ],
      description: "Optional response from the store owner"
    },
    {
      name: "qualityRating",
      title: "Quality Rating",
      type: "number",
      validation: Rule => Rule.min(1).max(5),
      description: "Specific rating for product quality"
    },
    {
      name: "valueRating",
      title: "Value for Money Rating",
      type: "number",
      validation: Rule => Rule.min(1).max(5),
      description: "Specific rating for value for money"
    },
    {
      name: "deliveryRating",
      title: "Delivery Rating",
      type: "number",
      validation: Rule => Rule.min(1).max(5),
      description: "Specific rating for delivery experience"
    }
  ],
  preview: {
    select: {
      title: 'title',
      rating: 'rating',
      reviewer: 'reviewer.name',
      product: 'product.title',
      store: 'store.name'
    },
    prepare({ title, rating, reviewer, product, store }) {
      const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
      return {
        title: title,
        subtitle: `${stars} by ${reviewer} for "${product}" at ${store}`,
        media: null
      }
    }
  },
  orderings: [
    {
      title: 'Rating (High to Low)',
      name: 'ratingDesc',
      by: [
        { field: 'rating', direction: 'desc' },
        { field: '_createdAt', direction: 'desc' }
      ]
    },
    {
      title: 'Most Recent',
      name: 'createdAtDesc',
      by: [{ field: '_createdAt', direction: 'desc' }]
    },
    {
      title: 'Most Helpful',
      name: 'helpfulDesc',
      by: [
        { field: 'isHelpful', direction: 'desc' },
        { field: '_createdAt', direction: 'desc' }
      ]
    },
    {
      title: 'Verified Purchases First',
      name: 'verifiedFirst',
      by: [
        { field: 'isVerifiedPurchase', direction: 'desc' },
        { field: '_createdAt', direction: 'desc' }
      ]
    }
  ]
});
