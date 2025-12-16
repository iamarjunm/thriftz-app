import { defineType, defineField } from 'sanity';

export default defineType({
  name: 'miniStoreBanner',
  title: 'Mini Store Banner',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Banner Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'subtitle',
      title: 'Banner Subtitle',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'promotionText',
      title: 'Promotion Text',
      type: 'string',
      description: 'Main promotional message',
    }),
    defineField({
      name: 'backgroundImage',
      title: 'Background Image',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'backgroundColor',
      title: 'Background Color',
      type: 'string',
      options: {
        list: [
          { title: 'Purple Gradient', value: 'purple' },
          { title: 'Blue Gradient', value: 'blue' },
          { title: 'Green Gradient', value: 'green' },
          { title: 'Orange Gradient', value: 'orange' },
          { title: 'Pink Gradient', value: 'pink' },
        ],
      },
      initialValue: 'purple',
    }),
    defineField({
      name: 'buttonText',
      title: 'Button Text',
      type: 'string',
      initialValue: 'Explore Stores',
    }),
    defineField({
      name: 'buttonLink',
      title: 'Button Link',
      type: 'string',
      description: 'URL or path for the button link',
    }),
    defineField({
      name: 'secondaryButtonText',
      title: 'Secondary Button Text',
      type: 'string',
    }),
    defineField({
      name: 'secondaryButtonLink',
      title: 'Secondary Button Link',
      type: 'string',
    }),
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      description: 'Set to false to hide this banner',
      initialValue: true,
    }),
    defineField({
      name: 'priority',
      title: 'Priority',
      type: 'number',
      description: 'Higher numbers appear first (1-10)',
      initialValue: 5,
      validation: (rule) => rule.min(1).max(10),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'promotionText',
      media: 'backgroundImage',
      isActive: 'isActive',
    },
    prepare({ title, subtitle, media, isActive }) {
      return {
        title: title,
        subtitle: `${subtitle || 'No promotion text'}${!isActive ? ' (Inactive)' : ''}`,
        media,
      };
    },
  },
  orderings: [
    {
      title: 'Priority (High to Low)',
      name: 'priorityDesc',
      by: [{ field: 'priority', direction: 'desc' }],
    },
    {
      title: 'Created Date (Newest)',
      name: 'createdDesc',
      by: [{ field: '_createdAt', direction: 'desc' }],
    },
  ],
});
