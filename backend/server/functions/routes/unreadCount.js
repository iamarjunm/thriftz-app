// routes/unreadCount.js
/**
 * Handles fetching unread message counts for a user across all conversations using MongoDB.
 */

const { Message } = require('../utils/chatUtils');

module.exports = () => async (req, res) => {
  const { userId } = req.params;
  try {
    // Find all unread messages for the user
    const unreadMessages = await Message.find({ receiverId: userId, status: { $ne: 'read' } });
    const totalUnread = unreadMessages.length;
    // Count per conversation
    const conversations = {};
    unreadMessages.forEach(msg => {
      if (!conversations[msg.conversationId]) {
        conversations[msg.conversationId] = 0;
      }
      conversations[msg.conversationId]++;
    });
    res.json({ totalUnread, conversations });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch unread count', details: err.message });
  }
};