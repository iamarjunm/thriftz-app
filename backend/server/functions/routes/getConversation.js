// routes/getConversation.js
/**
 * Handles fetching a single conversation by ID using MongoDB.
 */

const { Conversation } = require('../utils/chatUtils');

module.exports = () => async (req, res) => {
  const { conversationId } = req.params;
  
  try {
    const authedUid = String(req.user?.uid || '');
    if (!authedUid) return res.status(401).json({ error: 'Authentication required' });

    const conversation = await Conversation.findById(String(conversationId)).lean();
    
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    if (!Array.isArray(conversation.participants) || !conversation.participants.includes(authedUid)) {
      return res.status(403).json({ error: 'Forbidden' });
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
