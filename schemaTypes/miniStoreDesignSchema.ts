import { defineType } from "sanity";

export default defineType({
  name: "miniStoreDesignSchema",
  title: "Mini Store Design Presets",
  type: "document",
  icon: () => '🎨',
  fields: [
    {
      name: "designName",
      title: "Design Preset Name",
      type: "string",
      description: "A memorable name for this design preset.",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "designSlug",
      title: "Design Slug",
      type: "slug",
      options: { source: "designName", maxLength: 96 },
      description: "A unique, URL-friendly identifier for this design preset.",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "colorScheme",
      title: "Color Scheme",
      type: "string",
      description: "Choose the color scheme for this design.",
      options: {
        list: [
          { title: "Default", value: "default" },
          { title: "Design 1", value: "1" },
          { title: "Design 2", value: "2" },
          { title: "Design 3", value: "3" },
          { title: "Design 4", value: "4" },
          { title: "Design 5", value: "5" },
          { title: "Design 6", value: "6" },
          { title: "Design 7", value: "7" },
          { title: "Design 8", value: "8" },
          { title: "Design 9", value: "9" }
        ],
        layout: "dropdown"
      },
      initialValue: "default",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "layout",
      title: "Layout",
      type: "string",
      description: "Choose the layout style for this design.",
      options: {
        list: [
          { title: "Default", value: "default" },
          { title: "Design 1", value: "1" },
          { title: "Design 2", value: "2" },
          { title: "Design 3", value: "3" },
          { title: "Design 4", value: "4" },
          { title: "Design 5", value: "5" },
          { title: "Design 6", value: "6" },
          { title: "Design 7", value: "7" },
          { title: "Design 8", value: "8" },
          { title: "Design 9", value: "9" }
        ],
        layout: "dropdown"
      },
      initialValue: "default",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "card",
      title: "Card Design",
      type: "string",
      description: "Choose the product card design style.",
      options: {
        list: [
          { title: "Default", value: "default" },
          { title: "Design 1", value: "1" },
          { title: "Design 2", value: "2" },
          { title: "Design 3", value: "3" },
          { title: "Design 4", value: "4" },
          { title: "Design 5", value: "5" },
          { title: "Design 6", value: "6" },
          { title: "Design 7", value: "7" },
          { title: "Design 8", value: "8" },
          { title: "Design 9", value: "9" }
        ],
        layout: "dropdown"
      },
      initialValue: "default",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "cardDetails",
      title: "Card Details",
      type: "string",
      description: "Choose the product details page design.",
      options: {
        list: [
          { title: "Default", value: "default" },
          { title: "Design 1", value: "1" },
          { title: "Design 2", value: "2" },
          { title: "Design 3", value: "3" },
          { title: "Design 4", value: "4" },
          { title: "Design 5", value: "5" },
          { title: "Design 6", value: "6" },
          { title: "Design 7", value: "7" },
          { title: "Design 8", value: "8" },
          { title: "Design 9", value: "9" }
        ],
        layout: "dropdown"
      },
      initialValue: "default",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "typography",
      title: "Typography",
      type: "string",
      description: "Choose the typography style.",
      options: {
        list: [
          { title: "Default", value: "default" },
          { title: "Design 1", value: "1" },
          { title: "Design 2", value: "2" },
          { title: "Design 3", value: "3" },
          { title: "Design 4", value: "4" },
          { title: "Design 5", value: "5" },
          { title: "Design 6", value: "6" },
          { title: "Design 7", value: "7" },
          { title: "Design 8", value: "8" },
          { title: "Design 9", value: "9" }
        ],
        layout: "dropdown"
      },
      initialValue: "default",
      validation: (Rule) => Rule.required(),
    },
  ],
  preview: {
    select: {
      title: 'designName',
      subtitle: 'designSlug.current',
    },
    prepare(selection) {
      const { title, subtitle } = selection;
      return {
        title: title,
        subtitle: `Slug: /${subtitle}`,
      };
    },
  },
});