const express = require('express');
const router = express.Router();
const { sanityClient } = require('../config/sanity');

// Get all mini store banners
router.get('/banners', async (req, res) => {
  try {
    const query = `*[_type == "miniStoreBanner"] | order(_createdAt desc) {
      _id,
      promotionText,
      buttonText,
      buttonLink,
      _createdAt,
      _updatedAt
    }`;
    
    const banners = await sanityClient.fetch(query);
    
    res.json({
      success: true,
      banners: banners
    });
  } catch (error) {
    console.error('Error fetching mini store banners:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch mini store banners'
    });
  }
});

// Get mini store banner stats
router.get('/stats', async (req, res) => {
  try {
    const total = await sanityClient.fetch(`count(*[_type == "miniStoreBanner"])`);

    res.json({
      success: true,
      stats: {
        total
      }
    });
  } catch (error) {
    console.error('Error fetching banner stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch banner stats'
    });
  }
});

// Create new banner
router.post('/banners', async (req, res) => {
  try {
    const bannerData = req.body;
    
    const result = await sanityClient.create({
      _type: 'miniStoreBanner',
      ...bannerData
    });

    res.json({
      success: true,
      banner: result
    });
  } catch (error) {
    console.error('Error creating banner:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create banner'
    });
  }
});

// Update banner
router.patch('/banners/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const result = await sanityClient
      .patch(id)
      .set(updateData)
      .commit();

    res.json({
      success: true,
      banner: result
    });
  } catch (error) {
    console.error('Error updating banner:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update banner'
    });
  }
});

// Delete banner
router.delete('/banners/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await sanityClient.delete(id);

    res.json({
      success: true,
      message: 'Banner deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting banner:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete banner'
    });
  }
});

module.exports = router;
