import { defineType } from "sanity";

export default defineType({
  name: "miniStoreReview",
  title: "Mini Store Review",
  type: "document",
  fields: [
    {
      name: "store",
      title: "Store",
      type: "reference",
      to: [{ type: "miniStore" }],
      validation: Rule => Rule.required()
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
      name: "tags",
      title: "Review Tags",
      type: "array",
      of: [{ type: "string" }],
      options: {
        list: [
          { title: "Great Service", value: "great-service" },
          { title: "Fast Delivery", value: "fast-delivery" },
          { title: "Quality Products", value: "quality-products" },
          { title: "Good Value", value: "good-value" },
          { title: "Friendly Staff", value: "friendly-staff" },
          { title: "Easy Communication", value: "easy-communication" },
          { title: "Reliable", value: "reliable" },
          { title: "Recommended", value: "recommended" }
        ]
      },
      description: "Tags that describe this review"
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
      description: "Optional images attached to the review"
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
    }
  ],
  preview: {
    select: {
      title: 'title',
      rating: 'rating',
      reviewer: 'reviewer.name',
      store: 'store.name'
    },
    prepare({ title, rating, reviewer, store }) {
      const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
      return {
        title: title,
        subtitle: `${stars} by ${reviewer} for ${store}`,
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
    }
  ]
});
