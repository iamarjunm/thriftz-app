export default {
  name: 'financeTransaction',
  title: 'Finance Transaction',
  type: 'document',
  fields: [
    {
      name: 'type',
      title: 'Transaction Type',
      type: 'string',
      options: {
        list: [
          { title: 'Income', value: 'income' },
          { title: 'Expense', value: 'expense' }
        ],
        layout: 'radio'
      },
      validation: (Rule: any) => Rule.required()
    },
    {
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: [
          // Income Categories
          { title: 'Subscriptions', value: 'subscriptions' },
          { title: 'Ad Revenue', value: 'ad-revenue' },
          { title: 'Sponsorships', value: 'sponsorships' },
          { title: 'Donations', value: 'donations' },
          { title: 'Product Sales', value: 'product-sales' },
          { title: 'Other Income', value: 'other-income' },
          // Expense Categories
          { title: 'Server Costs', value: 'server-costs' },
          { title: 'Marketing', value: 'marketing' },
          { title: 'Development', value: 'development' },
          { title: 'Office Supplies', value: 'office-supplies' },
          { title: 'Legal & Compliance', value: 'legal-compliance' },
          { title: 'Other Expenses', value: 'other-expenses' }
        ]
      },
      validation: (Rule: any) => Rule.required()
    },
    {
      name: 'amount',
      title: 'Amount',
      type: 'number',
      validation: (Rule: any) => Rule.required().positive()
    },
    {
      name: 'description',
      title: 'Description',
      type: 'string',
      validation: (Rule: any) => Rule.required().min(1).max(200)
    },
    {
      name: 'date',
      title: 'Transaction Date',
      type: 'date',
      validation: (Rule: any) => Rule.required()
    },
    {
      name: 'createdAt',
      title: 'Created At',
      type: 'datetime',
      readOnly: true
    }
  ],
  preview: {
    select: {
      title: 'description',
      type: 'type',
      amount: 'amount',
      date: 'date'
    },
    prepare(selection: any) {
      const { title, type, amount, date } = selection;
      return {
        title: title,
        subtitle: `${type === 'income' ? '+' : '-'}₹${amount} • ${new Date(date).toLocaleDateString()}`,

      };
    }
  }
};
