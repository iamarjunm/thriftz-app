const express = require('express');
const router = express.Router();
const { sanityClient } = require('../config/sanity');

// Get all roommate listings
router.get('/listings', async (req, res) => {
  try {
    const query = `*[_type == "roommateFinder"] | order(createdAt desc) {
      _id,
      title,
      description,
      accommodationType,
      budget,
      contactInfo,
      isActive,
      createdAt,
      updatedAt,
      postedBy->{
        _id,
        fullName,
        email
      },
      roommatePreferences,
      location,
      images[]{
        asset->{
          url
        }
      }
    }`;
    
    const listings = await sanityClient.fetch(query);
    
    res.json({
      success: true,
      listings: listings
    });
  } catch (error) {
    console.error('Error fetching roommate listings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch roommate listings'
    });
  }
});

// Get roommate finder stats
router.get('/stats', async (req, res) => {
  try {
    const [total, active, apartments, pgHostels] = await Promise.all([
      sanityClient.fetch(`count(*[_type == "roommateFinder"])`),
      sanityClient.fetch(`count(*[_type == "roommateFinder" && isActive == true])`),
      sanityClient.fetch(`count(*[_type == "roommateFinder" && accommodationType == "flat-apartment"])`),
      sanityClient.fetch(`count(*[_type == "roommateFinder" && (accommodationType == "pg" || accommodationType == "college-hostel")])`)
    ]);

    res.json({
      success: true,
      stats: {
        total,
        active,
        apartments,
        pgHostels
      }
    });
  } catch (error) {
    console.error('Error fetching roommate stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch roommate stats'
    });
  }
});

// Update listing status
router.patch('/listings/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const result = await sanityClient
      .patch(id)
      .set({ isActive })
      .commit();

    res.json({
      success: true,
      listing: result
    });
  } catch (error) {
    console.error('Error updating listing status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update listing status'
    });
  }
});

// Delete listing
router.delete('/listings/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await sanityClient.delete(id);

    res.json({
      success: true,
      message: 'Listing deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting listing:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete listing'
    });
  }
});

module.exports = router;
