import { defineType, defineField } from 'sanity';

export default defineType({
  name: 'college',
  title: 'College',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'College Name',
      type: 'string',
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'name',
        maxLength: 96,
      },
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'email',
      title: 'Official Email',
      type: 'string',
      validation: Rule => Rule.required().email(),
      description: 'Official college email address',
    }),
    defineField({
      name: 'emailDomain',
      title: 'Email Domain',
      type: 'string',
      description: 'Student email domain for verification (e.g., @college.edu)',
      validation: Rule => Rule.required().regex(
        /^@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        {
          name: 'email domain',
          invert: false,
        }
      ),
    }),
    defineField({
      name: 'logo',
      title: 'College Logo',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: 'alt',
          title: 'Alternative Text',
          type: 'string',
        }
      ],
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'object',
      fields: [
        {
          name: 'city',
          title: 'City',
          type: 'string',
          validation: Rule => Rule.required(),
        },
        {
          name: 'state',
          title: 'State',
          type: 'string',
          validation: Rule => Rule.required(),
        },
        {
          name: 'country',
          title: 'Country',
          type: 'string',
          initialValue: 'India',
          validation: Rule => Rule.required(),
        },
        {
          name: 'address',
          title: 'Full Address',
          type: 'text',
          rows: 2,
        },
        {
          name: 'coordinates',
          title: 'GPS Coordinates',
          type: 'geopoint',
        },
      ],
    }),
    defineField({
      name: 'phone',
      title: 'Contact Phone',
      type: 'string',
      validation: Rule => Rule.regex(
        /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/,
        {
          name: 'phone number',
        }
      ),
    }),
    defineField({
      name: 'website',
      title: 'Website',
      type: 'url',
    }),
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      description: 'Whether this college is currently active on the platform',
      initialValue: true,
    }),
    defineField({
      name: 'joinedDate',
      title: 'Joined Date',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      readOnly: true,
    }),
    defineField({
      name: 'studentCount',
      title: 'Estimated Student Count',
      type: 'number',
      description: 'Approximate number of students enrolled',
      validation: Rule => Rule.min(0).integer(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      description: 'Brief description about the college',
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'location.city',
      media: 'logo',
      isActive: 'isActive',
    },
    prepare(selection) {
      const { title, subtitle, media, isActive } = selection;
      return {
        title: title,
        subtitle: `${subtitle || 'Location not set'} ${isActive ? '✓' : '✗ Inactive'}`,
        media: media,
      };
    },
  },
});
