const { sanityClient } = require('../config/sanity');

module.exports = () => async (req, res) => {
  const { method } = req;

  try {
    switch (method) {
      case 'GET':
        await handleGet(req, res);
        break;
      case 'POST':
        await handlePost(req, res);
        break;
      case 'PATCH':
        await handlePatch(req, res);
        break;
      case 'DELETE':
        await handleDelete(req, res);
        break;
      default:
        res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Finance route error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET - Fetch transactions, logs, or stats
async function handleGet(req, res) {
  const { type, id, stats } = req.query;

  try {
    if (stats) {
      // Return finance statistics
      const stats = await getFinanceStats();
      res.json({ success: true, stats });
    } else if (id) {
      // Return specific transaction or log
      const item = await getFinanceItem(id, type);
      if (!item) {
        return res.status(404).json({ error: 'Item not found' });
      }
      res.json({ success: true, data: item });
    } else {
      // Return list of transactions or logs
      const items = await getFinanceItems(type, req.query);
      res.json({ success: true, data: items });
    }
  } catch (error) {
    console.error('Error in GET finance:', error);
    res.status(500).json({ error: 'Failed to fetch finance data' });
  }
}

// POST - Create new transaction, log, or site settings
async function handlePost(req, res) {
  const { type, data } = req.body;

  try {
    if (!type || !data) {
      return res.status(400).json({ error: 'Type and data are required' });
    }

    let result;
    if (type === 'transaction') {
      result = await createTransaction(data);
    } else if (type === 'log') {
      result = await createLog(data);
    } else if (type === 'site-settings') {
      result = await createSiteSettings(data);
    } else {
      return res.status(400).json({ error: 'Invalid type. Use "transaction", "log", or "site-settings"' });
    }

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error in POST finance:', error);
    res.status(500).json({ error: 'Failed to create finance item' });
  }
}

// PATCH - Update transaction or log
async function handlePatch(req, res) {
  const { id } = req.params;
  const { type, updates } = req.body;

  try {
    if (!id || !type || !updates) {
      return res.status(400).json({ error: 'ID, type, and updates are required' });
    }

    let result;
    if (type === 'transaction') {
      result = await updateTransaction(id, updates);
    } else if (type === 'log') {
      result = await updateLog(id, updates);
    } else {
      return res.status(400).json({ error: 'Invalid type. Use "transaction" or "log"' });
    }

    if (!result) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error in PATCH finance:', error);
    res.status(500).json({ error: 'Failed to update finance item' });
  }
}

// DELETE - Delete transaction or log
async function handleDelete(req, res) {
  const { id } = req.params;
  const { type } = req.query;

  try {
    if (!id || !type) {
      return res.status(400).json({ error: 'ID and type are required' });
    }

    let result;
    if (type === 'transaction') {
      result = await deleteTransaction(id);
    } else if (type === 'log') {
      result = await deleteLog(id);
    } else {
      return res.status(400).json({ error: 'Invalid type. Use "transaction" or "log"' });
    }

    if (!result) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({ success: true, message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Error in DELETE finance:', error);
    res.status(500).json({ error: 'Failed to delete finance item' });
  }
}

// Helper functions
async function getFinanceStats() {
  const [transactionStats, logStats] = await Promise.all([
    sanityClient.fetch(`
      {
        "totalTransactions": count(*[_type == "financeTransaction"]),
        "totalAmount": sum(*[_type == "financeTransaction" && status == "completed"].amount),
        "pendingTransactions": count(*[_type == "financeTransaction" && status == "pending"]),
        "failedTransactions": count(*[_type == "financeTransaction" && status == "failed"]),
        "completedTransactions": count(*[_type == "financeTransaction" && status == "completed"]),
        "totalCommission": sum(*[_type == "financeTransaction" && status == "completed"].commissionAmount),
        "monthlyRevenue": sum(*[_type == "financeTransaction" && status == "completed" && createdAt >= $startDate].amount),
        "transactionTypes": {
          "subscription": count(*[_type == "financeTransaction" && type == "subscription"]),
          "product_sale": count(*[_type == "financeTransaction" && type == "product_sale"]),
          "commission": count(*[_type == "financeTransaction" && type == "commission"]),
          "refund": count(*[_type == "financeTransaction" && type == "refund"]),
          "boost": count(*[_type == "financeTransaction" && type == "boost"])
        }
      }
    `, { startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString() }),
    
    sanityClient.fetch(`
      {
        "totalLogs": count(*[_type == "financeLog"]),
        "errorLogs": count(*[_type == "financeLog" && level == "error"]),
        "warningLogs": count(*[_type == "financeLog" && level == "warning"]),
        "criticalLogs": count(*[_type == "financeLog" && level == "critical"]),
        "unresolvedErrors": count(*[_type == "financeLog" && level == "error" && !isResolved]),
        "logCategories": {
          "payment_processing": count(*[_type == "financeLog" && category == "payment_processing"]),
          "commission_calculation": count(*[_type == "financeLog" && category == "commission_calculation"]),
          "refund_processing": count(*[_type == "financeLog" && category == "refund_processing"]),
          "system_error": count(*[_type == "financeLog" && category == "system_error"])
        }
      }
    `)
  ]);

  return {
    transactions: transactionStats,
    logs: logStats
  };
}

async function getFinanceItems(type, query) {
  const { limit = 50, offset = 0, status, level, category, startDate, endDate } = query;
  
  let groqQuery = '';
  let params = { limit: parseInt(limit), offset: parseInt(offset) };

  if (type === 'transaction') {
    groqQuery = `
      *[_type == "financeTransaction" 
        ${status ? '&& status == $status' : ''}
        ${startDate ? '&& createdAt >= $startDate' : ''}
        ${endDate ? '&& createdAt <= $endDate' : ''}
      ] | order(createdAt desc) [$offset...$offset + $limit] {
        _id,
        transactionId,
        type,
        status,
        amount,
        currency,
        description,
        user->{_id, fullName, email},
        relatedProduct->{_id, title},
        relatedSubscription->{_id},
        paymentMethod,
        gatewayTransactionId,
        commissionAmount,
        commissionPercentage,
        taxAmount,
        taxPercentage,
        notes,
        createdAt,
        updatedAt,
        processedAt
      }
    `;
    if (status) params.status = status;
  } else if (type === 'log') {
    groqQuery = `
      *[_type == "financeLog" 
        ${level ? '&& level == $level' : ''}
        ${category ? '&& category == $category' : ''}
        ${startDate ? '&& createdAt >= $startDate' : ''}
        ${endDate ? '&& createdAt <= $endDate' : ''}
      ] | order(createdAt desc) [$offset...$offset + $limit] {
        _id,
        logId,
        level,
        category,
        action,
        description,
        amount,
        currency,
        user->{_id, fullName, email},
        adminUser->{_id, fullName, email},
        relatedTransaction->{_id, transactionId},
        relatedProduct->{_id, title},
        relatedSubscription->{_id},
        gatewayResponse,
        errorDetails,
        isResolved,
        resolutionNotes,
        resolvedBy->{_id, fullName, email},
        resolvedAt,
        tags,
        createdAt,
        updatedAt
      }
    `;
    if (level) params.level = level;
    if (category) params.category = category;
  }

  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  return await sanityClient.fetch(groqQuery, params);
}

async function getFinanceItem(id, type) {
  const groqQuery = type === 'transaction' 
    ? `*[_type == "financeTransaction" && _id == $id][0]`
    : `*[_type == "financeLog" && _id == $id][0]`;

  return await sanityClient.fetch(groqQuery, { id });
}

async function createTransaction(data) {
  const transactionData = {
    _type: 'financeTransaction',
    transactionId: data.transactionId || `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: data.type,
    status: data.status || 'pending',
    amount: data.amount,
    currency: data.currency || 'INR',
    description: data.description,
    user: data.user ? { _type: 'reference', _ref: data.user } : undefined,
    relatedProduct: data.relatedProduct ? { _type: 'reference', _ref: data.relatedProduct } : undefined,
    relatedSubscription: data.relatedSubscription ? { _type: 'reference', _ref: data.relatedSubscription } : undefined,
    paymentMethod: data.paymentMethod,
    gatewayTransactionId: data.gatewayTransactionId,
    gatewayResponse: data.gatewayResponse,
    commissionAmount: data.commissionAmount,
    commissionPercentage: data.commissionPercentage,
    taxAmount: data.taxAmount,
    taxPercentage: data.taxPercentage,
    metadata: data.metadata,
    notes: data.notes,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    processedAt: data.processedAt
  };

  return await sanityClient.create(transactionData);
}

async function createLog(data) {
  const logData = {
    _type: 'financeLog',
    logId: data.logId || `LOG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    level: data.level || 'info',
    category: data.category,
    action: data.action,
    description: data.description,
    amount: data.amount,
    currency: data.currency || 'INR',
    user: data.user ? { _type: 'reference', _ref: data.user } : undefined,
    adminUser: data.adminUser ? { _type: 'reference', _ref: data.adminUser } : undefined,
    relatedTransaction: data.relatedTransaction ? { _type: 'reference', _ref: data.relatedTransaction } : undefined,
    relatedProduct: data.relatedProduct ? { _type: 'reference', _ref: data.relatedProduct } : undefined,
    relatedSubscription: data.relatedSubscription ? { _type: 'reference', _ref: data.relatedSubscription } : undefined,
    gatewayResponse: data.gatewayResponse,
    errorDetails: data.errorDetails,
    stackTrace: data.stackTrace,
    metadata: data.metadata,
    tags: data.tags || [],
    isResolved: data.isResolved || false,
    resolutionNotes: data.resolutionNotes,
    resolvedBy: data.resolvedBy ? { _type: 'reference', _ref: data.resolvedBy } : undefined,
    resolvedAt: data.resolvedAt,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  return await sanityClient.create(logData);
}

async function updateTransaction(id, updates) {
  const updateData = {
    ...updates,
    updatedAt: new Date().toISOString()
  };

  return await sanityClient.patch(id).set(updateData).commit();
}

async function updateLog(id, updates) {
  const updateData = {
    ...updates,
    updatedAt: new Date().toISOString()
  };

  return await sanityClient.patch(id).set(updateData).commit();
}

async function deleteTransaction(id) {
  return await sanityClient.delete(id);
}

async function deleteLog(id) {
  return await sanityClient.delete(id);
}

async function createSiteSettings(data) {
  const siteSettingsData = {
    _type: 'siteSettings',
    totalBudget: data.totalBudget || 0,
    monthlyBudgetGoal: data.monthlyBudgetGoal || 0,
    yearlyBudgetGoal: data.yearlyBudgetGoal || 0,
    siteName: data.siteName || 'MUJ Thriftz',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  return await sanityClient.create(siteSettingsData);
}
