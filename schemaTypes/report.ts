// Copied from studio-mujthriftz
import { defineType } from "sanity";

export default defineType({
  name: "report",
  title: "Report",
  type: "document",
  fields: [
    {
      name: "targetType",
      title: "Target Type",
      type: "string",
      options: {
        list: [
          { title: "Listing", value: "listing" },
          { title: "User", value: "user" },
        ],
        layout: "radio",
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: "targetListing",
      title: "Target Listing",
      type: "reference",
      to: [{ type: "productListing" }],
    },
    //     hidden: ({ document }) => document?.targetType !== "listing",
    // },
    {
      name: "targetUser",
      title: "Target User",
      type: "reference",
      to: [{ type: "userProfile" }],
    },
    //     hidden: ({ document }) => document?.targetType !== "user",
    // },
    {
      name: "reporter",
      title: "Reporter",
      type: "reference",
      to: [{ type: "userProfile" }],
      description: "User who submitted the report",
    },
    {
      name: "reason",
      title: "Reason",
      type: "string",
      options: {
        list: [
          { title: "I just don't like it", value: "dislike" },
          { title: "It's spam", value: "spam" },
          { title: "Nudity or sexual activity", value: "sexual" },
          { title: "Hate speech or symbols", value: "hate_speech" },
          { title: "Violence or dangerous organizations", value: "violence" },
          { title: "Bullying or harassment", value: "bullying" },
          { title: "False information", value: "false_info" },
          { title: "Scam or fraud", value: "scam" },
          { title: "Intellectual property violation", value: "ip_violation" },
          { title: "Sale of illegal or regulated goods", value: "illegal_goods" },
          { title: "Suicide or self-injury", value: "self_injury" },
          { title: "Eating disorders", value: "eating_disorders" },
          { title: "Something else", value: "other" },
        ],
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      description: "Additional details provided by the reporter",
    },
    {
      name: "status",
      title: "Status",
      type: "string",
      options: {
        list: [
          { title: "Pending", value: "pending" },
          { title: "Reviewed", value: "reviewed" },
          { title: "Resolved", value: "resolved" },
          { title: "Dismissed", value: "dismissed" },
        ],
        layout: "radio",
      },
      initialValue: "pending",
    },
  ],
  preview: {
    select: {
      type: "targetType",
      reason: "reason",
      status: "status",
    },
    prepare({ type, reason, status }) {
      return {
        title: `Report: ${type} - ${reason}`,
        subtitle: `Status: ${status}`,
      };
    },
  },
});
