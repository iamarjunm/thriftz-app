// routes/getConversation.js
/**
 * Handles fetching a single conversation by ID using MongoDB.
 */

const mongoose = require('mongoose');
const { Conversation } = require('../utils/chatUtils');

module.exports = () => async (req, res) => {
  const { conversationId } = req.params;
  
  try {
    // Convert string conversationId to ObjectId
    let objectId;
    try {
      objectId = new mongoose.Types.ObjectId(conversationId);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid conversation ID format' });
    }
    
    const conversation = await Conversation.findById(objectId).lean();
    
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    console.log(`Found conversation ${conversationId} with participants:`, conversation.participants);
    
    // Convert ObjectId to string for JSON serialization
    const conversationWithStringId = {
      ...conversation,
      _id: conversation._id.toString(),
      createdAt: conversation.createdAt.toISOString(),
      lastUpdated: conversation.lastUpdated.toISOString(),
    };
    
    res.json(conversationWithStringId);
  } catch (err) {
    console.error('Error fetching conversation:', err);
    res.status(500).json({ error: 'Failed to fetch conversation', details: err.message });
  }
};
