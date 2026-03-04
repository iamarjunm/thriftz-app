import { defineField, defineType } from "sanity";

export default defineType({
  name: "userProfile",
  title: "User Profile",
  type: "document",
  fields: [
    {
      name: "uid",
      title: "Firebase UID",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "fcmToken",
      title: "FCM Tokens",
      type: "array",
      of: [{ type: "string" }],
      description: "Firebase Cloud Messaging tokens for push notifications",
    },
    {
      name: "fullName",
      title: "Full Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "email",
      title: "Email Address",
      type: "string",
      validation: (Rule) => Rule.email(),
    },
    {
      name: "college",
      title: "College",
      type: "reference",
      to: [{ type: "college" }],
      description: "The college this user belongs to",
    },
    {
      name: "phone",
      title: "Phone Number",
      type: "string",
      description: "Please enter a valid phone number with country code",
      validation: (Rule) => Rule.regex(
        /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/,
        {
          name: "phone number",
        }
      ),
    },
    {
      name: "profileImage",
      title: "Profile Image",
      type: "image",
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: "alt",
          title: "Alternative Text",
          type: "string",
          description: "Important for SEO and accessibility",
        }
      ]
    },
    {
      name: "bio",
      title: "Biography",
      type: "text",
      rows: 2,
      description: "Short bio (max 100 characters). No phone numbers or URLs allowed.",
      validation: (Rule) =>
        Rule.max(100).custom((bio: string) => {
          if (!bio) return true;
          // Simple check for urls
          const urlRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|([a-zA-Z0-9-]+\.[a-zA-Z]{2,}(\/[^\s]*)?)/i;
          if (urlRegex.test(bio)) return "URLs are not allowed in bio";
          // Simple check for phone numbers (looks for 7+ digits)
          const phoneRegex = /(?:\+?\d[\d\-\s()]{6,}\d)/;
          if (phoneRegex.test(bio)) return "Phone numbers are not allowed in bio";
          return true;
        }),
    },
    {
      name: "socialLinks",
      title: "Social Links",
      type: "array",
      of: [{ type: "url" }],
      description: "Links to your social media profiles",
    },
    {
      name: "joinedDate",
      title: "Joined Date",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      readOnly: true,
    },
    {
      name: "currentSubscription",
      title: "Current Active Subscription",
      type: "reference",
      to: [{ type: "userSubscription" }],
      description: "Reference to the user's current active subscription (optional for free users)"
    },
    {
      name: "hasCreatedFirstListing",
      title: "Has Created First Listing",
      type: "boolean",
      initialValue: false
    },
    {
      name: "monthlyListingsUsed",
      title: "Monthly Listings Used",
      type: "number",
      initialValue: 0,
      description: "Number of listings used this month (starts at 0 for all users)",
      validation: Rule => Rule.min(0)
    },
    {
      name: "monthlyProductAdsUsed",
      title: "Monthly Product Ads Used",
      type: "number",
      initialValue: 0,
      description: "Number of product ads used this month (starts at 0 for all users)",
      validation: Rule => Rule.min(0)
    },
    {
      name: "lastListingReset",
      title: "Last Listing Reset Date",
      type: "datetime",
      description: "Date when monthly listings were last reset (auto-set for new users)",
      initialValue: () => new Date().toISOString()
    },
    {
      name: "extraListingsPurchased",
      title: "Extra Listings Purchased",
      type: "number",
      initialValue: 0,
      description: "Number of extra listings purchased by the user (lifetime total)",
      validation: Rule => Rule.min(0)
    },
    // Credits System
    defineField({
      name: 'totalCredits',
      title: 'Total Credits',
      type: 'number',
      initialValue: 0,
      description: 'Total credits available to the user',
      validation: Rule => Rule.min(0).integer(),
    }),
    defineField({
      name: 'lifetimeCreditsEarned',
      title: 'Lifetime Credits Earned',
      type: 'number',
      initialValue: 0,
      description: 'Total credits earned by the user (includes spent credits)',
      validation: Rule => Rule.min(0).integer(),
    }),
    defineField({
      name: 'creditsHistory',
      title: 'Credits History',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          { name: 'date', type: 'datetime', title: 'Date', initialValue: () => new Date().toISOString() },
          { name: 'amount', type: 'number', title: 'Amount' },
          {
            name: 'type', type: 'string', title: 'Type',
            options: {
              list: [
                { title: 'Sign Up Bonus', value: 'signup' },
                { title: 'Referral Bonus', value: 'referral' },
                { title: 'Purchase', value: 'purchase' },
                { title: 'Redemption', value: 'redemption' },
                { title: 'Listing Spend', value: 'listing' },
                { title: 'Admin Adjustment', value: 'admin' },
                { title: 'Activity Reward', value: 'activity' },
                { title: 'Other', value: 'other' }
              ]
            }
          },
          { name: 'description', type: 'string', title: 'Description' },
          { name: 'referenceId', type: 'string', title: 'Reference ID' },
        ]
      }],
      description: 'History of all credit transactions',
    }),

    // Referral System
    defineField({
      name: 'referralCode',
      title: 'Referral Code',
      type: 'string',
      description: 'Unique code used to refer other users',
      readOnly: true,
    }),
    defineField({
      name: 'referredBy',
      title: 'Referred By',
      type: 'reference',
      to: [{ type: 'userProfile' }],
      description: 'The user who referred this user',
    }),
    defineField({
      name: 'referralStats',
      title: 'Referral Stats',
      type: 'object',
      fields: [
        { name: 'totalReferrals', type: 'number', title: 'Total Referrals', initialValue: 0 },
        { name: 'activeReferrals', type: 'number', title: 'Active Referrals', initialValue: 0 },
        { name: 'creditsEarned', type: 'number', title: 'Credits Earned', initialValue: 0 },
      ],
      description: 'Statistics about user\'s referrals',
    }),

    // Rewards
    defineField({
      name: 'rewardHistory',
      title: 'Reward Redemption History',
      type: 'array',
      of: [{
        type: 'reference',
        to: [{ type: 'reward' }],
        options: {
          disableNew: true,
        }
      }],
      description: 'History of rewards redeemed by the user',
    }),
    defineField({
      name: 'savedRewards',
      title: 'Saved Rewards',
      type: 'array',
      of: [{
        type: 'reference',
        to: [{ type: 'reward' }],
        options: {
          disableNew: true,
        }
      }],
      description: 'Rewards saved by the user for later',
    }),

    defineField({
      name: 'cartItems',
      title: 'Cart Items',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'cartItem',
          fields: [
            { name: 'productId', title: 'Product ID', type: 'string' },
            { name: 'title', title: 'Title', type: 'string' },
            { name: 'price', title: 'Price', type: 'number' },
            { name: 'quantity', title: 'Quantity', type: 'number' },
            { name: 'storeName', title: 'Store Name', type: 'string' },
            { name: 'image', title: 'Image URL', type: 'url' },
            { name: 'selectedSize', title: 'Selected Size', type: 'string' },
            { name: 'type', title: 'Type', type: 'string' },
            { name: 'addedAt', title: 'Added At', type: 'datetime' },
          ],
        },
      ],
      initialValue: [],
    }),

    defineField({
      name: 'defaultShipping',
      title: 'Default Shipping Address',
      type: 'object',
      fields: [
        { name: 'customerName', title: 'Customer Name', type: 'string' },
        { name: 'customerPhone', title: 'Customer Phone', type: 'string' },
        { name: 'shippingAddress', title: 'Shipping Address', type: 'text' },
        { name: 'shippingCity', title: 'City', type: 'string' },
        { name: 'shippingState', title: 'State', type: 'string' },
        { name: 'shippingPincode', title: 'Pincode', type: 'string' },
        { name: 'deliveryInstructions', title: 'Delivery Instructions', type: 'text' },
      ],
    })
  ],
  preview: {
    select: {
      title: 'fullName',
      subtitle: 'email',
      media: 'profileImage'
    },
    prepare(selection) {
      const { title, subtitle, media } = selection;
      return {
        title: title || 'Unnamed User',
        subtitle: subtitle || 'No Email',
        media: media
      };
    }
  }
});
