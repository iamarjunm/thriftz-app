import { defineType } from "sanity";

export default defineType({
  name: "performanceReview",
  title: "Performance Review",
  type: "document",
  fields: [
    {
      name: "employee",
      title: "Employee",
      type: "reference",
      to: [{ type: "userPosition" }],
      validation: (Rule) => Rule.required(),
      description: "The employee being reviewed"
    },
    {
      name: "reviewer",
      title: "Reviewer",
      type: "reference",
      to: [{ type: "userPosition" }],
      validation: (Rule) => Rule.required(),
      description: "The person conducting the review"
    },
    {
      name: "reviewPeriod",
      title: "Review Period",
      type: "string",
      options: {
        list: [
          { title: "Q1 2024", value: "Q1 2024" },
          { title: "Q2 2024", value: "Q2 2024" },
          { title: "Q3 2024", value: "Q3 2024" },
          { title: "Q4 2024", value: "Q4 2024" },
          { title: "Annual 2024", value: "Annual 2024" },
          { title: "Q1 2025", value: "Q1 2025" },
          { title: "Q2 2025", value: "Q2 2025" },
          { title: "Q3 2025", value: "Q3 2025" },
          { title: "Q4 2025", value: "Q4 2025" },
          { title: "Annual 2025", value: "Annual 2025" }
        ],
        layout: "dropdown"
      },
      validation: (Rule) => Rule.required(),
      description: "The period this review covers"
    },
    {
      name: "reviewDate",
      title: "Review Date",
      type: "datetime",
      validation: (Rule) => Rule.required(),
      description: "When the review was conducted"
    },
    {
      name: "overallRating",
      title: "Overall Rating",
      type: "number",
      validation: (Rule) => Rule.required().min(1).max(5),
      description: "Overall performance rating (1-5 stars)"
    },
    {
      name: "goals",
      title: "Goals & Objectives",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            {
              name: "goal",
              title: "Goal Description",
              type: "string",
              validation: (Rule) => Rule.required()
            },
            {
              name: "status",
              title: "Status",
              type: "string",
              options: {
                list: [
                  { title: "Pending", value: "pending" },
                  { title: "In Progress", value: "in-progress" },
                  { title: "Completed", value: "completed" },
                  { title: "Not Started", value: "not-started" }
                ],
                layout: "dropdown"
              },
              validation: (Rule) => Rule.required()
            },
            {
              name: "rating",
              title: "Goal Rating",
              type: "number",
              validation: (Rule) => Rule.min(1).max(5),
              description: "Rating for this specific goal (1-5 stars)"
            },
            {
              name: "notes",
              title: "Notes",
              type: "text",
              description: "Additional notes about this goal"
            }
          ]
        }
      ],
      description: "Goals and objectives for this review period"
    },
    {
      name: "strengths",
      title: "Strengths",
      type: "array",
      of: [{ type: "string" }],
      description: "Employee's key strengths"
    },
    {
      name: "areasForImprovement",
      title: "Areas for Improvement",
      type: "array",
      of: [{ type: "string" }],
      description: "Areas where the employee can improve"
    },
    {
      name: "feedback",
      title: "Overall Feedback",
      type: "text",
      description: "Overall feedback and recommendations"
    },
    {
      name: "status",
      title: "Review Status",
      type: "string",
      options: {
        list: [
          { title: "Draft", value: "draft" },
          { title: "In Review", value: "in-review" },
          { title: "Completed", value: "completed" },
          { title: "Archived", value: "archived" }
        ],
        layout: "dropdown"
      },
      initialValue: "draft",
      validation: (Rule) => Rule.required(),
      description: "Current status of the review"
    },
    {
      name: "nextReviewDate",
      title: "Next Review Date",
      type: "date",
      description: "Scheduled date for the next review"
    },
    {
      name: "developmentPlan",
      title: "Development Plan",
      type: "text",
      description: "Development plan and recommendations for the next period"
    },
    {
      name: "additionalNotes",
      title: "Additional Notes",
      type: "text",
      description: "Any additional notes or comments"
    }
  ],
  preview: {
    select: {
      title: "employee.user.fullName",
      subtitle: "reviewPeriod",
      rating: "overallRating",
      status: "status"
    },
    prepare(selection) {
      const { title, subtitle, rating, status } = selection;
      return {
        title: title || "Unknown Employee",
        subtitle: `${subtitle} - ${rating}/5 stars (${status})`
      };
    }
  },
  orderings: [
    {
      title: "Review Date (Newest First)",
      name: "reviewDateDesc",
      by: [{ field: "reviewDate", direction: "desc" }]
    },
    {
      title: "Review Date (Oldest First)",
      name: "reviewDateAsc",
      by: [{ field: "reviewDate", direction: "asc" }]
    },
    {
      title: "Overall Rating (Highest First)",
      name: "ratingDesc",
      by: [{ field: "overallRating", direction: "desc" }]
    }
  ]
});
