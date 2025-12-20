// Finance API utilities for backend operations
const { sanityClient } = require('../config/sanity');

class FinanceAPI {
  // Create site settings
  async createSiteSettings(settingsData) {
    try {
      const siteSettings = {
        _type: 'siteSettings',
        totalBudget: settingsData.totalBudget || 0,
        monthlyBudgetGoal: settingsData.monthlyBudgetGoal || 0,
        yearlyBudgetGoal: settingsData.yearlyBudgetGoal || 0,
        siteName: settingsData.siteName || 'MUJ Thriftz',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      return await sanityClient.create(siteSettings);
    } catch (error) {
      console.error('[FinanceAPI] Error creating site settings:', error);
      throw error;
    }
  }

  // Create transaction and update budget
  async createTransaction(transactionData) {
    try {
      // Create the transaction
      const transaction = {
        _type: 'financeTransaction',
        type: transactionData.type,
        category: transactionData.category,
        amount: transactionData.amount,
        description: transactionData.description,
        date: transactionData.date,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const result = await sanityClient.create(transaction);

      // Update site settings budget if provided
      if (transactionData.siteSettingsId && transactionData.newBudget !== undefined) {
        await this.updateBudget(transactionData.siteSettingsId, {
          totalBudget: transactionData.newBudget
        });
      }

      return result;
    } catch (error) {
      console.error('[FinanceAPI] Error creating transaction:', error);
      throw error;
    }
  }

  // Update budget in site settings
  async updateBudget(siteSettingsId, budgetData) {
    try {
      const updateData = {
        ...budgetData,
        updatedAt: new Date().toISOString()
      };

      return await sanityClient.patch(siteSettingsId).set(updateData).commit();
    } catch (error) {
      console.error('[FinanceAPI] Error updating budget:', error);
      throw error;
    }
  }

  // Update budget goals
  async updateBudgetGoals(siteSettingsId, goalsData) {
    try {
      const updateData = {
        monthlyBudgetGoal: goalsData.monthlyBudgetGoal,
        yearlyBudgetGoal: goalsData.yearlyBudgetGoal,
        updatedAt: new Date().toISOString()
      };

      return await sanityClient.patch(siteSettingsId).set(updateData).commit();
    } catch (error) {
      console.error('[FinanceAPI] Error updating budget goals:', error);
      throw error;
    }
  }

  // Get site settings
  async getSiteSettings() {
    try {
      const query = `*[_type == "siteSettings"][0] {
        _id,
        totalBudget,
        monthlyBudgetGoal,
        yearlyBudgetGoal,
        siteName,
        createdAt,
        updatedAt
      }`;

      return await sanityClient.fetch(query);
    } catch (error) {
      console.error('[FinanceAPI] Error fetching site settings:', error);
      throw error;
    }
  }

  // Get transactions
  async getTransactions(filters = {}) {
    try {
      const query = `*[_type == "financeTransaction"] | order(date desc) {
        _id,
        type,
        category,
        amount,
        description,
        date,
        createdAt,
        updatedAt
      }`;

      return await sanityClient.fetch(query);
    } catch (error) {
      console.error('[FinanceAPI] Error fetching transactions:', error);
      throw error;
    }
  }
}

module.exports = new FinanceAPI();
