// routes/createConversation.js
/**
 * Handles the /create-conversation route using MongoDB.
 */

// const logger = require("firebase-functions/logger"); // Replaced with console for standalone server
const { Conversation } = require('../utils/chatUtils');

module.exports = (io) => async (req, res) => {
  const { participants, productId, requestId, type = 'product' } = req.body;

  const authedUid = String(req.user?.uid || '');
  if (!authedUid) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  // Basic validation for participants and one of productId/requestId
  if (!participants || participants.length < 2 || (!productId && !requestId)) {
    console.warn("Invalid request for /create-conversation", { body: req.body });
    return res.status(400).json({
      error: "Missing required fields or invalid participants array",
      details: "Need at least two participants and either productId or requestId",
    });
  }

  if (!participants.map(String).includes(authedUid)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    // Ensure participants are sorted for consistent conversation ID
    const sortedParticipants = participants.sort();
    
    // Create conversation data
    const conversationData = {
      participants: sortedParticipants,
      type: type,
      lastUpdated: new Date(),
      createdAt: new Date(),
    };

    // Set the appropriate ID field
    if (productId) {
      conversationData.productId = productId;
    } else {
      conversationData.requestId = requestId;
    }

    // Find existing conversation or create new one
    let conversation = await Conversation.findOne({
      participants: { $all: sortedParticipants, $size: sortedParticipants.length },
      $or: [
        { productId: productId || null },
        { requestId: requestId || null }
      ]
    });

    if (!conversation) {
      console.log('Creating new conversation with data:', conversationData);
      conversation = await Conversation.create(conversationData);
      console.log('New conversation created:', conversation);
    } else {
      console.log('Found existing conversation:', conversation);
    }

    console.log(`Conversation ${conversation._id} created/found successfully.`, { 
      conversationId: conversation._id, 
      type: conversation.type,
      participants: conversation.participants
    });
    
    // Emit socket event to both participants to notify them of new/existing conversation
    if (io) {
      const conversationData = {
        conversationId: String(conversation._id),
        productId: conversation.productId,
        requestId: conversation.requestId,
        type: conversation.type,
        lastUpdated: conversation.lastUpdated.toISOString(),
      };
      
      // Notify both participants
      sortedParticipants.forEach(participantId => {
        io.to(`user:${participantId}`).emit('new-conversation', conversationData);
        io.to(`user:${participantId}`).emit('conversation-updated', conversationData);
      });
      console.log('Emitted new-conversation and conversation-updated events to participants');
    }
    
    res.status(200).json({
      success: true,
      conversationId: conversation._id,
      type: conversation.type,
    });
  } catch (error) {
    console.error("Error creating conversation:", error);
    res.status(500).json({
      error: "Failed to create conversation",
      details: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};