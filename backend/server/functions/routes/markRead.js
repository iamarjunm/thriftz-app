// routes/markRead.js
/**
 * Handles marking messages within a conversation as read.
 */

const mongoose = require('mongoose');
const { Message } = require('../utils/chatUtils');

module.exports = () => async (req, res) => {
  const { conversationId } = req.params;
  const { userId } = req.body;
  if (!conversationId || !userId) {
    return res.status(400).json({ error: 'conversationId and userId are required' });
  }
  
  try {
    // Convert string conversationId to ObjectId
    let objectId;
    try {
      objectId = new mongoose.Types.ObjectId(conversationId);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid conversation ID format' });
    }
    
    await Message.updateMany(
      { conversationId: objectId, receiverId: userId, status: { $ne: 'read' } },
      { $set: { status: 'read' } }
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Error marking messages as read:', err);
    res.status(500).json({ error: 'Failed to mark messages as read', details: err.message });
  }
};