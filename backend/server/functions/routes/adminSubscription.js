const express = require('express');
const { sanityClient } = require('../config/sanity');

const router = express.Router();

// Test route to verify router is working
router.get('/test', (req, res) => {
  res.json({ message: 'Admin subscription router is working!' });
});

// Get all subscription plans
router.get('/plans', async (req, res) => {
  try {
    const plans = await sanityClient.fetch(`
      *[_type == "subscriptionPlan"] | order(sortOrder asc) {
        _id,
        name,
        slug,
        planType,
        price,
        extraListings,
        productAdsPerMonth,
        features,
        isActive
      }
    `);
    
    res.json(plans);
  } catch (error) {
    console.error('Error fetching subscription plans:', error);
    res.status(500).json({ error: 'Failed to fetch subscription plans' });
  }
});

// Get user's current subscription
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const userProfile = await sanityClient.fetch(`
      *[_type == "userProfile" && uid == $uid][0] {
        _id,
        fullName,
        email,
        monthlyListingsUsed,
        monthlyProductAdsUsed,
        extraListingsPurchased,
        extraAdsPurchased,
        currentSubscription->{
          _id,
          status,
          startDate,
          endDate,
          plan->{
            _id,
            name,
            slug,
            planType,
            price,
            extraListings,
            productAdsPerMonth
          }
        }
      }
    `, { uid: userId });

    if (!userProfile) {
      return res.status(404).json({ error: 'User profile not found' });
    }

    res.json(userProfile);
  } catch (error) {
    console.error('Error fetching user subscription:', error);
    res.status(500).json({ error: 'Failed to fetch user subscription' });
  }
});

// Change user's subscription plan
router.post('/change-plan', async (req, res) => {
  try {
    const { userId, planSlug, duration = 30 } = req.body;

    if (!userId || !planSlug) {
      return res.status(400).json({ 
        error: 'Missing required fields: userId, planSlug' 
      });
    }

    console.log(`🔄 Admin changing plan for user ${userId} to ${planSlug}`);

    // First, let's see what plans are available
    const allPlans = await sanityClient.fetch(`
      *[_type == "subscriptionPlan"] {
        _id,
        name,
        slug,
        planType,
        isActive
      }
    `);
    console.log('📋 Available subscription plans:', allPlans);

    // Get the subscription plan
    const plan = await sanityClient.fetch(`
      *[_type == "subscriptionPlan" && slug.current == $planSlug][0]
    `, { planSlug });

    if (!plan) {
      console.log(`❌ Subscription plan not found: ${planSlug}`);
      return res.status(404).json({ 
        error: `Subscription plan not found: ${planSlug}` 
      });
    }

    console.log(`✅ Found subscription plan: ${plan.name} (${plan.slug.current})`);

    // Get user profile by _id (Sanity document ID)
    let userProfile = await sanityClient.fetch(`
      *[_type == "userProfile" && _id == $userId][0]
    `, { userId });

    if (!userProfile) {
      console.log(`❌ User profile not found with ID: ${userId}`);
      return res.status(404).json({ 
        error: `User profile not found with ID: ${userId}` 
      });
    }

    console.log(`✅ Found user profile: ${userProfile.fullName} (${userProfile.email})`);

    // Deactivate current subscription if exists
    if (userProfile.currentSubscription) {
      await sanityClient.patch(userProfile.currentSubscription._ref).set({
        isCurrentSubscription: false,
        status: 'cancelled',
        updatedAt: new Date().toISOString()
      }).commit();
      console.log(`✅ Deactivated current subscription: ${userProfile.currentSubscription._ref}`);
    }

    // Create new subscription
    const newSubscription = await sanityClient.create({
      _type: 'userSubscription',
      user: {
        _type: 'reference',
        _ref: userProfile._id
      },
      plan: {
        _type: 'reference',
        _ref: plan._id
      },
      status: 'active',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + duration * 24 * 60 * 60 * 1000).toISOString(),
      autoRenew: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isCurrentSubscription: true,
      monthlyListingsUsed: 0,
      monthlyProductAdsUsed: 0,
      lastListingReset: new Date().toISOString()
    });

    console.log(`✅ Created new subscription: ${newSubscription._id}`);

    // Update user profile to reference the new subscription
    await sanityClient.patch(userProfile._id).set({
      currentSubscription: {
        _type: 'reference',
        _ref: newSubscription._id
      },
      monthlyListingsUsed: 0,
      monthlyProductAdsUsed: 0,
      lastListingReset: new Date().toISOString()
    }).commit();

    console.log(`✅ Updated user profile with new subscription reference`);

    res.json({
      success: true,
      message: `Successfully changed user subscription to ${plan.name}`,
      subscription: {
        id: newSubscription._id,
        planName: plan.name,
        planSlug: plan.slug.current,
        status: 'active',
        startDate: newSubscription.startDate,
        endDate: newSubscription.endDate
      },
      userProfile: {
        id: userProfile._id,
        fullName: userProfile.fullName,
        email: userProfile.email
      }
    });

  } catch (error) {
    console.error('❌ Error changing user subscription:', error);
    res.status(500).json({ 
      error: 'Failed to change user subscription',
      details: error.message 
    });
  }
});

// Get all users with their subscription data
router.get('/users', async (req, res) => {
  try {
    const users = await sanityClient.fetch(`
      *[_type == "userProfile"] | order(joinedDate desc) {
        _id,
        uid,
        fullName,
        email,
        phone,
        joinedDate,
        isAdmin,
        profileImage,
        monthlyListingsUsed,
        monthlyProductAdsUsed,
        extraListingsPurchased,
        extraAdsPurchased,
        currentSubscription->{
          _id,
          status,
          startDate,
          endDate,
          plan->{
            _id,
            name,
            slug,
            planType,
            price,
            extraListings,
            productAdsPerMonth
          }
        }
      }
    `);

    console.log(`✅ Fetched ${users.length} users with subscription data`);
    res.json(users);
  } catch (error) {
    console.error('❌ Error fetching users with subscriptions:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

module.exports = router;
