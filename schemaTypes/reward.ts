import { defineType, defineField } from 'sanity';

export default defineType({
  name: 'reward',
  title: 'Reward',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'rewardType',
      title: 'Reward Type',
      type: 'string',
      options: {
        list: [
          { title: 'Gift Card', value: 'giftCard' },
          { title: 'Discount Code', value: 'discountCode' },
          { title: 'Free Shipping', value: 'freeShipping' },
          { title: 'Exclusive Access', value: 'exclusiveAccess' },
          { title: 'Product', value: 'product' },
        ],
        layout: 'dropdown',
      },
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'pointsCost',
      title: 'Points Cost',
      type: 'number',
      validation: Rule => Rule.required().min(1).integer(),
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      description: 'Whether this reward is currently available for redemption',
      initialValue: true,
    }),
    defineField({
      name: 'startDate',
      title: 'Start Date',
      type: 'datetime',
      description: 'When this reward becomes available',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'endDate',
      title: 'End Date',
      type: 'datetime',
      description: 'When this reward expires',
    }),
    defineField({
      name: 'termsAndConditions',
      title: 'Terms and Conditions',
      type: 'array',
      of: [{ type: 'block' }],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'pointsCost',
      media: 'image',
    },
    prepare(selection) {
      const { title, subtitle, media } = selection;
      return {
        title: title,
        subtitle: `${subtitle} points`,
        media: media,
      };
    },
  },
});
