const cron = require('node-cron');
const { 
  checkAndHandleExpiredSubscriptions, 
  resetFreeUsersMonthlyUsage 
} = require('../utils/subscriptionUtils');

// Schedule the job to run daily at 3 AM
function startSubscriptionExpirationJob() {
  console.log('🔄 Starting subscription jobs scheduler...');
  
  // Schedule subscription expiration check to run at 3 AM every day
  cron.schedule('0 3 * * *', async () => {
    console.log('⏰ Running subscription expiration check...');
    try {
      // 1. Handle expired subscriptions
      const { expiredCount, error: expirationError } = await checkAndHandleExpiredSubscriptions();
      if (expirationError) {
        console.error('❌ Error in subscription expiration job:', expirationError);
      } else {
        console.log(`✅ Successfully processed ${expiredCount} expired subscriptions`);
      }

      // 2. Check if it's the first day of the month and reset free users' usage
      const now = new Date();
      if (now.getDate() === 1) { // First day of month
        console.log('📅 First day of month - resetting free users\' monthly usage...');
        const { resetCount, error: resetError } = await resetFreeUsersMonthlyUsage();
        if (resetError) {
          console.error('❌ Error resetting free users\' monthly usage:', resetError);
        } else {
          console.log(`✅ Successfully reset monthly usage for ${resetCount} free users`);
        }
      }
    } catch (error) {
      console.error('❌ Unhandled error in subscription jobs:', error);
    }
  }, {
    timezone: 'Asia/Kolkata',
    scheduled: true,
    name: 'subscription-jobs-daily'
  });
  
  console.log('✅ Subscription jobs scheduled to run daily at 3 AM (with monthly reset on 1st)');
}

module.exports = {
  startSubscriptionExpirationJob
};
