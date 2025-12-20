import express from 'express'
// import { sanity } from '../config/sanityClient.js'
// import authMiddleware from '../middlewares/auth.js'

const referralrouter = express.Router()

// REFERRAL ROUTES


// Apply referral code
// POST /api/referral/apply
referralrouter.post('/apply', async (req, res) => {
  try {
    
    // 1. Validate referral code
    // 2. Check self-referral
    // 3. Check if already referred
    // 4. Link referredBy in userProfile
    // 5. Update referralStats
    // 6. Add referral credits (if applicable)

    res.status(200).json({ success: true })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})


// Get referral stats
// GET /api/referral/stats
referralrouter.get('/stats', async (req, res) => {
  try {

    // 1. Fetch referralStats from userProfile
    // 2. Return totalReferrals, activeReferrals, creditsEarned

    res.status(200).json({ success: true })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})

module.exports = referralrouter
