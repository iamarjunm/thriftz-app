const { sanityClient } = require('../config/sanity');
const { v4: uuidv4 } = require('uuid');

// Helper function to handle errors
const handleError = (res, error, message = 'An error occurred') => {
  console.error(`${message}:`, error);
  return res.status(500).json({ 
    success: false, 
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : error.message 
  });
};

module.exports = (req, res) => {
  const { method } = req;

  // Handle CORS preflight
  if (method === 'OPTIONS') {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cache-Control, Pragma, Expires');
    res.set('Access-Control-Expose-Headers', 'Cache-Control, Pragma, Expires');
    res.set('Access-Control-Max-Age', '3600');
    return res.status(204).send('');
  }

  // Set CORS and cache control headers for all responses
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Credentials', 'true');
  // Disable caching
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  res.set('Surrogate-Control', 'no-store');

  switch (method) {
    case 'GET':
      return handleGet(req, res, sanityClient);
    case 'POST':
      return handlePost(req, res, sanityClient);
    case 'PATCH':
      return handlePatch(req, res, sanityClient);
    default:
      res.set('Allow', 'GET, POST, PATCH, OPTIONS');
      return res.status(405).json({ error: `Method ${method} not allowed` });
  }
};

async function handleGet(req, res) {
  const { targetId, reviewType, stats, limit = '10', offset = '0' } = req.query;

  try {
    if (!targetId || !reviewType) {
      return res.status(400).json({ 
        success: false,
        error: 'targetId and reviewType are required query parameters' 
      });
    }

    if (stats === 'true') {
      return getReviewStats(req, res);
    }

    // Base filter conditions
    const baseFilter = `_type == $reviewType && ${reviewType === 'store' ? 'store._ref == $targetId' : 'product._ref == $targetId'}`;
    
    // For non-admin users, only show approved reviews
    const isAdmin = req.user?.role === 'admin';
    const filter = isAdmin 
      ? baseFilter 
      : `${baseFilter} && isApproved == true`;
    
    const query = `*[${filter}] | order(_createdAt desc) {
      _id,
      _createdAt,
      _type,
      rating,
      title,
      comment,
      tags,
      isApproved,
      isHelpful,
      store->{ _id, name, slug },
      ${reviewType === 'product' ? 'product->{ _id, name, slug },' : ''}
        reviewer { name, email, profileImage }, 
    }[${offset}...${parseInt(offset) + parseInt(limit)}]`;

    const params = {
      reviewType: reviewType === 'store' ? 'miniStoreReview' : 'miniStoreProductReview',
      targetId
    };

    const reviews = await sanityClient.fetch(query, params);
    
    return res.json({ 
      success: true,
      data: reviews,
      meta: {
        total: reviews.length,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return handleError(res, error, 'Failed to fetch reviews');
  }
}

async function handlePost(req, res) {
  try {
    const { reviewType, ...reviewData } = req.body;
    
    if (!reviewType || (reviewType !== 'store' && reviewType !== 'product')) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid review type. Must be either "store" or "product"' 
      });
    }

    // Validate required fields
    const requiredFields = ['rating', 'comment', 'reviewer'];
    if (reviewType === 'product') {
      requiredFields.push('productId', 'storeId');
    } else {
      requiredFields.push('storeId');
    }

    const missingFields = requiredFields.filter(field => !reviewData[field]);
    if (missingFields.length > 0) {
      return res.status(400).json({ 
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}` 
      });
    }

    // Helper function to create proper Sanity image reference
    const createImageReference = (imageData) => {
      if (!imageData) return null;
      
      // If it's already a Sanity image reference, return as is
      if (imageData._type === 'image' && imageData.asset?._ref) {
        return imageData;
      }
      
      // If it's a string, check if it's a URL or asset ID
      if (typeof imageData === 'string') {
        // Check if it's already an asset ID
        if (/^image-[a-zA-Z0-9]+-\d+x\d+-\w+$/.test(imageData)) {
          return {
            _type: 'image',
            asset: {
              _type: 'reference',
              _ref: imageData
            }
          };
        }
        
        // Try to extract asset ID from URL
        const matches = imageData.match(/images\/[^/]+\/([^?]+)/);
        if (matches) {
          const assetId = matches[1].split('-').slice(0, -2).join('-');
          if (assetId) {
            return {
              _type: 'image',
              asset: {
                _type: 'reference',
                _ref: assetId
              }
            };
          }
        }
      }
      
      console.warn('Invalid profile image format, will be skipped');
      return null;
    };
    
    // Prepare profile image data
    const profileImageData = createImageReference(reviewData.reviewer.profileImage);

    // Prepare review document with proper Sanity references
    const reviewDoc = {
      _type: reviewType === 'store' ? 'miniStoreReview' : 'miniStoreProductReview',
      _id: `review.${uuidv4()}`,
      rating: Number(reviewData.rating),
      title: reviewData.title || '',
      comment: reviewData.comment,
      tags: reviewData.tags || [],
      isApproved: false, // Reviews require approval
      isHelpful: 0,
      reviewer: {
        name: reviewData.reviewer.name,
        email: reviewData.reviewer.email,
        userId: reviewData.reviewer.userId,
        ...(profileImageData && { profileImage: profileImageData })
      },
      store: {
        _type: 'reference',
        _ref: reviewData.storeId,
        _weak: false // Make this a strong reference
      }
    };

    // Add product reference for product reviews
    if (reviewType === 'product') {
      reviewDoc.product = {
        _type: 'reference',
        _ref: reviewData.productId,
        _weak: true
      };
    }

    // Create the review in a transaction
    const transaction = sanityClient.transaction();
    
    // Create the review document
    transaction.create(reviewDoc);
    
    // Then, patch the store to add this review to its reviews array
    transaction.patch(reviewData.storeId, {
      setIfMissing: { reviews: [] },
      insert: {
        after: 'reviews[-1]',
        items: [
          {
            _type: 'reference',
            _ref: reviewDoc._id,
            _key: reviewDoc._id,
            _weak: true
          }
        ]
      }
    });
    
    // If it's a product review, also update the product's reviews
    if (reviewType === 'product') {
      transaction.patch(reviewData.productId, {
        setIfMissing: { reviews: [] },
        insert: {
          after: 'reviews[-1]',
          items: [
            {
              _type: 'reference',
              _ref: reviewDoc._id,
              _key: reviewDoc._id,
              _weak: true
            }
          ]
        }
      });
    }
    
    // Commit the transaction
    const result = await transaction.commit();
    
    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully and is pending approval',
      data: result.results[0] // The created review is the first result
    });
  } catch (error) {
    console.error('Error creating review:', error);
    return handleError(res, error, 'Failed to submit review');
  }
}

async function handlePatch(req, res) {
  try {
    let { id } = req.params;
    const { action, response, storeOwnerId, reviewId } = req.body;

    // Use reviewId from body if not in params (for backward compatibility)
    if (!id && reviewId) {
      id = reviewId;
    }

    if (!id) {
      return res.status(400).json({ 
        success: false,
        error: 'Review ID is required. Please provide it in either URL parameters or request body as reviewId.'
      });
    }

    // Verify the review exists
    const review = await sanityClient.getDocument(id).catch(() => null);
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }

    const transaction = sanityClient.transaction();
    let updateData = {};
    
    if (action === 'approve') {
      // Only admins can approve reviews
      if (req.user?.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'Unauthorized: Only admins can approve reviews'
        });
      }
      updateData.isApproved = true;
      transaction.patch(id, { set: updateData });
      
    } else if (action === 'addResponse') {
      if (!response || !storeOwnerId) {
        return res.status(400).json({
          success: false,
          error: 'Both response and storeOwnerId are required for adding a response'
        });
      }
      
      // Verify the user is the store owner
      if (req.user?.uid !== storeOwnerId) {
        return res.status(403).json({
          success: false,
          error: 'Unauthorized: Only the store owner can respond to reviews'
        });
      }
      
      updateData.storeResponse = {
        _type: 'storeResponse',
        response,
        respondedAt: new Date().toISOString(),
        storeOwnerId
      };
      
      transaction.patch(id, { set: updateData });
      
    } else if (action === 'helpful') {
      // Get current helpful count and increment
      updateData.isHelpful = (review.isHelpful || 0) + 1;
      transaction.patch(id, { set: updateData });
      
    } else {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid action. Must be one of: approve, addResponse, helpful' 
      });
    }

    // Execute the transaction
    const result = await transaction.commit();

    return res.json({
      success: true,
      data: result.results[0] // The updated review is the first result
    });
  } catch (error) {
    console.error('Error updating review:', error);
    return handleError(res, error, 'Failed to update review');
  }
}

async function getReviewStats(req, res) {
  const { targetId, reviewType } = req.query;

  try {
    if (!targetId || !reviewType) {
      return res.status(400).json({
        success: false,
        error: 'targetId and reviewType are required query parameters'
      });
    }

    // First, get the base query for approved reviews
    const baseQuery = `_type == $reviewType && isApproved == true && ${reviewType === 'store' ? 'store._ref == $targetId' : 'product._ref == $targetId'}`;
    
    // Get total count and ratings distribution first
    const statsQuery = `{
      // Get all matching reviews with ratings
      "reviews": *[${baseQuery} && defined(rating) && rating >= 1 && rating <= 5] {
        rating
      },
      // Get total count
      "total": count(*[${baseQuery}]),
      "ratings": {
        "5": count(*[${baseQuery} && rating == 5]),
        "4": count(*[${baseQuery} && rating == 4]),
        "3": count(*[${baseQuery} && rating == 3]),
        "2": count(*[${baseQuery} && rating == 2]),
        "1": count(*[${baseQuery} && rating == 1])
      }
    }`;

    const params = {
      reviewType: reviewType === 'store' ? 'miniStoreReview' : 'miniStoreProductReview',
      targetId
    };

    const result = await sanityClient.fetch(statsQuery, params);
    
    // Calculate average rating
    const ratings = result.reviews.map(r => r.rating);
    const averageRating = ratings.length > 0 
      ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 
      : 0;
    
    // Calculate percentages for each rating
    const totalRatings = Object.values(result.ratings).reduce((sum, count) => sum + count, 0);
    const ratingPercentages = {};
    
    for (const [rating, count] of Object.entries(result.ratings)) {
      ratingPercentages[rating] = totalRatings > 0 ? Math.round((count / totalRatings) * 100) : 0;
    }
    
    return res.json({
      success: true,
      data: {
        total: result.total,
        averageRating,
        ratings: result.ratings,
        ratingPercentages,
        hasReviews: result.total > 0
      }
    });
  } catch (error) {
    console.error('Error fetching review stats:', error);
    return handleError(res, error, 'Failed to fetch review statistics');
  }
}
