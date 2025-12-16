import { defineType } from "sanity";

export default defineType({
  name: "roommateFinder",
  title: "Roommate Finder",
  type: "document",
  fields: [
    {
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().max(100),
      description: "Short headline for your roommate search (max 100 characters)"
    },
    {
      name: "description",
      title: "Description",
      type: "text",
      validation: (Rule) => Rule.required().min(30).max(500),
      description: "Describe your requirements and preferences (30-500 characters)"
    },
    {
      name: "roommatePreferences",
      title: "Roommate Preferences",
      type: "object",
      fields: [
        { name: "gender", title: "Preferred Gender", type: "string", options: { list: [ { title: "Any", value: "any" }, { title: "Male", value: "male" }, { title: "Female", value: "female" }, { title: "Other", value: "other" } ] } },
        { name: "ageRange", title: "Preferred Age Range", type: "string" },
        { name: "otherPreferences", title: "Other Preferences", type: "string" }
      ],
      description: "Preferences for your ideal roommate"
    },
    {
      name: "budget",
      title: "Budget (per month)",
      type: "string",
      description: "Your budget for rent and utilities"
    },
    {
      name: "location",
      title: "Preferred Location",
      type: "geopoint",
      description: "Location where you are looking for a roommate"
    },
    {
      name: "contactInfo",
      title: "Contact Information",
      type: "string",
      description: "How can interested people contact you? (email, phone, etc.)"
    },
    {
      name: "images",
      title: "Images (Optional)",
      type: "array",
      of: [{ type: "image" }],
      options: { hotspot: true, layout: "grid" },
      validation: (Rule) => Rule.max(5),
      description: "Upload images of the room or apartment if available"
    },
    {
      name: "postedBy",
      title: "Posted By",
      type: "reference",
      to: [{ type: "userProfile" }],
      validation: (Rule) => Rule.required()
    },
    {
      name: "isActive",
      title: "Is Active?",
      type: "boolean",
      initialValue: true,
      description: "Uncheck if you have found a roommate or no longer need this post"
    },
    {
      name: "createdAt",
      title: "Created At",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      readOnly: true
    },
    {
      name: "updatedAt",
      title: "Last Updated",
      type: "datetime",
      description: "Automatically updated when changes are made",
      readOnly: true
    },
    {
      name: "accommodationType",
      title: "Accommodation Type",
      type: "string",
      options: {
        list: [
          { title: "Flat/Apartment", value: "flat-apartment" },
          { title: "PG", value: "pg" },
          { title: "College Hostel", value: "college-hostel" }
        ],
        layout: "radio"
      },
      validation: (Rule) => Rule.required(),
      description: "Type of accommodation you are looking for"
    }
  ],
  orderings: [
    {
      title: 'Newest First',
      name: 'createdAtDesc',
      by: [
        { field: 'createdAt', direction: 'desc' }
      ]
    }
  ]
}); 