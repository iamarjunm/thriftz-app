export default {
    name: 'contactForm',
    title: 'Contact Form Submissions',
    type: 'document',
    fields: [
      {
        name: 'name',
        title: 'Name',
        type: 'string',
        validation: (Rule: any) => Rule.required().min(2).max(100)
      },
      {
        name: 'email',
        title: 'Email',
        type: 'string',
        validation: (Rule: any) => Rule.required().email()
      },
      {
        name: 'subject',
        title: 'Subject',
        type: 'string',
        validation: (Rule: any) => Rule.max(200)
      },
      {
        name: 'message',
        title: 'Message',
        type: 'text',
        validation: (Rule: any) => Rule.required().min(10).max(2000)
      },
      {
        name: 'status',
        title: 'Status',
        type: 'string',
        options: {
          list: [
            { title: 'New', value: 'new' },
            { title: 'In Progress', value: 'in_progress' },
            { title: 'Replied', value: 'replied' },
            { title: 'Resolved', value: 'resolved' },
            { title: 'Closed', value: 'closed' }
          ]
        },
        initialValue: 'new'
      },
      {
        name: 'priority',
        title: 'Priority',
        type: 'string',
        options: {
          list: [
            { title: 'Low', value: 'low' },
            { title: 'Medium', value: 'medium' },
            { title: 'High', value: 'high' },
            { title: 'Urgent', value: 'urgent' }
          ]
        },
        initialValue: 'medium'
      },
      {
        name: 'adminNotes',
        title: 'Admin Notes',
        type: 'text',
        description: 'Internal notes for admin use'
      },
      {
        name: 'repliedAt',
        title: 'Replied At',
        type: 'datetime'
      },
      {
        name: 'repliedBy',
        title: 'Replied By',
        type: 'string',
        description: 'Admin who replied to this contact form'
      },
      {
        name: 'submittedAt',
        title: 'Submitted At',
        type: 'datetime',
        readOnly: true
      },
      {
        name: 'updatedAt',
        title: 'Updated At',
        type: 'datetime',
        readOnly: true
      }
    ],
    preview: {
      select: {
        title: 'name',
        subtitle: 'email',
        status: 'status',
        submittedAt: 'submittedAt'
      },
      prepare(selection: any) {
        const { title, subtitle, status, submittedAt } = selection;
        const date = submittedAt ? new Date(submittedAt).toLocaleDateString() : 'No date';
        return {
          title: title || 'Anonymous',
          subtitle: `${subtitle} - ${status} - ${date}`
        };
      }
    },
    orderings: [
      {
        title: 'Newest First',
        name: 'submittedAtDesc',
        by: [{ field: 'submittedAt', direction: 'desc' }]
      },
      {
        title: 'Oldest First',
        name: 'submittedAtAsc',
        by: [{ field: 'submittedAt', direction: 'asc' }]
      },
      {
        title: 'Status',
        name: 'statusAsc',
        by: [{ field: 'status', direction: 'asc' }]
      }
    ]
  };
  