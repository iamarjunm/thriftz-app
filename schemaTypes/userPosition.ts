import { defineType } from "sanity";

export default defineType({
  name: "userPosition",
  title: "User Position & Organization",
  type: "document",
  fields: [
    {
      name: "user",
      title: "User",
      type: "reference",
      to: [{ type: "userProfile" }],
      validation: (Rule) => Rule.required(),
      description: "Reference to the user profile"
    },
    {
      name: "position",
      title: "Position/Role in Organization",
      type: "string",
      options: {
        list: [
          // Leadership Tier
          { title: "Co-Founder", value: "co-founder" },
          { title: "Founder", value: "founder" },
          
          // Head of Departments
          { title: "Head of Product & Technology", value: "head_of_product" },
          { title: "Head of Business Operations", value: "head_of_business_operations" },
          { title: "Head of Marketing", value: "head_of_marketing" },
          { title: "Head of Community", value: "head_of_community" },
          { title: "Head of Outreach & Expansion", value: "head_of_outreach" },
          { title: "HR Admin", value: "hr_admin" },
          { title: "Chief Financial Officer (CFO)", value: "cfo" },
          
          // Specialist/Manager Tier
          { title: "Web Developer", value: "web_developer" },
          { title: "Graphic Designer", value: "graphic_designer" },
          { title: "Business Development Manager", value: "business_development_manager" },
          { title: "Legal & Administrative Coordinator", value: "legal_coordinator" },
          { title: "Social Media Specialist", value: "social_media_specialist" },
          { title: "Community Manager", value: "community_manager" },
          { title: "Operations Manager", value: "operations_manager" },
          { title: "HR Coordinator", value: "hr_coordinator" },
          
          // Intern Tier
          { title: "Web Developer Intern", value: "web_developer_intern" },
          { title: "App Developer Intern", value: "app_developer_intern" },
          { title: "Graphic Designer Intern", value: "graphic_designer_intern" },
          { title: "Marketing Intern", value: "marketing_intern" },
          { title: "Outreach Intern", value: "outreach_intern" },
          { title: "Business Development Intern", value: "business_development_intern" },
          { title: "Community Intern", value: "community_intern" },
          
          { title: "Store Owner", value: "store-owner" }
        ],
        layout: "dropdown"
      },
      description: "Select the position/role in the organization"
    },
    {
      name: "department",
      title: "Department",
      type: "string",
      options: {
        list: [
          { title: "Leadership", value: "leadership" },
          { title: "Product & Technology", value: "product_tech" },
          { title: "Business Operations", value: "business_ops" },
          { title: "Marketing", value: "marketing" },
          { title: "Community", value: "community" },
          { title: "Outreach & Expansion", value: "outreach_expansion" },
          { title: "Human Resources", value: "hr" },
          { title: "Legal", value: "legal" },
          { title: "Other", value: "other" }
        ],
        layout: "dropdown"
      },
      description: "Department the user belongs to"
    },
    {
      name: "isAdmin",
      title: "Admin User",
      type: "boolean",
      initialValue: false,
      description: "Whether this user has administrative privileges (auto-set for co-founders)",
      readOnly: false
    },
    {
      name: "startDate",
      title: "Start Date",
      type: "date",
      description: "When the user started in this position"
    },
    {
      name: "endDate",
      title: "End Date",
      type: "date",
      description: "When the user left this position (leave empty if still active)"
    },
    {
      name: "isActive",
      title: "Active Position",
      type: "boolean",
      initialValue: true,
      description: "Whether this position is currently active"
    },
    {
      name: 'isEmployeeOfWeek',
      title: 'Employee of the Week',
      type: 'boolean',
      initialValue: false,
      description: 'Mark this employee as Employee of the Week (multiple employees can be featured)',
    },
    {
      name: "reportingTo",
      title: "Reports To",
      type: "reference",
      to: [{ type: "userPosition" }],
      description: "Who this user reports to in the organization"
    },
    {
      name: "performanceMetrics",
      title: "Performance Metrics",
      type: "object",
      fields: [
        {
          name: "tasksCompleted",
          title: "Tasks Completed",
          type: "number",
          initialValue: 0,
          description: "Total number of tasks completed"
        },
        {
          name: "tasksInProgress",
          title: "Tasks In Progress",
          type: "number",
          initialValue: 0,
          description: "Current number of tasks in progress"
        },
        {
          name: "averageTaskCompletionTime",
          title: "Average Task Completion Time (hours)",
          type: "number",
          initialValue: 0,
          description: "Average time to complete tasks"
        },
        {
          name: "lastPerformanceReview",
          title: "Last Performance Review Date",
          type: "datetime",
          description: "Date of the last performance review"
        },
        {
          name: "performanceRating",
          title: "Performance Rating",
          type: "number",
          initialValue: 0,
          description: "Performance rating (1-5 scale)",
          validation: Rule => Rule.min(1).max(5)
        }
      ]
    },
    {
      name: "workSchedule",
      title: "Work Schedule",
      type: "object",
      fields: [
        {
          name: "workDays",
          title: "Work Days",
          type: "array",
          of: [{ type: "string" }],
          options: {
            list: [
              { title: "Monday", value: "monday" },
              { title: "Tuesday", value: "tuesday" },
              { title: "Wednesday", value: "wednesday" },
              { title: "Thursday", value: "thursday" },
              { title: "Friday", value: "friday" },
              { title: "Saturday", value: "saturday" },
              { title: "Sunday", value: "sunday" }
            ],
            layout: "checkbox"
          }
        },
        {
          name: "workHours",
          title: "Work Hours",
          type: "string",
          description: "e.g., '9 AM - 6 PM' or 'Flexible'"
        },
        {
          name: "timezone",
          title: "Timezone",
          type: "string",
          initialValue: "Asia/Kolkata"
        },
        {
          name: "isRemote",
          title: "Remote Work",
          type: "boolean",
          initialValue: false,
          description: "Whether this position allows remote work"
        }
      ]
    },
    {
      name: "skills",
      title: "Skills & Competencies",
      type: "array",
      of: [{ type: "string" }],
      description: "List of skills and competencies for this position"
    },
    {
      name: "goals",
      title: "Goals & Objectives",
      type: "text",
      rows: 3,
      description: "Current goals and objectives for this position"
    },
    {
      name: "notes",
      title: "Additional Notes",
      type: "text",
      rows: 3,
      description: "Any additional notes about this position"
    },
    {
      name: "miniStore",
      title: "Mini Store",
      type: "reference",
      to: [{ type: "miniStore" }],
      description: "Select the mini store this user owns (only for Store Owners)",
      hidden: ({ document }) => document?.position !== "store-owner"
    }
  ],
  preview: {
    select: {
      title: 'user.fullName',
      subtitle: 'position',
      media: 'user.profileImage',
      department: 'department',
      isActive: 'isActive'
    },
    prepare(selection) {
      const { title, subtitle, media, department, isActive } = selection;
      const status = isActive ? 'Active' : 'Inactive';
      return {
        title: title || 'Unnamed User',
        subtitle: `${subtitle || 'No Position'} • ${department || 'No Department'} • ${status}`,
        media: media
      };
    }
  }
});
