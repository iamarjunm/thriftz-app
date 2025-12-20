const express = require('express');
const { sanityClient } = require('../config/sanity');

const router = express.Router();

// Auto-assign subscription based on registration number
router.post('/assign', async (req, res) => {
  try {
    const { userId, registrationNumber, fullName, email } = req.body;

    if (!userId || !registrationNumber || !fullName || !email) {
      return res.status(400).json({ 
        error: 'Missing required fields: userId, registrationNumber, fullName, email' 
      });
    }

    console.log(`🎯 Auto-assigning subscription for user ${userId} (Registration #${registrationNumber})`);

    // Determine plan based on registration number
    let planName, planId;
    
    if (registrationNumber <= 49) {
      planName = "Mid";
      planId = "mid"; // This should match the slug in your Sanity subscriptionPlan
    } else if (registrationNumber <= 99) {
      planName = "Basic";
      planId = "basic"; // This should match the slug in your Sanity subscriptionPlan
    } else {
      planName = "Pro";
      planId = "pro"; // This should match the slug in your Sanity subscriptionPlan
    }

    console.log(`📋 Assigning plan: ${planName} (${planId})`);

    // First, get the subscription plan document
    const planDoc = await sanityClient.fetch(`
      *[_type == "subscriptionPlan" && slug.current == $planId][0]{
        _id,
        name,
        price,
        listings,
        ads,
        features
      }
    `, { planId });

    if (!planDoc) {
      console.error(`❌ Plan not found: ${planId}`);
      return res.status(404).json({ 
        error: `Subscription plan not found: ${planId}`,
        details: 'Please ensure the subscription plans are created in Sanity'
      });
    }

    // Create or update user profile
    const userProfileDoc = await sanityClient.fetch(`
      *[_type == "userProfile" && uid == $userId][0]
    `, { userId });

    let userProfileId;
    
    if (userProfileDoc) {
      // Update existing profile
      userProfileId = userProfileDoc._id;
      await sanityClient.patch(userProfileId).set({
        fullName,
        email,
        updatedAt: new Date().toISOString()
      }).commit();
      console.log(`✅ Updated existing user profile: ${userProfileId}`);
    } else {
      // Create new profile
      const newProfile = await sanityClient.create({
        _type: 'userProfile',
        uid: userId,
        fullName,
        email,
        joinedDate: new Date().toISOString(),
        monthlyListingsUsed: 0,
        monthlyProductAdsUsed: 0,
        lastListingReset: new Date().toISOString(),
        extraListingsPurchased: 0,
        isAdmin: false
      });
      userProfileId = newProfile._id;
      console.log(`✅ Created new user profile: ${userProfileId}`);
    }

    // Create subscription document
    const subscriptionDoc = await sanityClient.create({
      _type: 'userSubscription',
      user: {
        _type: 'reference',
        _ref: userProfileId
      },
      plan: {
        _type: 'reference',
        _ref: planDoc._id
      },
      status: 'active',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      autoRenew: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isCurrentSubscription: true,
      monthlyListingsUsed: 0,
      monthlyProductAdsUsed: 0,
      lastListingReset: new Date().toISOString()
    });

    console.log(`✅ Created subscription: ${subscriptionDoc._id}`);

    // Update user profile to reference the current subscription
    await sanityClient.patch(userProfileId).set({
      currentSubscription: {
        _type: 'reference',
        _ref: subscriptionDoc._id
      }
    }).commit();

    console.log(`✅ Updated user profile with subscription reference`);

    res.json({
      success: true,
      message: `Successfully assigned ${planName} to user`,
      subscription: {
        id: subscriptionDoc._id,
        planName,
        planId,
        status: 'active',
        startDate: subscriptionDoc.startDate,
        endDate: subscriptionDoc.endDate
      },
      userProfile: {
        id: userProfileId,
        fullName,
        email
      }
    });

  } catch (error) {
    console.error('❌ Error auto-assigning subscription:', error);
    res.status(500).json({ 
      error: 'Failed to assign subscription',
      details: error.message 
    });
  }
});

module.exports = router;
