import { defineType } from "sanity";

export default defineType({
  name: "leaveRequest",
  title: "Leave Request",
  type: "document",
  fields: [
    {
      name: "employee",
      title: "Employee",
      type: "reference",
      to: [{ type: "userPosition" }],
      validation: (Rule) => Rule.required(),
      description: "The employee requesting leave"
    },
    {
      name: "leaveType",
      title: "Leave Type",
      type: "string",
      options: {
        list: [
          { title: "Vacation", value: "vacation" },
          { title: "Sick Leave", value: "sick" },
          { title: "Personal", value: "personal" },
          { title: "Maternity Leave", value: "maternity" },
          { title: "Paternity Leave", value: "paternity" },
          { title: "Bereavement", value: "bereavement" },
          { title: "Study Leave", value: "study" },
          { title: "Other", value: "other" }
        ],
        layout: "dropdown"
      },
      validation: (Rule) => Rule.required(),
      description: "Type of leave being requested"
    },
    {
      name: "startDate",
      title: "Start Date",
      type: "date",
      validation: (Rule) => Rule.required(),
      description: "When the leave period starts"
    },
    {
      name: "endDate",
      title: "End Date",
      type: "date",
      validation: (Rule) => Rule.required(),
      description: "When the leave period ends"
    },
    {
      name: "daysRequested",
      title: "Days Requested",
      type: "number",
      validation: (Rule) => Rule.required().min(0.5).max(365),
      description: "Total number of days requested (can include half days)"
    },
    {
      name: "reason",
      title: "Reason for Leave",
      type: "text",
      validation: (Rule) => Rule.required().max(500),
      description: "Reason for requesting leave"
    },
    {
      name: "status",
      title: "Request Status",
      type: "string",
      options: {
        list: [
          { title: "Pending", value: "pending" },
          { title: "Approved", value: "approved" },
          { title: "Rejected", value: "rejected" },
          { title: "Cancelled", value: "cancelled" },
          { title: "In Progress", value: "in-progress" },
          { title: "Completed", value: "completed" }
        ],
        layout: "dropdown"
      },
      initialValue: "pending",
      validation: (Rule) => Rule.required(),
      description: "Current status of the leave request"
    },
    {
      name: "submittedDate",
      title: "Submitted Date",
      type: "datetime",
      validation: (Rule) => Rule.required(),
      description: "When the request was submitted"
    },
    {
      name: "approvedBy",
      title: "Approved By",
      type: "reference",
      to: [{ type: "userPosition" }],
      description: "The person who approved/rejected the request"
    },
    {
      name: "approvedDate",
      title: "Approved Date",
      type: "datetime",
      description: "When the request was approved or rejected"
    },
    {
      name: "comments",
      title: "Comments",
      type: "text",
      description: "Additional comments from approver or employee"
    },
    {
      name: "emergencyContact",
      title: "Emergency Contact",
      type: "object",
      fields: [
        {
          name: "name",
          title: "Contact Name",
          type: "string"
        },
        {
          name: "phone",
          title: "Contact Phone",
          type: "string"
        },
        {
          name: "relationship",
          title: "Relationship",
          type: "string"
        }
      ],
      description: "Emergency contact information during leave"
    },
    {
      name: "workCoverage",
      title: "Work Coverage",
      type: "object",
      fields: [
        {
          name: "coveredBy",
          title: "Covered By",
          type: "reference",
          to: [{ type: "userPosition" }],
          description: "Person covering the work during leave"
        },
        {
          name: "handoverNotes",
          title: "Handover Notes",
          type: "text",
          description: "Notes about work handover"
        }
      ],
      description: "Information about work coverage during leave"
    },
    {
      name: "attachments",
      title: "Attachments",
      type: "array",
      of: [
        {
          type: "file",
          title: "Document",
          options: {
            accept: ".pdf,.doc,.docx,.jpg,.jpeg,.png"
          }
        }
      ],
      description: "Any supporting documents (medical certificates, etc.)"
    },
    {
      name: "isHalfDay",
      title: "Half Day Leave",
      type: "boolean",
      initialValue: false,
      description: "Whether this is a half-day leave request"
    },
    {
      name: "halfDayType",
      title: "Half Day Type",
      type: "string",
      options: {
        list: [
          { title: "First Half", value: "first-half" },
          { title: "Second Half", value: "second-half" }
        ],
        layout: "radio"
      },
      hidden: ({ document }) => !document?.isHalfDay,
      description: "Which half of the day for half-day leave"
    },
    {
      name: "recurringLeave",
      title: "Recurring Leave",
      type: "object",
      fields: [
        {
          name: "isRecurring",
          title: "Is Recurring",
          type: "boolean",
          initialValue: false
        },
        {
          name: "frequency",
          title: "Frequency",
          type: "string",
          options: {
            list: [
              { title: "Weekly", value: "weekly" },
              { title: "Monthly", value: "monthly" },
              { title: "Quarterly", value: "quarterly" },
              { title: "Annually", value: "annually" }
            ],
            layout: "dropdown"
          },
          hidden: ({ parent }) => !parent?.isRecurring
        },
        {
          name: "endRecurringDate",
          title: "End Recurring Date",
          type: "date",
          hidden: ({ parent }) => !parent?.isRecurring
        }
      ],
      description: "Information for recurring leave requests"
    }
  ],
  preview: {
    select: {
      title: "employee.user.fullName",
      subtitle: "leaveType",
      startDate: "startDate",
      endDate: "endDate",
      status: "status",
      days: "daysRequested"
    },
    prepare(selection) {
      const { title, subtitle, startDate, endDate, status, days } = selection;
      const dateRange = startDate && endDate 
        ? `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`
        : "No dates";
      
      return {
        title: title || "Unknown Employee",
        subtitle: `${subtitle} (${days} days) - ${status} - ${dateRange}`
      };
    }
  },
  orderings: [
    {
      title: "Submitted Date (Newest First)",
      name: "submittedDateDesc",
      by: [{ field: "submittedDate", direction: "desc" }]
    },
    {
      title: "Start Date (Earliest First)",
      name: "startDateAsc",
      by: [{ field: "startDate", direction: "asc" }]
    },
    {
      title: "Status",
      name: "status",
      by: [{ field: "status", direction: "asc" }]
    }
  ]
});
