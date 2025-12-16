import { defineType } from "sanity";

export default defineType({
  name: "recruitmentApplication",
  title: "Recruitment Application",
  type: "document",
  fields: [
    {
      name: "applicationType",
      title: "Application Type",
      type: "string",
      options: {
        list: [
          { title: "Intern", value: "intern" },
          { title: "Team Lead/Associate", value: "team_lead" }
        ]
      },
      validation: Rule => Rule.required()
    },
    {
      name: "position",
      title: "Position Applied For",
      type: "string",
      options: {
        list: [
          // 🏛 Tier 1: Co-founders, CFO
          { title: "Co-Founder", value: "co-founder" },
          { title: "Founder", value: "founder" },
          { title: "Chief Financial Officer (CFO)", value: "cfo" },
          
          // 🎯 Tier 2: Heads
          { title: "Head of Product & Technology", value: "head_of_product" },
          { title: "Head of Business Operations", value: "head_of_business_operations" },
          { title: "Head of Marketing", value: "head_of_marketing" },
          { title: "Head of Outreach & Expansion", value: "head_of_outreach" },
          { title: "Head of Community", value: "head_of_community" },
          { title: "HR Admin", value: "hr_admin" },
          
          // ⚙️ Tier 3: Associates/Specialists/Managers
          { title: "Web Developer", value: "web_developer" },
          { title: "Graphic Designer", value: "graphic_designer" },
          { title: "Business Development Manager", value: "business_development_manager" },
          { title: "Legal & Administrative Coordinator", value: "legal_coordinator" },
          { title: "Social Media Specialist", value: "social_media_specialist" },
          { title: "Community Manager", value: "community_manager" },
          { title: "Operations Manager", value: "operations_manager" },
          { title: "HR Coordinator", value: "hr_coordinator" },
          
          // 🎓 Tier 4: Interns
          { title: "Web Developer Intern", value: "web_developer_intern" },
          { title: "App Developer Intern", value: "app_developer_intern" },
          { title: "Graphic Designer Intern", value: "graphic_designer_intern" },
          { title: "Marketing Intern", value: "marketing_intern" },
          { title: "Outreach Intern", value: "outreach_intern" },
          { title: "Business Development Intern", value: "business_development_intern" },
          { title: "Community Intern", value: "community_intern" }
        ]
      },
      validation: Rule => Rule.required()
    },
    {
      name: "personalInfo",
      title: "Personal Information",
      type: "object",
      fields: [
        {
          name: "fullName",
          title: "Full Name",
          type: "string",
          validation: Rule => Rule.required()
        },
        {
          name: "email",
          title: "Email Address",
          type: "string",
          validation: Rule => Rule.required().email()
        },
        {
          name: "phone",
          title: "Phone Number",
          type: "string",
          validation: Rule => Rule.required()
        },
        {
          name: "college",
          title: "College/University",
          type: "string",
          validation: Rule => Rule.required()
        },
        {
          name: "branch",
          title: "Branch/Department",
          type: "string",
          validation: Rule => Rule.required()
        },
        {
          name: "yearOfStudy",
          title: "Year of Study",
          type: "string",
          options: {
            list: [
              { title: "1st Year", value: "1" },
              { title: "2nd Year", value: "2" },
              { title: "3rd Year", value: "3" },
              { title: "4th Year", value: "4" },
              { title: "Graduate", value: "graduate" }
            ]
          },
          validation: Rule => Rule.required()
        },
        {
          name: "linkedin",
          title: "LinkedIn Profile",
          type: "url"
        },
        {
          name: "github",
          title: "GitHub Profile",
          type: "url"
        },
        {
          name: "portfolio",
          title: "Portfolio/Website",
          type: "url"
        }
      ]
    },
    {
      name: "resumeLink",
      title: "Resume Link",
      type: "url",
      description: "Link to your resume (Google Drive, Dropbox, etc.)",
      validation: Rule => Rule.required()
    },
    {
      name: "experience",
      title: "Relevant Experience",
      type: "text",
      rows: 4,
      description: "Describe your relevant experience, projects, or achievements"
    },
    {
      name: "motivation",
      title: "Why do you want to join Thriftz?",
      type: "text",
      rows: 4,
      validation: Rule => Rule.required()
    },
    // Intern-specific questions
    {
      name: "thriftzExplanation",
      title: "Explain what Thriftz is in your own words",
      type: "text",
      rows: 4,
      validation: Rule => Rule.required(),
      hidden: ({ document }) => document?.applicationType !== "intern"
    },
    {
      name: "roleExperience",
      title: "Why have you chosen the selected role and your experience in it?",
      type: "text",
      rows: 4,
      validation: Rule => Rule.required(),
      hidden: ({ document }) => document?.applicationType !== "intern"
    },
    {
      name: "futureIdeas",
      title: "List any ideas you have for Thriftz that you would like implemented in the future",
      type: "text",
      rows: 4,
      validation: Rule => Rule.required(),
      hidden: ({ document }) => document?.applicationType !== "intern"
    },
    // Team Lead/Associate specific questions
    {
      name: "spicyQuestions",
      title: "Additional Questions for Team Leads/Associates",
      type: "object",
      fields: [
        {
          name: "leadershipStyle",
          title: "Describe your leadership style and how you handle conflicts in a team",
          type: "text",
          rows: 3,
          validation: Rule => Rule.required()
        },
        {
          name: "pressureHandling",
          title: "How do you handle high-pressure situations and tight deadlines?",
          type: "text",
          rows: 3,
          validation: Rule => Rule.required()
        },
        {
          name: "innovationIdea",
          title: "What's one innovative idea you would implement to grow Thriftz?",
          type: "text",
          rows: 3,
          validation: Rule => Rule.required()
        },
        {
          name: "teamMotivation",
          title: "How would you motivate a team member who is underperforming?",
          type: "text",
          rows: 3,
          validation: Rule => Rule.required()
        },
        {
          name: "failureHandling",
          title: "Describe a time when you failed at something important. What did you learn?",
          type: "text",
          rows: 3,
          validation: Rule => Rule.required()
        }
      ],
      hidden: ({ document }) => document?.applicationType !== "team_lead"
    },
    {
      name: "availability",
      title: "Availability",
      type: "object",
      fields: [
        {
          name: "hoursPerWeek",
          title: "Hours per week you can commit",
          type: "number",
          validation: Rule => Rule.required().min(5).max(40)
        },
        {
          name: "startDate",
          title: "When can you start?",
          type: "date",
          validation: Rule => Rule.required()
        },
        {
          name: "duration",
          title: "How long can you commit?",
          type: "string",
          options: {
            list: [
              { title: "2 months (Internship)", value: "2_months" },
              { title: "3-6 months", value: "3_6_months" },
              { title: "6+ months", value: "6_plus_months" },
              { title: "Long term", value: "long_term" }
            ]
          },
          validation: Rule => Rule.required()
        }
      ]
    },
    {
      name: "preferences",
      title: "Preferences",
      type: "object",
      fields: [
        {
          name: "workMode",
          title: "Preferred Work Mode",
          type: "string",
          options: {
            list: [
              { title: "Remote", value: "remote" },
              { title: "Hybrid", value: "hybrid" },
              { title: "On-campus", value: "on_campus" }
            ]
          },
          validation: Rule => Rule.required()
        },
        {
          name: "teamLeadPreference",
          title: "If applying for Team Lead, which team interests you most?",
          type: "string",
          options: {
            list: [
              { title: "Product & Technology", value: "product_tech" },
              { title: "Business Operations", value: "business_ops" },
              { title: "Marketing & Community", value: "marketing_community" },
              { title: "Outreach & Expansion", value: "outreach_expansion" }
            ]
          },
          hidden: ({ document }) => document?.applicationType !== "team_lead"
        }
      ]
    },
    {
      name: "priorityRanking",
      title: "Priority Ranking",
      type: "object",
      description: "Rank the following in order of highest to least priority (1 = highest, 6 = lowest)",
      fields: [
        {
          name: "family",
          title: "Family",
          type: "number",
          validation: Rule => Rule.required().min(1).max(6)
        },
        {
          name: "love",
          title: "Love",
          type: "number",
          validation: Rule => Rule.required().min(1).max(6)
        },
        {
          name: "friends",
          title: "Friends",
          type: "number",
          validation: Rule => Rule.required().min(1).max(6)
        },
        {
          name: "clubs",
          title: "Clubs/Extracurriculars",
          type: "number",
          validation: Rule => Rule.required().min(1).max(6)
        },
        {
          name: "thriftz",
          title: "Thriftz",
          type: "number",
          validation: Rule => Rule.required().min(1).max(6)
        },
        {
          name: "extracurriculars",
          title: "Other Extracurriculars",
          type: "number",
          validation: Rule => Rule.required().min(1).max(6)
        }
      ],
      hidden: ({ document }) => document?.applicationType !== "team_lead"
    },
    {
      name: "fallbackOption",
      title: "If not selected for Team Lead/Associate, would you continue as an Intern?",
      type: "boolean",
      hidden: ({ document }) => document?.applicationType !== "team_lead"
    },
    {
      name: "additionalInfo",
      title: "Additional Information",
      type: "text",
      rows: 3,
      description: "Any additional information you'd like to share"
    },
    {
      name: "status",
      title: "Application Status",
      type: "string",
      options: {
        list: [
          { title: "Submitted", value: "submitted" },
          { title: "Under Review", value: "under_review" },
          { title: "Shortlisted", value: "shortlisted" },
          { title: "Interview Scheduled", value: "interview_scheduled" },
          { title: "Selected", value: "selected" },
          { title: "Rejected", value: "rejected" },
          { title: "Withdrawn", value: "withdrawn" }
        ]
      },
      initialValue: "submitted",
      readOnly: true
    },
    {
      name: "interviewNotes",
      title: "Interview Notes",
      type: "text",
      rows: 4,
      description: "Internal notes from interviews"
    },
    {
      name: "submittedAt",
      title: "Submitted At",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      readOnly: true
    },
    {
      name: "updatedAt",
      title: "Last Updated",
      type: "datetime",
      initialValue: () => new Date().toISOString()
    }
  ],
  preview: {
    select: {
      title: 'personalInfo.fullName',
      subtitle: 'position',
      status: 'status',
      type: 'applicationType'
    },
    prepare(selection) {
      const { title, subtitle, status, type } = selection;
      const typeLabel = type === 'intern' ? 'Intern' : 'Team Lead';
      return {
        title: title || 'Anonymous',
        subtitle: `${subtitle} (${typeLabel}) - ${status}`
      };
    }
  }
});
