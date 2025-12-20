const express = require('express');
const router = express.Router();
const { sanityClient } = require('../config/sanity');

// Get all product requests
router.get('/requests', async (req, res) => {
  try {
    const query = `*[_type == "requestProduct"] | order(createdAt desc) {
      _id,
      title,
      description,
      category,
      requestType,
      priceRange,
      condition,
      isActive,
      createdAt,
      updatedAt,
      requestedBy->{
        _id,
        fullName,
        email
      },
      productAge,
      tags,
      location,
      images[]{
        asset->{
          url
        }
      }
    }`;
    
    const requests = await sanityClient.fetch(query);
    
    res.json({
      success: true,
      requests: requests
    });
  } catch (error) {
    console.error('Error fetching product requests:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch product requests'
    });
  }
});

// Get product request stats
router.get('/stats', async (req, res) => {
  try {
    const [total, active, buyRequests, rentRequests] = await Promise.all([
      sanityClient.fetch(`count(*[_type == "requestProduct"])`),
      sanityClient.fetch(`count(*[_type == "requestProduct" && isActive == true])`),
      sanityClient.fetch(`count(*[_type == "requestProduct" && requestType == "buy"])`),
      sanityClient.fetch(`count(*[_type == "requestProduct" && requestType == "rent"])`)
    ]);

    res.json({
      success: true,
      stats: {
        total,
        active,
        buyRequests,
        rentRequests
      }
    });
  } catch (error) {
    console.error('Error fetching request stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch request stats'
    });
  }
});

// Update request status
router.patch('/requests/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const result = await sanityClient
      .patch(id)
      .set({ isActive })
      .commit();

    res.json({
      success: true,
      request: result
    });
  } catch (error) {
    console.error('Error updating request status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update request status'
    });
  }
});

// Delete request
router.delete('/requests/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await sanityClient.delete(id);

    res.json({
      success: true,
      message: 'Request deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting request:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete request'
    });
  }
});

module.exports = router;
