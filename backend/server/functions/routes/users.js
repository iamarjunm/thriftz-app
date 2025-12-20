const { sanityClient } = require('../config/sanity');

module.exports = (app) => {
  // GET user profile
  app.get('/:userId', async (req, res) => {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    try {
      // Set cache headers for better performance
      res.set({
        'Cache-Control': 'public, max-age=300', // 5 minutes
        'ETag': `user-${userId}-${Date.now()}`
      });

      // Fetch complete user profile from Sanity with optimized query
      const userProfile = await sanityClient.fetch(`
        *[_type == "userProfile" && uid == $uid][0]{
          _id,
          uid,
          fullName,
          email,
          phone,
          bio,
          socialLinks,
          profileImage,
          joinedDate,
          monthlyListingsUsed,
          monthlyProductAdsUsed,
          lastListingReset,
          extraListingsPurchased,
          extraAdsPurchased,
          isAnonymous,
          currentSubscription->{
            _id,
            status,
            startDate,
            endDate,
            plan->{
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
      `, { uid: userId });

      if (!userProfile) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(userProfile);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      res.status(500).json({ error: 'Failed to fetch user profile' });
    }
  });

  // PATCH update user profile
  app.patch('/:userId', async (req, res) => {
    const { userId } = req.params;
    const updateData = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    if (!updateData || Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: 'No update data provided' });
    }

    // Only allow specific fields to be updated
    const allowedFields = ['fullName', 'email', 'phone', 'bio', 'socialLinks'];
    const validUpdate = {};
    
    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key)) {
        validUpdate[key] = updateData[key];
      }
    });

    if (Object.keys(validUpdate).length === 0) {
      return res.status(400).json({ 
        error: 'No valid fields provided for update',
        allowedFields
      });
    }

    try {
      // First get the user's document ID from Sanity
      const user = await sanityClient.fetch(
        `*[_type == "userProfile" && uid == $uid][0]{ _id }`,
        { uid: userId }
      );

      if (!user?._id) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Update the user profile in Sanity
      const updatedUser = await sanityClient
        .patch(user._id)
        .set(validUpdate)
        .commit();

      res.json({
        success: true,
        message: 'Profile updated successfully',
        user: updatedUser
      });
    } catch (error) {
      console.error('Error updating user profile:', error);
      res.status(500).json({ 
        error: 'Failed to update user profile',
        details: error.message 
      });
    }
  });
};

