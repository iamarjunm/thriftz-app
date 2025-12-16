import { defineType } from "sanity";

export default defineType({
  name: "task",
  title: "Task",
  type: "document",
  fields: [
    {
      name: "title",
      title: "Task Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "description",
      title: "Task Description",
      type: "text",
      rows: 3,
    },
    {
      name: "assignedTo",
      title: "Assigned To",
      type: "reference",
      to: [{ type: "userPosition" }],
      validation: (Rule) => Rule.required(),
      description: "Who this task is assigned to"
    },
    {
      name: "assignedBy",
      title: "Assigned By",
      type: "reference",
      to: [{ type: "userPosition" }],
      description: "Who assigned this task"
    },
    {
      name: "status",
      title: "Status",
      type: "string",
      options: {
        list: [
          { title: "To Do", value: "todo" },
          { title: "In Progress", value: "in_progress" },
          { title: "Under Review", value: "under_review" },
          { title: "Completed", value: "completed" },
          { title: "On Hold", value: "on_hold" },
          { title: "Cancelled", value: "cancelled" }
        ],
        layout: "dropdown"
      },
      initialValue: "todo"
    },
    {
      name: "priority",
      title: "Priority",
      type: "string",
      options: {
        list: [
          { title: "Low", value: "low" },
          { title: "Medium", value: "medium" },
          { title: "High", value: "high" },
          { title: "Urgent", value: "urgent" }
        ],
        layout: "dropdown"
      },
      initialValue: "medium"
    },
    {
      name: "dueDate",
      title: "Due Date",
      type: "datetime",
      description: "When this task is due"
    },
    {
      name: "startDate",
      title: "Start Date",
      type: "datetime",
      description: "When work on this task started"
    },
    {
      name: "completedDate",
      title: "Completed Date",
      type: "datetime",
      description: "When this task was completed"
    },
    {
      name: "estimatedHours",
      title: "Estimated Hours",
      type: "number",
      description: "Estimated time to complete in hours"
    },
    {
      name: "actualHours",
      title: "Actual Hours",
      type: "number",
      description: "Actual time spent in hours"
    },
    {
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Development", value: "development" },
          { title: "Design", value: "design" },
          { title: "Marketing", value: "marketing" },
          { title: "Business Development", value: "business_development" },
          { title: "Community", value: "community" },
          { title: "HR", value: "hr" },
          { title: "Finance", value: "finance" },
          { title: "Legal", value: "legal" },
          { title: "Other", value: "other" }
        ],
        layout: "dropdown"
      }
    },
    {
      name: "tags",
      title: "Tags",
      type: "array",
      of: [{ type: "string" }],
      description: "Tags to categorize this task"
    },
    {
      name: "attachments",
      title: "Attachments",
      type: "array",
      of: [
        {
          type: "file",
          fields: [
            {
              name: "description",
              title: "Description",
              type: "string"
            }
          ]
        }
      ]
    },
    {
      name: "comments",
      title: "Comments",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            {
              name: "user",
              title: "User",
              type: "reference",
              to: [{ type: "userPosition" }]
            },
            {
              name: "comment",
              title: "Comment",
              type: "text"
            },
            {
              name: "timestamp",
              title: "Timestamp",
              type: "datetime",
              initialValue: () => new Date().toISOString()
            }
          ]
        }
      ]
    },
    {
      name: "dependencies",
      title: "Dependencies",
      type: "array",
      of: [{ type: "reference", to: [{ type: "task" }] }],
      description: "Tasks that must be completed before this one"
    },
    {
      name: "progress",
      title: "Progress",
      type: "number",
      initialValue: 0,
      validation: Rule => Rule.min(0).max(100),
      description: "Progress percentage (0-100)"
    },
    {
      name: "notes",
      title: "Notes",
      type: "text",
      rows: 3,
      description: "Additional notes about this task"
    }
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'status',
      media: 'assignedTo.user.profileImage',
      assignedTo: 'assignedTo.user.fullName',
      priority: 'priority',
      dueDate: 'dueDate'
    },
    prepare(selection) {
      const { title, subtitle, media, assignedTo, priority, dueDate } = selection;
      const priorityEmoji = {
        low: '🟢',
        medium: '🟡', 
        high: '🟠',
        urgent: '🔴'
      };
      const dueText = dueDate ? `Due: ${new Date(dueDate).toLocaleDateString()}` : 'No due date';
      return {
        title: title || 'Untitled Task',
        subtitle: `${assignedTo || 'Unassigned'} • ${(priority && priorityEmoji[priority as keyof typeof priorityEmoji]) || ''} ${priority || 'No Priority'} • ${dueText}`,
        media: media
      };
    }
  }
});
