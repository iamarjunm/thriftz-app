import express from 'express'
// import { sanity } from '../config/sanityClient.js'
// import authMiddleware from '../middlewares/auth.js'

const rewardrouter = express.Router()

// REWARD ROUTES--Something a user can exchange credits for


// Get available rewards
// GET /api/rewards
rewardrouter.get('/', async (req, res) => {
  try {
    // TODO:
    // 1. Fetch all active rewards
    // 2. Return reward list to frontend

    res.status(200).json({ success: true })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})


// Redeem a reward
// POST /api/rewards/redeem
rewardrouter.post('/redeem', async (req, res) => {
  try {
    // TODO:
    // 1. Validate rewardId
    // 2. Check user credits
    // 3. Deduct credits
    // 4. Add reward to rewardHistory
    // 5. Prevent duplicate redemption (if required)

    res.status(200).json({ success: true })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})


// Save a reward for later (optional)
// POST /api/rewards/save
rewardrouter.post('/save', async (req, res) => {
  try {
    // TODO:
    // 1. Validate rewardId
    // 2. Add reward reference to savedRewards

    res.status(200).json({ success: true })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})


// Remove saved reward (optional)
// DELETE /api/rewards/save/:rewardId
rewardrouter.delete('/save/:rewardId', async (req, res) => {
  try {
    // TODO:
    // 1. Remove reward from savedRewards array

    res.status(200).json({ success: true })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})

module.exports = rewardrouter
