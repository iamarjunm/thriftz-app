import { defineType } from "sanity";

export default defineType({
  name: "collegeRequest",
  title: "College Request",
  type: "document",
  fields: [
    {
      name: "studentName",
      title: "Student Name",
      type: "string",
      validation: Rule => Rule.required()
    },
    {
      name: "enrollmentNumber",
      title: "Enrollment Number",
      type: "string",
      validation: Rule => Rule.required()
    },
    {
      name: "collegeName",
      title: "College Name",
      type: "string",
      validation: Rule => Rule.required()
    },
    {
      name: "collegeAddress",
      title: "College Address",
      type: "text",
      validation: Rule => Rule.required()
    },
    {
      name: "collegeEmail",
      title: "College Email Domain",
      type: "string",
      validation: Rule => Rule.required().email()
    },
    {
      name: "studentEmail",
      title: "Student Email",
      type: "string",
      validation: Rule => Rule.required().email()
    },
    {
      name: "status",
      title: "Request Status",
      type: "string",
      options: {
        list: [
          { title: "Pending", value: "pending" },
          { title: "Under Review", value: "under_review" },
          { title: "Approved", value: "approved" },
          { title: "Rejected", value: "rejected" }
        ]
      },
      initialValue: "pending",
      validation: Rule => Rule.required()
    },
    {
      name: "requestDate",
      title: "Request Date",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: Rule => Rule.required()
    },
    {
      name: "reviewNotes",
      title: "Review Notes",
      type: "text",
      description: "Internal notes about the request review process"
    },
    {
      name: "reviewedBy",
      title: "Reviewed By",
      type: "string",
      description: "Name of the admin who reviewed this request"
    },
    {
      name: "reviewDate",
      title: "Review Date",
      type: "datetime",
      description: "Date when the request was reviewed"
    }
  ],
  orderings: [
    {
      title: "Request Date (Newest First)",
      name: "requestDateDesc",
      by: [{ field: "requestDate", direction: "desc" }]
    },
    {
      title: "Request Date (Oldest First)",
      name: "requestDateAsc",
      by: [{ field: "requestDate", direction: "asc" }]
    },
    {
      title: "Status",
      name: "statusAsc",
      by: [{ field: "status", direction: "asc" }]
    }
  ],
  preview: {
    select: {
      title: "collegeName",
      subtitle: "studentName",
      status: "status",
      date: "requestDate"
    },
    prepare(selection) {
      const { title, subtitle, status, date } = selection;
      return {
        title: `${title} - ${subtitle}`,
        subtitle: `Status: ${status} | ${new Date(date).toLocaleDateString()}`
      };
    }
  }
});
