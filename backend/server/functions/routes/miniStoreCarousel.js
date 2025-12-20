const express = require('express');
const router = express.Router();
const { sanityClient } = require('../config/sanity');

// Get all mini store carousels
router.get('/carousels', async (req, res) => {
  try {
    const query = `*[_type == "miniStoreCarousel"] | order(_createdAt desc) {
      _id,
      bgImage{
        asset->{
          url
        }
      },
      icon,
      h1,
      h2,
      h3,
      button1Text,
      button1Link,
      button2Text,
      button2Link,
      _createdAt,
      _updatedAt
    }`;
    
    const carousels = await sanityClient.fetch(query);
    
    res.json({
      success: true,
      carousels: carousels
    });
  } catch (error) {
    console.error('Error fetching mini store carousels:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch mini store carousels'
    });
  }
});

// Get mini store carousel stats
router.get('/stats', async (req, res) => {
  try {
    const total = await sanityClient.fetch(`count(*[_type == "miniStoreCarousel"])`);

    res.json({
      success: true,
      stats: {
        total
      }
    });
  } catch (error) {
    console.error('Error fetching carousel stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch carousel stats'
    });
  }
});

// Create new carousel
router.post('/carousels', async (req, res) => {
  try {
    const carouselData = req.body;
    
    const result = await sanityClient.create({
      _type: 'miniStoreCarousel',
      ...carouselData
    });

    res.json({
      success: true,
      carousel: result
    });
  } catch (error) {
    console.error('Error creating carousel:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create carousel'
    });
  }
});

// Update carousel
router.patch('/carousels/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const result = await sanityClient
      .patch(id)
      .set(updateData)
      .commit();

    res.json({
      success: true,
      carousel: result
    });
  } catch (error) {
    console.error('Error updating carousel:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update carousel'
    });
  }
});

// Delete carousel
router.delete('/carousels/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await sanityClient.delete(id);

    res.json({
      success: true,
      message: 'Carousel deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting carousel:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete carousel'
    });
  }
});

module.exports = router;
