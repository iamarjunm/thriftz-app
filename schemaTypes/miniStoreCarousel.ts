export default {
  name: 'miniStoreCarousel',
  title: 'Mini Store Carousel',
  type: 'document',
  fields: [
    {
      name: 'bgImage',
      title: 'Background Image',
      type: 'image',
      options: {
        hotspot: true,
      },
    },
    {
      name: 'icon',
      title: 'Icon (Library Name or Import String)',
      type: 'string',
      description: 'Enter the icon name or import string (e.g., "FaStar" or "material-icons:star")',
    },
    {
      name: 'h1',
      title: 'Heading 1',
      type: 'string',
    },
    {
      name: 'h2',
      title: 'Heading 2',
      type: 'string',
    },
    {
      name: 'h3',
      title: 'Heading 3',
      type: 'string',
    },
    {
      name: 'button1Text',
      title: 'Button 1 Text',
      type: 'string',
    },
    {
      name: 'button1Link',
      title: 'Button 1 Link',
      type: 'url',
    },
    {
      name: 'button2Text',
      title: 'Button 2 Text',
      type: 'string',
    },
    {
      name: 'button2Link',
      title: 'Button 2 Link',
      type: 'url',
    },
  ],
}
