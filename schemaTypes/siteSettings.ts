export default {
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    {
      name: 'siteName',
      title: 'Site Name',
      type: 'string',
      validation: (Rule: any) => Rule.required()
    },
    {
      name: 'totalBudget',
      title: 'Total Budget',
      type: 'number',
      description: 'The total available budget for the site',
      validation: (Rule: any) => Rule.required().positive()
    },
    {
      name: 'monthlyBudgetGoal',
      title: 'Monthly Budget Goal',
      type: 'number',
      description: 'Target budget to maintain each month',
      validation: (Rule: any) => Rule.positive()
    },
    {
      name: 'yearlyBudgetGoal',
      title: 'Yearly Budget Goal',
      type: 'number',
      description: 'Target budget to maintain each year',
      validation: (Rule: any) => Rule.positive()
    },
    {
      name: 'siteDescription',
      title: 'Site Description',
      type: 'text',
      rows: 3
    },
    {
      name: 'contactEmail',
      title: 'Contact Email',
      type: 'email'
    },
    {
      name: 'maintenanceMode',
      title: 'Maintenance Mode',
      type: 'boolean',
      description: 'Enable to put the site in maintenance mode',
      initialValue: false
    },
    {
      name: 'createdAt',
      title: 'Created At',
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
      title: 'siteName',
      budget: 'totalBudget',
      maintenance: 'maintenanceMode'
    },
    prepare(selection: any) {
      const { title, budget, maintenance } = selection;
      return {
        title: title,
        subtitle: `Budget: ₹${budget?.toLocaleString() || 0} • ${maintenance ? '🛠️ Maintenance' : '✅ Active'}`
      };
    }
  }
};
