const express = require('express')
const { sanityClient } = require('../config/sanity.js')
const { CREDIT_RULES } = require('../config/creditrules.js')
const CREDIT_TYPES = require('../config/creditTypes');
const { applyCredits } = require('../services/creditservice.js');


const creditrouter = express.Router()

// CREDITS / BONUS ROUTES




//  Add credits (purchase, signup, referral, admin)
creditrouter.post('/add', async (req, res) => {
  try {
    const result = await applyCredits(req.body);
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});


//  Redeem / spend credits
creditrouter.post('/redeem', async (req, res) => {
  try {
        const {  firebaseUID, rewardId, referenceId } = req.body
     
    if (!firebaseUID || !rewardId || !referenceId) {
      return res.status(400).json({
        message: "uid, rewardId and referenceId are required"
      });
    }

   
    //fetch user by uid
    const user = await sanityClient.fetch(
      `*[_type=="userProfile" && uid==$uid][0]{
        _id,
        totalCredits,
        lifetimeCreditsEarned,
        creditsHistory
      }`,
      { uid: firebaseUID }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    //idempotency check--preventinfg double spending
    const alreadyRedeemed = user.creditsHistory?.some(
      h => h.referenceId === referenceId
    );

    if (alreadyRedeemed) {
      return res.status(409).json({
        message: "Reward already redeemed with this reference"
      });
    }

    const reward=await sanityClient.fetch(
      `*[_type=="reward" && _id==$rewardId][0]{
         _id,
        title,
        creditCost,
        isActive
      }`,
      { rewardId }
    );
    
    if (!reward || !reward.isActive) {
      return res.status(400).json({ message: "Invalid or inactive reward" });
    }

    //balance check
    const cost=reward.creditCost;
    if (user.totalCredits < cost) {
      return res.status(400).json({ message: "Insufficient credits" });
    }
    const cashback=Math.floor(reward.creditCost * CREDIT_RULES.REWARD_CASHBACK_PERCENT);
    const now = new Date().toISOString();

    //sanity transaction
    const tx =sanityClient.transaction();

    //deduction the credits
tx.patch(user._id, (p) =>
  p
    .dec({ totalCredits: cost })
    .setIfMissing({ creditsHistory: [] })
    .append("creditsHistory", [ 
      {
        _key: `redeem_${Date.now()}`,
        date: now,
        amount: -cost,
        type: CREDIT_TYPES.REDEMPTION,
        description: `Redeemed reward: ${reward.title}`,
        referenceId
      }
    ])
    .setIfMissing({ rewardHistory: [] })
    .append("rewardHistory", [
      {
        _type: "reference",
        _ref: reward._id
      }
    ])
);

    //entering the cashback to the history
  if (cashback > 0) {
      tx.patch(user._id, (p) =>
        p
          .inc({
            totalCredits: cashback,
            lifetimeCreditsEarned: cashback
          })
          .setIfMissing({ creditsHistory: [] })
          .append("creditsHistory", [
            {
              _key: `cashback_${Date.now()}`,
              date: now,
              amount: cashback,
              type: CREDIT_TYPES.ACTIVITY,
              description: "Reward redemption cashback",
              referenceId: `${referenceId}_cashback`
            }
          ])
      );
    }

        await tx.commit();

    //fetching nrew updated balance
      const updatedUser = await sanityClient.fetch(
      `*[_type=="userProfile" && _id==$userId][0]{
        totalCredits
      }`,
      { userId: user._id }
    );

    return res.status(200).json({
      success: true,
      message: "Reward redeemed successfully",
      creditsSpent: cost,
      cashback,
      totalCredits: updatedUser.totalCredits
    });
  } catch (error) {
    console.error("Redeem credits error:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
});
 


//  Get current credit balance
 
creditrouter.get('/balance', async (req, res) => {
  try {

    const {uid}=req.query
       if (!uid) {
      return res.status(400).json({
        success: false,
        message: "uid is required"
      });
    }
     const user = await sanityClient.fetch(
      `*[_type=="userProfile" && uid==$uid][0]{
        totalCredits,
        lifetimeCreditsEarned
      }`,
      { uid }
    );
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    const history = user.creditsHistory || [];

    const lifetimeCreditsSpent = history
      .filter(h => h.amount < 0)
      .reduce((sum, h) => sum + Math.abs(h.amount), 0);

    return res.status(200).json({
      success: true,
      totalCredits: user.totalCredits || 0,
      lifetimeCreditsEarned: user.lifetimeCreditsEarned || 0
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

//  Get credit transaction history

creditrouter.get('/history', async (req, res) => {
  try {
    const { uid } = req.query;

    if (!uid) {
      return res.status(400).json({
        success: false,
        message: "uid is required"
      });
    }

    const user = await sanityClient.fetch(
      `*[_type=="userProfile" && uid==$uid][0]{
        creditsHistory
      }`,
      { uid }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const history = user.creditsHistory || [];

    history.sort((a, b) => new Date(b.date) - new Date(a.date));

    return res.status(200).json({
      success: true,
      count: history.length,
      history
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = creditrouter
