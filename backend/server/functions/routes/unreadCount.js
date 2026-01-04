// routes/unreadCount.js
/**
 * Handles fetching unread message counts for a user across all conversations using MongoDB.
 */

const { Message } = require('../utils/chatUtils');

module.exports = () => async (req, res) => {
  const { userId } = req.params;
  const authedUid = String(req.user?.uid || '');
  if (!authedUid || String(userId) !== authedUid) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  try {
    // Find all unread messages for the user
    const unreadMessages = await Message.find({ receiverId: userId, status: { $ne: 'read' } });

    const totalUnread = unreadMessages.length;
    // Count per conversation
    const conversations = {};
    unreadMessages.forEach(msg => {
      const key = String(msg.conversationId);
      if (!conversations[key]) {
        conversations[key] = 0;
      }
      conversations[key]++;
    });
    res.json({ totalUnread, conversations });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch unread count', details: err.message });
  }
};