const express = require('express');
const router = express.Router();
const { checkAndHandleExpiredSubscriptions } = require('../utils/subscriptionUtils');
const { verifyAdmin } = require('../middleware/auth');

/**
 * @route   GET /api/subscriptions/check-expired
 * @desc    Manually trigger subscription expiration check (Admin only)
 * @access  Private/Admin
 */
router.get('/check-expired', verifyAdmin, async (req, res) => {
  try {
    console.log('🔍 Admin triggered manual subscription expiration check');
    const { expiredCount, error } = await checkAndHandleExpiredSubscriptions();
    
    if (error) {
      return res.status(500).json({ 
        success: false, 
        error: 'Failed to process expired subscriptions',
        details: error
      });
    }
    
    res.json({
      success: true,
      message: `Successfully processed ${expiredCount} expired subscriptions`,
      expiredCount
    });
  } catch (error) {
    console.error('❌ Error in manual subscription check:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

module.exports = router;
