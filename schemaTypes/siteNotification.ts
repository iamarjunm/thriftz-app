import { defineType } from "sanity";

export default defineType({
  name: "siteNotification",
  title: "Site Notification",
  type: "document",
  fields: [
    {
      name: "title",
      title: "Notification Title",
      type: "string",
      description: "Optional title for the notification"
    },
    {
      name: "message",
      title: "Notification Message",
      type: "text",
      validation: Rule => Rule.required(),
      description: "Main notification content"
    },
    {
      name: "type",
      title: "Notification Type",
      type: "string",
      options: {
        list: [
          { title: "Info", value: "info" },
          { title: "Offer", value: "offer" },
          { title: "Alert", value: "alert" },
          { title: "Success", value: "success" },
          { title: "Warning", value: "warning" }
        ],
        layout: "dropdown"
      },
      initialValue: "info"
    },
    {
      name: "priority",
      title: "Priority Level",
      type: "string",
      options: {
        list: [
          { title: "Low", value: "low" },
          { title: "Medium", value: "medium" },
          { title: "High", value: "high" }
        ],
        layout: "dropdown"
      },
      initialValue: "medium"
    },
    {
      name: "isActive",
      title: "Is Active",
      type: "boolean",
      initialValue: true,
      description: "Whether this notification should be displayed"
    },
    {
      name: "isSticky",
      title: "Is Sticky",
      type: "boolean",
      initialValue: false,
      description: "Whether this notification should stay visible until dismissed"
    },
    {
      name: "showOnHomePage",
      title: "Show on Home Page",
      type: "boolean",
      initialValue: true,
      description: "Display this notification on the home page"
    },
    {
      name: "showOnAllPages",
      title: "Show on All Pages",
      type: "boolean",
      initialValue: false,
      description: "Display this notification across all pages"
    },
    {
      name: "ctaText",
      title: "CTA Button Text",
      type: "string",
      description: "Text for the call-to-action button (optional)"
    },
    {
      name: "ctaLink",
      title: "CTA Button Link",
      type: "url",
      description: "URL for the call-to-action button (optional)"
    },
    {
      name: "backgroundColor",
      title: "Background Color",
      type: "string",
      description: "Custom background color (hex code)"
    },
    {
      name: "textColor",
      title: "Text Color",
      type: "string",
      description: "Custom text color (hex code)"
    },
    {
      name: "startDate",
      title: "Start Date",
      type: "datetime",
      description: "When to start showing this notification"
    },
    {
      name: "endDate",
      title: "End Date",
      type: "datetime",
      description: "When to stop showing this notification"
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
      title: "Updated At",
      type: "datetime",
      initialValue: () => new Date().toISOString()
    }
  ],
  preview: {
    select: {
      title: "title",
      message: "message",
      type: "type",
      isActive: "isActive"
    },
    prepare(selection) {
      const { title, message, type, isActive } = selection;
      return {
        title: title || message?.substring(0, 50) + "..." || "Untitled Notification",
        subtitle: `${type} • ${isActive ? "Active" : "Inactive"}`,

      };
    }
  }
});
