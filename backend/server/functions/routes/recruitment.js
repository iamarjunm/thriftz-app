const express = require('express');
const { createClient } = require('@sanity/client');
const router = express.Router();

const sanityClient = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  token: process.env.SANITY_TOKEN,
  apiVersion: '2023-05-03',
  useCdn: false
});

// Get recruitment settings and open positions
router.get('/settings', async (req, res) => {
  try {
    const settings = await sanityClient.fetch(`
      *[_type == "recruitment"][0] {
        _id,
        isRecruitmentActive,
        globalDeadline,
        positions[] {
          _key,
          positionType,
          isOpen,
          applicationDeadline,
          department,
          description,
          requirements,
          duration,
          stipend
        },
        formSettings {
          formMessage,
          successMessage,
          closedMessage
        }
      }
    `);

    if (!settings) {
      return res.status(404).json({ 
        success: false, 
        error: 'Recruitment settings not found' 
      });
    }

    res.json({
      success: true,
      ...settings
    });
  } catch (error) {
    console.error('❌ Error fetching recruitment settings:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch recruitment settings',
      details: error.message 
    });
  }
});

// Test endpoint to verify recruitment system
router.get('/test', async (req, res) => {
  try {
    // Test Sanity connection
    const testQuery = await sanityClient.fetch('count(*[_type == "recruitmentApplication"])');
    
    res.json({
      success: true,
      message: 'Recruitment system is working',
      sanityConnection: 'OK',
      applicationCount: testQuery
    });
  } catch (error) {
    console.error('❌ Recruitment test failed:', error);
    res.status(500).json({
      success: false,
      error: 'Recruitment system test failed',
      details: error.message
    });
  }
});

// Submit a new recruitment application
router.post('/submit', async (req, res) => {
  try {
    const applicationData = req.body;
    
    console.log('📝 New recruitment application received:', {
      type: applicationData.applicationType,
      position: applicationData.position,
      name: applicationData.personalInfo?.fullName,
      hasPersonalInfo: !!applicationData.personalInfo,
      personalInfoKeys: applicationData.personalInfo ? Object.keys(applicationData.personalInfo) : []
    });

    // Validate required fields
    if (!applicationData.applicationType || !applicationData.position || !applicationData.personalInfo) {
      return res.status(400).json({ 
        error: 'Missing required fields: applicationType, position, or personalInfo' 
      });
    }

    // Validate personal info required fields
    const requiredPersonalFields = ['fullName', 'email', 'phone', 'college', 'branch', 'yearOfStudy'];
    for (const field of requiredPersonalFields) {
      if (!applicationData.personalInfo[field]) {
        return res.status(400).json({ 
          error: `Missing required personal info field: ${field}` 
        });
      }
    }

    // Validate application type specific fields
    if (applicationData.applicationType === 'intern') {
      const requiredInternFields = ['thriftzExplanation', 'roleExperience', 'futureIdeas'];
      for (const field of requiredInternFields) {
        if (!applicationData[field]) {
          return res.status(400).json({ 
            error: `Missing required intern field: ${field}` 
          });
        }
      }
    } else if (applicationData.applicationType === 'team_lead') {
      const requiredTeamLeadFields = ['spicyQuestions', 'priorityRanking'];
      for (const field of requiredTeamLeadFields) {
        if (!applicationData[field]) {
          return res.status(400).json({ 
            error: `Missing required team lead field: ${field}` 
          });
        }
      }
    }

    // Process and convert data types before saving
    const processedData = { ...applicationData };
    
    // Remove positionTitle as it's not in the schema
    delete processedData.positionTitle;
    
    // Ensure position is a string
    if (processedData.position && typeof processedData.position === 'object') {
      processedData.position = processedData.position._key || '';
    }
    
    // Ensure yearOfStudy is a string
    if (processedData.personalInfo?.yearOfStudy !== undefined) {
      processedData.personalInfo.yearOfStudy = String(processedData.personalInfo.yearOfStudy);
    }
    
    // Convert priority ranking values to numbers
    if (processedData.priorityRanking) {
      Object.keys(processedData.priorityRanking).forEach(key => {
        if (processedData.priorityRanking[key] !== '') {
          processedData.priorityRanking[key] = parseInt(processedData.priorityRanking[key], 10);
        }
      });
    }
    
    // Convert fallback option to boolean
    if (processedData.fallbackOption !== undefined && processedData.fallbackOption !== '') {
      processedData.fallbackOption = processedData.fallbackOption === 'true' || processedData.fallbackOption === true;
    }
    
    // Convert hours per week to number
    if (processedData.availability?.hoursPerWeek !== undefined && processedData.availability.hoursPerWeek !== '') {
      processedData.availability.hoursPerWeek = parseInt(processedData.availability.hoursPerWeek, 10);
    }

    // Create the application in Sanity
    const newApplication = await sanityClient.create({
      _type: 'recruitmentApplication',
      ...processedData,
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'submitted'
    });

    console.log('✅ Application created successfully:', newApplication._id);

    res.json({
      success: true,
      message: 'Application submitted successfully!',
      applicationId: newApplication._id
    });

  } catch (error) {
    console.error('❌ Error submitting application:', error);
    res.status(500).json({ 
      error: 'Failed to submit application',
      details: error.message 
    });
  }
});

