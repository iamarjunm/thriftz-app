const express = require('express');
const router = express.Router();
const { sanityClient } = require('../config/sanity');

// Get all ad content
router.get('/content', async (req, res) => {
  try {
    const query = `*[_type == "adContent"] | order(createdAt desc) {
      _id,
      title,
      description,
      type,
      position,
      isActive,
      startDate,
      endDate,
      createdAt,
      updatedAt,
      image{
        asset->{
          url
        }
      },
      linkUrl
    }`;
    
    const ads = await sanityClient.fetch(query);
    
    res.json({
      success: true,
      ads: ads
    });
  } catch (error) {
    console.error('Error fetching ad content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch ad content'
    });
  }
});

// Get ad positions
router.get('/positions', async (req, res) => {
  try {
    const query = `*[_type == "adPosition"] | order(name asc) {
      _id,
      name,
      description,
      dimensions,
      isActive
    }`;
    
    const positions = await sanityClient.fetch(query);
    
    res.json({
      success: true,
      positions: positions
    });
  } catch (error) {
    console.error('Error fetching ad positions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch ad positions'
    });
  }
});

// Get ads stats
router.get('/stats', async (req, res) => {
  try {
    const [totalAds, activeAds, totalPositions, bannerAds] = await Promise.all([
      sanityClient.fetch(`count(*[_type == "adContent"])`),
      sanityClient.fetch(`count(*[_type == "adContent" && isActive == true])`),
      sanityClient.fetch(`count(*[_type == "adPosition"])`),
      sanityClient.fetch(`count(*[_type == "adContent" && type == "banner"])`)
    ]);

    res.json({
      success: true,
      stats: {
        totalAds,
        activeAds,
        totalPositions,
        bannerAds
      }
    });
  } catch (error) {
    console.error('Error fetching ad stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch ad stats'
    });
  }
});

// Create new ad content
router.post('/content', async (req, res) => {
  try {
    const adData = req.body;
    
    const result = await sanityClient.create({
      _type: 'adContent',
      ...adData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    res.json({
      success: true,
      ad: result
    });
  } catch (error) {
    console.error('Error creating ad content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create ad content'
    });
  }
});

// Update ad content
router.patch('/content/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const result = await sanityClient
      .patch(id)
      .set({
        ...updateData,
        updatedAt: new Date().toISOString()
      })
      .commit();

    res.json({
      success: true,
      ad: result
    });
  } catch (error) {
    console.error('Error updating ad content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update ad content'
    });
  }
});

// Update ad status
router.patch('/content/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const result = await sanityClient
      .patch(id)
      .set({ 
        isActive,
        updatedAt: new Date().toISOString()
      })
      .commit();

    res.json({
      success: true,
      ad: result
    });
  } catch (error) {
    console.error('Error updating ad status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update ad status'
    });
  }
});

// Delete ad content
router.delete('/content/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await sanityClient.delete(id);

    res.json({
      success: true,
      message: 'Ad content deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting ad content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete ad content'
    });
  }
});

module.exports = router;
