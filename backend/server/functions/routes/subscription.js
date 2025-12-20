const { sanityClient } = require('../config/sanity');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');

// Rate limiting configuration
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Default profile data
const DEFAULT_PROFILE = {
  _id: null,
  monthlyListingsUsed: 0,
  monthlyProductAdsUsed: 0,
  lastListingReset: new Date().toISOString(),
  extraListingsPurchased: 0,
  extraAdsPurchased: 0,
  currentSubscription: null,
  _timestamp: new Date().toISOString()
};

// Optimized Sanity query
const SUBSCRIPTION_QUERY = `{
  "userProfile": *[_type == "userProfile" && uid == $uid][0] {
    _id,
    monthlyListingsUsed,
    monthlyProductAdsUsed,
    lastListingReset,
    extraListingsPurchased,
    extraAdsPurchased,
    "currentSubscription": *[_type == "subscription" && user._ref == ^._id && status == "active"][0] {
      _id,
      status,
      startDate,
      endDate,
      "plan": plan->{
        name,
        slug,
        planType,
        price,
        extraListings,
        productAdsPerMonth,
        features
      }
    }
  }
}`;

// Get subscription data
async function getSubscriptionData(userId) {
  try {
    // Fetch from Sanity directly
    const result = await sanityClient.fetch(SUBSCRIPTION_QUERY, { uid: userId });
    
    // The query returns an object with a userProfile property
    // Make sure result is an object and has userProfile property
    if (!result || typeof result !== 'object') {
      console.error('Invalid response from Sanity:', result);
      return { 
        ...DEFAULT_PROFILE, 
        _timestamp: new Date().toISOString() 
      };
    }

    const userProfile = result.userProfile;
    
    // If no profile exists, return default data
    if (!userProfile) {
      return { 
        ...DEFAULT_PROFILE, 
        _timestamp: new Date().toISOString() 
      };
    }

    // Make sure userProfile is an object before spreading
    if (typeof userProfile !== 'object' || userProfile === null) {
      console.error('Invalid userProfile from Sanity:', userProfile);
      return { 
        ...DEFAULT_PROFILE, 
        _timestamp: new Date().toISOString() 
      };
    }

    // Return user profile data with a safe spread
    return {
      ...DEFAULT_PROFILE, // Start with defaults
      ...userProfile,     // Override with user profile data
      _timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error in getSubscriptionData:', error);
    // Return default data on error
    return { 
      ...DEFAULT_PROFILE, 
      _timestamp: new Date().toISOString(),
      _error: 'Failed to fetch subscription data',
      _errorDetails: process.env.NODE_ENV === 'development' ? error.message : undefined
    };
  }
}

// Main route handler
module.exports = () => [
  // Apply rate limiting
  limiter,
  
  // Route handler
  async (req, res) => {
    const requestId = uuidv4();
    const { userId } = req.params;
    
    if (!userId) {
      console.log(`[${requestId}] Missing user ID`);
      return res.status(400).json({ 
        error: 'User ID is required',
        requestId
      });
    }

    try {
      console.log(`[${requestId}] Fetching subscription for user: ${userId}`);
      
      const startTime = process.hrtime();
      const subscriptionData = await getSubscriptionData(userId);
      const [seconds, nanoseconds] = process.hrtime(startTime);
      const responseTime = Math.round(seconds * 1000 + nanoseconds / 1e6);
      
      console.log(`[${requestId}] Request processed in ${responseTime}ms`);
      
      // Remove internal fields before sending response
      const { _timestamp, _error, _errorDetails, ...responseData } = subscriptionData;
      
      // If there was an error, include it in the response
      if (_error) {
        responseData._error = _error;
        if (_errorDetails) {
          responseData._errorDetails = _errorDetails;
        }
      }
      
      res.json({
        ...responseData,
        _meta: {
          requestId,
          responseTime: `${responseTime}ms`,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error(`[${requestId}] Error:`, error);
      res.status(500).json({
        error: 'Failed to fetch subscription data',
        requestId,
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
];

// Export utility function for testing
module.exports.utils = {
  getSubscriptionData
};
