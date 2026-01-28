import { defineType } from "sanity";

export default defineType({
  name: "miniStoreProduct",
  title: "Mini Store Product",
  type: "document",
  fields: [
    { name: "store", title: "Store", type: "reference", to: [{ type: "miniStore" }], validation: Rule => Rule.required() },
    { name: "title", title: "Product Title", type: "string", validation: Rule => Rule.required() },
    { name: "description", title: "Description", type: "text" },
    { name: "price", title: "Price", type: "number", validation: Rule => Rule.required().min(0) },
    {
      name: 'discountedPrice',
      title: 'Discounted Price',
      type: 'number',
      description: 'Optional discounted price (leave empty if no discount)',
      validation: Rule => Rule.min(0)
    },
    { 
      name: "images", 
      title: "Images", 
      type: "array", 
      of: [{ 
        type: "image",
        options: { hotspot: true }
      }], 
      options: { 
        layout: 'grid'
      }

    },
    {
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Clothing & Fashion", value: "clothing-fashion" },
          { title: "Electronics", value: "electronics" },
          { title: "Books", value: "books" },
          { title: "Accessories", value: "accessories" },
          { title: "Home & Garden", value: "home-garden" },
          { title: "Sports & Outdoors", value: "sports-outdoors" },
          { title: "Beauty & Health", value: "beauty-health" },
          { title: "Flowers", value: "flowers" },
          { title: "Other", value: "other" }
        ],
        layout: "dropdown"
      },
      description: "Select the product category"
    },
    { name: "stock", title: "Stock", type: "number", validation: Rule => Rule.min(0) },
    { name: "isActive", title: "Is Active?", type: "boolean", initialValue: true },
    {
      name: "boosted",
      title: "Boosted",
      type: "boolean",
      initialValue: false,
      description: "Is this product boosted?"
    },
    {
      name: "boostLocation",
      title: "Boost Location",
      type: "string",
      options: {
        list: [
          { title: "Homepage", value: "homepage" },
          { title: "Mini Store", value: "miniStore" }
        ],
        layout: "dropdown"
      },
      description: "Where should the boost appear?",
      hidden: ({ document }) => !document?.boosted
    },
    {
      name: "boostTime",
      title: "Boost Time (Hours)",
      type: "number",
      description: "Duration of boost in hours",
      validation: Rule => Rule.min(1),
      hidden: ({ document }) => !document?.boosted
    },
    {
      name: "boostedAt",
      title: "Boosted At",
      type: "datetime",
      description: "When was this product boosted?",
      hidden: ({ document }) => !document?.boosted
    },
    {
      name: "hasSizes",
      title: "Has Sizes?",
      type: "boolean",
      initialValue: false,
      description: "Enable if this product has size options (e.g., clothing)"
    },
    {
      name: "sizes",
      title: "Sizes & Stock",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "size", title: "Size", type: "string" },
            { name: "stock", title: "Stock", type: "number", validation: Rule => Rule.min(0) }
          ],
          preview: {
            select: {
              size: 'size',
              stock: 'stock'
            },
            prepare({ size, stock }) {
              return {
                title: `Size: ${size}`,
                subtitle: `Stock: ${stock}`
              }
            }
          }
        }
      ],
      hidden: ({ document }) => !document?.hasSizes,
      description: "Specify size and stock for each size (only if product has sizes)"
    }
  ]
}); 
