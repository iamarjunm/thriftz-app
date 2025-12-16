import { defineType, defineField, defineArrayMember } from 'sanity';
import { Image } from 'sanity';

type StringRule = {
  required: () => any;
  min: (min: number) => any;
  max: (max: number) => any;
};

// Define TypeScript interfaces
interface Button {
  text: string;
  link: string;
}

interface Slide {
  _key: string;
  title: string;
  subtitle: string;
  image: Image;
  primaryButton: Button;
  secondaryButton?: Button;
  isActive: boolean;
}

interface HeroCarouselDocument {
  _type: 'heroCarousel';
  slides: Slide[];
}

// Define the button field configuration
const buttonField = defineField({
  name: 'button',
  title: 'Button',
  type: 'object',
  fields: [
    defineField({
      name: 'text',
      title: 'Button Text',
      type: 'string',
      validation: (rule: StringRule) => rule.required(),
    }),
    defineField({
      name: 'link',
      title: 'Button Link',
      type: 'string',
      validation: (rule: StringRule) => rule.required(),
    }),
  ],
});

// Define the slide field configuration
const slideField = defineField({
  name: 'slide',
  title: 'Slide',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule: StringRule) => rule.required(),
    }),
    defineField({
      name: 'subtitle',
      title: 'Subtitle',
      type: 'text',
      rows: 2,
      validation: (rule: StringRule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Background Image (Optional)',
      type: 'image',
      options: {
        hotspot: true,
      },
      description: 'Optional background image for this slide',
    }),
    defineField({
      ...buttonField,
      name: 'primaryButton',
      title: 'Primary Button',
    }),
    defineField({
      ...buttonField,
      name: 'secondaryButton',
      title: 'Secondary Button (Optional)',
    }),
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      description: 'Set to false to hide this slide',
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'subtitle',
      media: 'image',
    },
  },
});

export default defineType({
  name: 'heroCarousel',
  title: 'Hero Carousel',
  type: 'document',
  fields: [
    defineField({
      name: 'slides',
      title: 'Slides',
      type: 'array',
      of: [defineArrayMember(slideField)],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      slides: 'slides',
    },
    prepare({ slides = [] }: { slides: Slide[] }) {
      return {
        title: 'Hero Carousel',
        subtitle: `${slides.length} slide${slides.length !== 1 ? 's' : ''}`,
      };
    },
  },
});
