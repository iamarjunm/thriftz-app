export default {
  name: 'recruitment',
  title: 'Recruitment Settings',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Recruitment Campaign Title',
      type: 'string',
      initialValue: 'MUJ Thriftz Recruitment 2025',
      validation: (Rule: any) => Rule.required()
    },
    {
      name: 'isRecruitmentActive',
      title: 'Is Recruitment Active',
      type: 'boolean',
      initialValue: true,
      description: 'Master switch to enable/disable all recruitment'
    },
    {
      name: 'globalDeadline',
      title: 'Global Application Deadline',
      type: 'datetime',
      description: 'Overall deadline for all applications'
    },
       {
      name: 'positions',
      title: 'Position Management',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'positionType',
              title: 'Position Type',
              type: 'string',
              options: {
                list: [
                  // 
                  { title: "Co-Founder", value: "co-founder" },
                  { title: "Founder", value: "founder" },
                  { title: "Chief Financial Officer (CFO)", value: "cfo" },
                  
                  // 
                  { title: "Head of Product & Technology", value: "head_of_product" },
                  { title: "Head of Business Operations", value: "head_of_business_operations" },
                  { title: "Head of Marketing", value: "head_of_marketing" },
                  { title: "Head of Outreach & Expansion", value: "head_of_outreach" },
                  { title: "Head of Community", value: "head_of_community" },
                  { title: "HR Admin", value: "hr_admin" },
                  
                  // 
                  { title: "Web Developer", value: "web_developer" },
                  { title: "Graphic Designer", value: "graphic_designer" },
                  { title: "Business Development Manager", value: "business_development_manager" },
                  { title: "Legal & Administrative Coordinator", value: "legal_coordinator" },
                  { title: "Social Media Specialist", value: "social_media_specialist" },
                  { title: "Community Manager", value: "community_manager" },
                  { title: "Operations Manager", value: "operations_manager" },
                  { title: "HR Coordinator", value: "hr_coordinator" },
                  
                  // 
                  { title: "Web Developer Intern", value: "web_developer_intern" },
                  { title: "App Developer Intern", value: "app_developer_intern" },
                  { title: "Graphic Designer Intern", value: "graphic_designer_intern" },
                  { title: "Marketing Intern", value: "marketing_intern" },
                  { title: "Outreach Intern", value: "outreach_intern" },
                  { title: "Business Development Intern", value: "business_development_intern" },
                  { title: "Community Intern", value: "community_intern" }
                ]
              },
              validation: (Rule: any) => Rule.required()
            },
            {
              name: 'isOpen',
              title: 'Applications Open',
              type: 'boolean',
              initialValue: true,
              description: 'Toggle to open/close applications for this position'
            },
            {
              name: 'vacancies',
              title: 'Number of Vacancies',
              type: 'number',
              initialValue: 1,
              validation: (Rule: any) => Rule.min(0).max(50)
            },
            {
              name: 'applicationDeadline',
              title: 'Application Deadline',
              type: 'datetime',
              description: 'Specific deadline for this position (overrides global if set)'
            },
            {
              name: 'startDate',
              title: 'Position Start Date',
              type: 'date',
              description: 'When this position/internship starts'
            },
            {
              name: 'department',
              title: 'Department',
              type: 'string',
              options: {
                list: [
                  { title: 'Engineering', value: 'engineering' },
                  { title: 'Marketing', value: 'marketing' },
                  { title: 'Design', value: 'design' },
                  { title: 'Business Development', value: 'business' },
                  { title: 'Operations', value: 'operations' },
                  { title: 'Customer Support', value: 'support' },
                  { title: 'All Departments', value: 'all' }
                ]
              },
              initialValue: 'all'
            },
            {
              name: 'description',
              title: 'Position Description',
              type: 'text',
              rows: 3,
              description: 'Brief description of the role'
            },
            {
              name: 'requirements',
              title: 'Key Requirements',
              type: 'array',
              of: [{ type: 'string' }],
              description: 'Main requirements for this position'
            },
            {
              name: 'duration',
              title: 'Duration',
              type: 'string',
              description: 'e.g., 3 months, 6 months, Full-time',
              initialValue: '3 months'
            },
            {
              name: 'stipend',
              title: 'Stipend/Salary',
              type: 'string',
              description: 'e.g., ₹15,000/month, ₹3-5 LPA, Unpaid'
            }
          ],
          preview: {
            select: {
              positionType: 'positionType',
              vacancies: 'vacancies',
              isOpen: 'isOpen',
              department: 'department',
              id: '_key' // Select the unique key
            },
            prepare({ positionType, vacancies, isOpen, department }: any) {
              return {
                title: `${positionType?.toUpperCase()} (${vacancies} positions)`,
                subtitle: `${department} • ${isOpen ? '🟢 Open' : '🔴 Closed'}`
              }
            }
          }
        }
      ]
    },
    {
      name: 'formSettings',
      title: 'Application Form Settings',
      type: 'object',
      fields: [
        {
          name: 'formMessage',
          title: 'Form Header Message',
          type: 'text',
          rows: 2,
          description: 'Message displayed at the top of application form'
        },
        {
          name: 'successMessage',
          title: 'Success Message',
          type: 'text',
          rows: 2,
          description: 'Message shown after successful form submission',
          initialValue: 'Thank you for your application! We will review it and get back to you soon.'
        },
        {
          name: 'closedMessage',
          title: 'Applications Closed Message',
          type: 'text',
          rows: 2,
          description: 'Message shown when applications are closed',
          initialValue: 'Applications for this position are currently closed. Please check back later.'
        }
      ]
    },
    {
      name: 'contactInfo',
      title: 'Contact Information',
      type: 'object',
      fields: [
        {
          name: 'email',
          title: 'HR Email',
          type: 'string',
          initialValue: 'careers@mujthriftz.com'
        },
        {
          name: 'phone',
          title: 'Contact Phone',
          type: 'string'
        }
      ]
    }
  ],
  preview: {
    select: {
      title: 'title',
      isActive: 'isRecruitmentActive',
      deadline: 'globalDeadline'
    },
    prepare({ title, isActive, deadline }: any) {
      return {
        title: title || 'Recruitment Settings',
        subtitle: `${isActive ? '🟢 Active' : '🔴 Inactive'} • Deadline: ${deadline ? new Date(deadline).toLocaleDateString() : 'No deadline'}`
      }
    }
  }
}
