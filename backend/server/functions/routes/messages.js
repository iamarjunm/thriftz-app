// routes/messages.js
/**
 * Handles fetching messages for a given conversation using MongoDB.
 */

const mongoose = require('mongoose');
const { Message } = require('../utils/chatUtils');

module.exports = () => async (req, res) => {
  const { conversationId } = req.params;
  
  try {
    // ✅ FIX: Convert string conversationId to ObjectId
    let objectId;
    try {
      objectId = new mongoose.Types.ObjectId(conversationId);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid conversation ID format' });
    }

    // ✅ FIX: Query with ObjectId instead of string
    const messages = await Message.find({ conversationId: objectId })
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