const { sanityClient } = require('../config/sanity');
const FREE_PLAN_SLUG = 'free';
const FREE_PLAN_RESET_DAY = 1; // Reset on 1st of every month

/**
 * Check for expired subscriptions and remove them, reverting to default free plan
 * @returns {Promise<{expiredCount: number, error: string|null}>}
 */
async function checkAndHandleExpiredSubscriptions() {
  try {
    console.log('🔍 Checking for expired subscriptions...');
    
    // Get the free plan first
    const freePlan = await sanityClient.fetch(`
      *[_type == "subscriptionPlan" && slug.current == $slug][0] {
        _id,
        name,
        slug,
        planType,
        price,
        listings,
        ads,
        features
      }
    `, { slug: FREE_PLAN_SLUG });

    if (!freePlan) {
      throw new Error('Free plan not found in the database');
    }

    // Find all active subscriptions that have expired
    const now = new Date().toISOString();
    const expiredSubscriptions = await sanityClient.fetch(`
      *[_type == "userSubscription" && 
        status == "active" && 
        endDate < $now] {
        _id,
        _rev,
        user->{
          _id,
          uid
        }
      }
    `, { now });

    if (expiredSubscriptions.length === 0) {
      console.log('✅ No expired subscriptions found');
      return { expiredCount: 0, error: null };
    }

    console.log(`🔄 Found ${expiredSubscriptions.length} expired subscriptions to process`);
    
    // Process each expired subscription
    for (const sub of expiredSubscriptions) {
      const transaction = sanityClient.transaction();
      
      try {
        // 1. Update user's profile to set to free plan and reset usage
        transaction
          .patch(sub.user._id, (patch) => 
            patch
              .unset(['currentSubscription'])
              .set({
                plan: {
                  _type: 'reference',
                  _ref: freePlan._id,
                  _weak: true
                },
                // Reset all usage counters
                monthlyListingsUsed: 0,
                monthlyProductAdsUsed: 0,
                extraListingsPurchased: 0,
                extraAdsPurchased: 0,
                lastListingReset: now,
                updatedAt: now
              })
          );
          
        // 2. Update the subscription status to expired instead of deleting
        transaction.patch(sub._id, {
          set: {
            status: 'expired',
            updatedAt: now
          }
        });
        
        // 3. Commit the transaction
        await transaction.commit();

        console.log(`✅ Updated expired subscription ${sub._id} for user ${sub.user._id} to free plan and reset usage`);
      } catch (error) {
        console.error(`❌ Error processing subscription ${sub._id}:`, error);
        // Continue with next subscription even if one fails
        continue;
      }
    }

    return { 
      expiredCount: expiredSubscriptions.length, 
      error: null 
    };
  } catch (error) {
    console.error('❌ Error in checkAndHandleExpiredSubscriptions:', error);
    return { 
      expiredCount: 0, 
      error: error.message 
    };
  }
}

/**
 * Reset monthly usage for free users
 * @returns {Promise<{resetCount: number, error: string|null}>}
 */
async function resetFreeUsersMonthlyUsage() {
  try {
    console.log('🔄 Checking for free users to reset monthly usage...');
    
    // Get the first day of current month at 00:00:00
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    // Find all free users who haven't been reset this month
    const freeUsers = await sanityClient.fetch(`
      *[_type == "user" && 
        defined(plan) && 
        plan._ref == *[_type == "subscriptionPlan" && slug.current == $freeSlug][0]._id &&
        (!defined(lastListingReset) || lastListingReset < $firstDayOfMonth)] {
        _id,
        uid,
        monthlyListingsUsed,
        monthlyProductAdsUsed,
        lastListingReset
      }
    `, { 
      freeSlug: FREE_PLAN_SLUG,
      firstDayOfMonth: firstDayOfMonth.toISOString()
    });

    if (freeUsers.length === 0) {
      console.log('✅ No free users need monthly reset');
      return { resetCount: 0, error: null };
    }

    console.log(`🔄 Found ${freeUsers.length} free users to reset monthly usage`);
    
    // Process each user
    for (const user of freeUsers) {
      try {
        await sanityClient
          .patch(user._id)
          .set({
            monthlyListingsUsed: 0,
            monthlyProductAdsUsed: 0,
            lastListingReset: now.toISOString(),
            updatedAt: now.toISOString()
          })
          .commit();
          
        console.log(`✅ Reset monthly usage for user ${user._id}`);
      } catch (error) {
        console.error(`❌ Error resetting usage for user ${user._id}:`, error);
        continue;
      }
    }

    return { 
      resetCount: freeUsers.length, 
      error: null 
    };
  } catch (error) {
    console.error('❌ Error in resetFreeUsersMonthlyUsage:', error);
    return { 
      resetCount: 0, 
      error: error.message 
    };
  }
}

/**
 * Check if a user is on a free plan
 * @param {string} userId - Sanity user ID
 * @returns {Promise<boolean>}
 */
async function isFreePlanUser(userId) {
  try {
    const user = await sanityClient.getDocument(userId);
    if (!user || !user.plan) return false;
    
    const plan = await sanityClient.getDocument(user.plan._ref);
    return plan && plan.slug && plan.slug.current === FREE_PLAN_SLUG;
  } catch (error) {
    console.error('Error checking free plan status:', error);
    return false;
  }
}

module.exports = {
  checkAndHandleExpiredSubscriptions,
  resetFreeUsersMonthlyUsage,
  isFreePlanUser
};
