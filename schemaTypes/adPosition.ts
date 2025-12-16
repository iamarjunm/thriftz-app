export default {
  name: 'adPosition',
  title: 'Ad Position',
  type: 'document',
  fields: [
    {
      name: 'name',
      title: 'Position Name',
      type: 'string',
      validation: (Rule: any) => Rule.required(),
    },
  ],
}
