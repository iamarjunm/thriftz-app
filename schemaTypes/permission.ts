import { defineField, defineType } from 'sanity';

export default defineType({
  name: 'permission',
  title: 'Permission',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: Rule => Rule.required()
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3
    }),
    defineField({
      name: 'action',
      title: 'Action',
      type: 'string',
      description: 'The action this permission allows (e.g., create, read, update, delete, manage)',
      validation: Rule => Rule.required()
    }),
    defineField({
      name: 'resource',
      title: 'Resource',
      type: 'string',
      description: 'The resource this permission applies to (e.g., user, product, order)',
      validation: Rule => Rule.required()
    }),
    defineField({
      name: 'conditions',
      title: 'Conditions',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Optional conditions for this permission'
    }),
    defineField({
      name: 'isSystem',
      title: 'Is System Permission',
      type: 'boolean',
      description: 'Indicates if this is a system permission that cannot be modified',
      initialValue: false
    })
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'description',
      action: 'action',
      resource: 'resource'
    },
    prepare(selection) {
      const { title, action, resource } = selection;
      return {
        title: title,
        subtitle: `${action} ${resource}`
      };
    }
  }
});
