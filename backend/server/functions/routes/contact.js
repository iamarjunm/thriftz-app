const express = require('express');
const router = express.Router();
const { createClient } = require('@sanity/client');

const sanityClient = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  token: process.env.SANITY_TOKEN,
  apiVersion: '2023-05-03',
  useCdn: false
});

// Submit contact form
router.post('/submit', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }

    if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    // Create contact form submission in Sanity
    const contactSubmission = await sanityClient.create({
      _type: 'contactForm',
      name,
      email,
      subject: subject || '',
      message,
      status: 'new',
      priority: 'medium',
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    res.json({ 
      success: true, 
      message: 'Contact form submitted successfully',
      id: contactSubmission._id 
    });

  } catch (error) {
    console.error('Error submitting contact form:', error);
    res.status(500).json({ error: 'Failed to submit contact form' });
  }
});

// Get all contact form submissions (for admin)
router.get('/submissions', async (req, res) => {
  try {
    const submissions = await sanityClient.fetch(`
      *[_type == "contactForm"] | order(submittedAt desc) {
        _id,
        name,
        email,
        subject,
        message,
        status,
        priority,
        adminNotes,
        repliedAt,
        repliedBy,
        submittedAt,
        updatedAt
      }
    `);

    res.json(submissions);
  } catch (error) {
    console.error('Error fetching contact submissions:', error);
    res.status(500).json({ error: 'Failed to fetch contact submissions' });
  }
});

// Get contact form statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = await sanityClient.fetch(`
      {
        "total": count(*[_type == "contactForm"]),
        "new": count(*[_type == "contactForm" && status == "new"]),
        "in_progress": count(*[_type == "contactForm" && status == "in_progress"]),
        "replied": count(*[_type == "contactForm" && status == "replied"]),
        "resolved": count(*[_type == "contactForm" && status == "resolved"]),
        "closed": count(*[_type == "contactForm" && status == "closed"]),
        "urgent": count(*[_type == "contactForm" && priority == "urgent"]),
        "high": count(*[_type == "contactForm" && priority == "high"])
      }
    `);

    res.json(stats);
  } catch (error) {
    console.error('Error fetching contact stats:', error);
    res.status(500).json({ error: 'Failed to fetch contact statistics' });
  }
});

// Update contact form submission status
router.patch('/submissions/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes, repliedBy } = req.body;

    const updateData = {
      status,
      updatedAt: new Date().toISOString()
    };

    if (adminNotes !== undefined) {
      updateData.adminNotes = adminNotes;
    }

    if (status === 'replied' && repliedBy) {
      updateData.repliedAt = new Date().toISOString();
      updateData.repliedBy = repliedBy;
    }

    await sanityClient.patch(id).set(updateData).commit();

    res.json({ success: true, message: 'Contact submission updated successfully' });
  } catch (error) {
    console.error('Error updating contact submission:', error);
    res.status(500).json({ error: 'Failed to update contact submission' });
  }
});

// Get single contact form submission
router.get('/submissions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const submission = await sanityClient.fetch(`
      *[_type == "contactForm" && _id == $id][0] {
        _id,
        name,
        email,
        subject,
        message,
        status,
        priority,
        adminNotes,
        repliedAt,
        repliedBy,
        submittedAt,
        updatedAt
      }
    `, { id });

    if (!submission) {
      return res.status(404).json({ error: 'Contact submission not found' });
    }

    res.json(submission);
  } catch (error) {
    console.error('Error fetching contact submission:', error);
    res.status(500).json({ error: 'Failed to fetch contact submission' });
  }
});

module.exports = router;