// Get all applications (for admin)
router.get('/applications', async (req, res) => {
  try {
    const { status, type, position } = req.query;
    
    let query = `*[_type == "recruitmentApplication"]`;
    const params = {};
    
    // Add filters
    if (status) {
      query += ` && status == $status`;
      params.status = status;
    }
    
    if (type) {
      query += ` && applicationType == $type`;
      params.type = type;
    }
    
    if (position) {
      query += ` && position == $position`;
      params.position = position;
    }
    
    query += ` | order(submittedAt desc) {
      _id,
      applicationType,
      position,
      personalInfo,
      status,
      submittedAt,
      updatedAt,
      motivation,
      experience,
      thriftzExplanation,
      roleExperience,
      futureIdeas,
      spicyQuestions,
      priorityRanking,
      availability,
      preferences
    }`;

    const applications = await sanityClient.fetch(query, params);
    
    console.log(`✅ Fetched ${applications.length} applications`);
    res.json({
      success: true,
      applications: applications
    });

  } catch (error) {
    console.error('❌ Error fetching applications:', error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// Get application statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = await sanityClient.fetch(`
      {
        "total": count(*[_type == "recruitmentApplication"]),
        "interns": count(*[_type == "recruitmentApplication" && applicationType == "intern"]),
        "teamLeads": count(*[_type == "recruitmentApplication" && applicationType == "team_lead"]),
        "byStatus": {
          "submitted": count(*[_type == "recruitmentApplication" && status == "submitted"]),
          "under_review": count(*[_type == "recruitmentApplication" && status == "under_review"]),
          "shortlisted": count(*[_type == "recruitmentApplication" && status == "shortlisted"]),
          "selected": count(*[_type == "recruitmentApplication" && status == "selected"]),
          "rejected": count(*[_type == "recruitmentApplication" && status == "rejected"])
        },
        "byPosition": {
          "web_developer_intern": count(*[_type == "recruitmentApplication" && position == "web_developer_intern"]),
          "graphic_designer_intern": count(*[_type == "recruitmentApplication" && position == "graphic_designer_intern"]),
          "marketing_intern": count(*[_type == "recruitmentApplication" && position == "marketing_intern"]),
          "outreach_intern": count(*[_type == "recruitmentApplication" && position == "outreach_intern"]),
          "business_development_intern": count(*[_type == "recruitmentApplication" && position == "business_development_intern"]),
          "community_intern": count(*[_type == "recruitmentApplication" && position == "community_intern"]),
          "hr_intern": count(*[_type == "recruitmentApplication" && position == "hr_intern"])
        }
      }
    `);

    res.json({
      success: true,
      stats: stats
    });

  } catch (error) {
    console.error('❌ Error fetching recruitment stats:', error);
    res.status(500).json({ error: 'Failed to fetch recruitment statistics' });
  }
});

// Update application status (for admin)
router.patch('/applications/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, interviewNotes } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const updateData = {
      status,
      updatedAt: new Date().toISOString()
    };

    if (interviewNotes) {
      updateData.interviewNotes = interviewNotes;
    }

    const updatedApplication = await sanityClient.patch(id).set(updateData).commit();

    console.log(`✅ Application ${id} status updated to: ${status}`);

    res.json({
      success: true,
      message: 'Application status updated successfully',
      application: updatedApplication
    });

  } catch (error) {
    console.error('❌ Error updating application status:', error);
    res.status(500).json({ error: 'Failed to update application status' });
  }
});

// Get a specific application
router.get('/applications/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const application = await sanityClient.fetch(`
      *[_type == "recruitmentApplication" && _id == $id][0] {
        _id,
        applicationType,
        position,
        personalInfo,
        resumeLink,
        experience,
        motivation,
        thriftzExplanation,
        roleExperience,
        futureIdeas,
        spicyQuestions,
        availability,
        preferences,
        priorityRanking,
        fallbackOption,
        additionalInfo,
        status,
        interviewNotes,
        submittedAt,
        updatedAt
      }
    `, { id });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    res.json({
      success: true,
      application: application
    });

  } catch (error) {
    console.error('❌ Error fetching application:', error);
    res.status(500).json({ error: 'Failed to fetch application' });
  }
});

// Delete an application
router.delete('/applications/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if application exists
    const existingApplication = await sanityClient.fetch(`
      *[_type == "recruitmentApplication" && _id == $id][0] {
        _id,
        personalInfo
      }
    `, { id });

    if (!existingApplication) {
      return res.status(404).json({ error: 'Application not found' });
    }

    // Delete the application
    await sanityClient.delete(id);

    console.log(`🗑️ Application ${id} deleted successfully`);

    res.json({
      success: true,
      message: 'Application deleted successfully',
      deletedApplicationId: id
    });

  } catch (error) {
    console.error('❌ Error deleting application:', error);
    res.status(500).json({ error: 'Failed to delete application' });
  }
});

module.exports = router;
