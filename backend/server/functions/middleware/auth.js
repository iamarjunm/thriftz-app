const { sanityClient } = require('../config/sanity');

/**
 * Middleware to verify if the user is an admin
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Next middleware function
 */
const verifyAdmin = async (req, res, next) => {
  try {
    // Get the authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Please provide a valid token.'
      });
    }

    // Extract the token
    const token = authHeader.split(' ')[1];
    
    // Verify the token with Firebase Admin SDK (if using Firebase Auth)
    // Or use your own token verification logic
    // For now, we'll use a simple check with Sanity
    const user = await sanityClient.fetch(`
      *[_type == "userProfile" && auth0Id == $token][0] {
        _id,
        isAdmin
      }
    `, { token });

    if (!user || !user.isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin privileges required.'
      });
    }

    // Attach user to the request object
    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred during authentication',
      details: error.message
    });
  }
};

module.exports = {
  verifyAdmin
};
