export default {
  name: 'adContent',
  title: 'Ad Content',
  type: 'document',
  fields: [
    {
      name: 'heading',
      title: 'Heading',
      type: 'string',
    },
    {
      name: 'paragraph',
      title: 'Paragraph',
      type: 'text',
    },
    {
      name: 'buttonText',
      title: 'Button Text',
      type: 'string',
    },
    {
      name: 'buttonLink',
      title: 'Button Link',
      type: 'url',
    },
    {
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {
        hotspot: true,
      },
    },
    {
      name: 'adPosition',
      title: 'Ad Position',
      type: 'reference',
      to: [{ type: 'adPosition' }],
      description: 'Select a position for this ad. Each position can be used for one ad only.',
    },
  ],
}
