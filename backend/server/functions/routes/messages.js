// routes/messages.js
/**
 * Handles fetching messages for a given conversation using MongoDB.
 */

const { Message, Conversation } = require('../utils/chatUtils');

module.exports = () => async (req, res) => {
  const { conversationId } = req.params;
  
  try {
    const authedUid = String(req.user?.uid || '');
    if (!authedUid) return res.status(401).json({ error: 'Authentication required' });

    const conv = await Conversation.findById(String(conversationId)).lean();
    if (!conv) return res.status(404).json({ error: 'Conversation not found' });
    if (!Array.isArray(conv.participants) || !conv.participants.includes(authedUid)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // conversationId is stored as a string in Mongo
    const messages = await Message.find({ conversationId: String(conversationId) })
      .sort({ timestamp: 1 })
      .lean();
    
    console.log(`Found ${messages.length} messages for conversation ${conversationId}`);
    
    // Convert ObjectIds to strings for JSON serialization
    const messagesWithStringIds = messages.map(msg => ({
      ...msg,
      id: msg._id.toString(),
      _id: msg._id.toString(),
      timestamp: msg.timestamp.toISOString(),
    }));
    
    console.log('Messages with string IDs:', messagesWithStringIds);
    
    // ✅ Add cache-control headers
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    
    res.json(messagesWithStringIds);
  } catch (err) {
    console.error('Error fetching messages:', err);
    res.status(500).json({ error: 'Failed to fetch messages', details: err.message });
  }
};  