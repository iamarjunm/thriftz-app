// schemas/discountCode.ts

import { defineType, defineField } from 'sanity';

export default defineType({
  name: 'discountCode',
  title: 'Discount Code',
  type: 'document',
  fields: [
    defineField({
      name: 'code',
      title: 'Discount Code',
      type: 'string',
      validation: (rule) => rule.required().min(3).max(20).regex(/^[A-Z0-9]+$/, {
        name: 'uppercase alphanumeric',
        invert: false
      }),
      description: 'Use uppercase letters and numbers only (e.g., SAVE20, WELCOME10)',
    }),
    defineField({
      name: 'title',
      title: 'Title/Name',
      type: 'string',
      validation: (rule) => rule.required(),
      description: 'Internal name for this discount code',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 2,
      description: 'Description of what this discount offers',
    }),
    defineField({
      name: 'discountType',
      title: 'Discount Type',
      type: 'string',
      options: {
        list: [
          { title: 'Percentage', value: 'percentage' },
          { title: 'Fixed Amount', value: 'fixed' },
          { title: 'Free Shipping', value: 'shipping' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'discountValue',
      title: 'Discount Value',
      type: 'number',
      description: 'For percentage: enter number without % (e.g., 20 for 20%). For fixed: enter amount in rupees.',
      validation: (rule) => rule.required().min(0).custom((value, context) => {
        const parent = context.parent as any;
        if (parent?.discountType === 'percentage' && typeof value === 'number' && value > 100) {
          return 'Percentage value cannot be more than 100.';
        }
        return true;
      }),
    }),
    defineField({
      name: 'minimumOrderValue',
      title: 'Minimum Order Value (₹)',
      type: 'number',
      description: 'Minimum cart value required to use this discount',
      initialValue: 0,
    }),
    defineField({
      name: 'maximumDiscountAmount',
      title: 'Maximum Discount Amount (₹)',
      type: 'number',
      description: 'Maximum discount amount for percentage discounts (optional)',
      hidden: ({ parent }) => parent?.discountType !== 'percentage',
      // Ensure the value is positive if it's set
      validation: (rule) => rule.custom((value, context) => {
        const parent = context.parent as any;
        if (parent?.discountType === 'percentage' && value !== undefined && value < 0) {
          return 'Maximum discount amount cannot be negative.';
        }
        return true;
      }),
    }),
    defineField({
      name: 'applicableStores',
      title: 'Applicable Stores',
      type: 'string',
      options: {
        list: [
          { title: 'All Mini Stores', value: 'all' },
          { title: 'Specific Mini Store', value: 'specific' },
        ],
      },
      initialValue: 'all',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'specificStore',
      title: 'Specific Mini Store',
      type: 'reference',
      to: [{ type: 'miniStore' }],
      hidden: ({ parent }) => parent?.applicableStores !== 'specific',
      validation: (rule) => rule.custom((value, context) => {
        const parent = context.parent as any;
        if (parent?.applicableStores === 'specific' && !value) {
          return 'Please select a mini store when "Specific Mini Store" is chosen';
        }
        return true;
      }),
    }),
    defineField({
      name: 'usageLimit',
      title: 'Usage Limit',
      type: 'number',
      description: 'Total number of times this code can be used (0 = unlimited)',
      initialValue: 0,
    }),
    defineField({
      name: 'usagePerUser',
      title: 'Usage Per User',
      type: 'number',
      description: 'Maximum times a single user can use this code (0 = unlimited)',
      initialValue: 1,
    }),
    defineField({
      name: 'currentUsage',
      title: 'Current Usage Count',
      type: 'number',
      description: 'How many times this code has been used (auto-updated)',
      initialValue: 0,
      readOnly: true,
    }),
    defineField({
      name: 'validFrom',
      title: 'Valid From',
      type: 'datetime',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'validUntil',
      title: 'Valid Until',
      type: 'datetime',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      description: 'Set to false to disable this discount code',
      initialValue: true,
    }),
    defineField({
      name: 'isFirstTimeUser',
      title: 'First Time Users Only',
      type: 'boolean',
      description: 'Restrict this code to first-time users only',
      initialValue: false,
    }),
    defineField({
      name: 'createdBy',
      title: 'Created By',
      type: 'reference',
      to: [{ type: 'userProfile' }],
      description: 'Admin who created this discount code',
    }),
  ],
  preview: {
    select: {
      title: 'code',
      subtitle: 'title',
      discountType: 'discountType',
      discountValue: 'discountValue',
      isActive: 'isActive',
      validUntil: 'validUntil',
    },
    prepare({ title, subtitle, discountType, discountValue, isActive, validUntil }) {
      const discountDisplay = discountType === 'percentage' 
        ? `${discountValue}%` 
        : discountType === 'fixed' 
        ? `₹${discountValue}` 
        : 'Free Shipping';
      
      const status = !isActive ? ' (Inactive)' : '';
      const expired = validUntil && new Date(validUntil) < new Date() ? ' (Expired)' : '';
      
      return {
        title: `${title} - ${discountDisplay}`,
        subtitle: `${subtitle}${status}${expired}`,
      };
    },
  },
  orderings: [
    {
      title: 'Created Date (Newest)',
      name: 'createdDesc',
      by: [{ field: '_createdAt', direction: 'desc' }],
    },
    {
      title: 'Valid Until (Soonest)',
      name: 'validUntilAsc',
      by: [{ field: 'validUntil', direction: 'asc' }],
    },
    {
      title: 'Code (A-Z)',
      name: 'codeAsc',
      by: [{ field: 'code', direction: 'asc' }],
    },
  ],
});