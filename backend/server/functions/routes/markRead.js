// routes/markRead.js
/**
 * Handles marking messages within a conversation as read.
 */

const { Message, Conversation } = require('../utils/chatUtils');

module.exports = () => async (req, res) => {
  const { conversationId } = req.params;

  const { userId } = req.body;
  if (!conversationId || !userId) {
    return res.status(400).json({ error: 'conversationId and userId are required' });
  }

  const authedUid = String(req.user?.uid || '');
  if (!authedUid) return res.status(401).json({ error: 'Authentication required' });
  if (String(userId) !== authedUid) return res.status(403).json({ error: 'Forbidden' });
  
  try {
    const conv = await Conversation.findById(String(conversationId)).lean();
    if (!conv) return res.status(404).json({ error: 'Conversation not found' });
    if (!Array.isArray(conv.participants) || !conv.participants.includes(authedUid)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await Message.updateMany(
      { conversationId: String(conversationId), receiverId: userId, status: { $ne: 'read' } },
      { $set: { status: 'read' } }
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Error marking messages as read:', err);
    res.status(500).json({ error: 'Failed to mark messages as read', details: err.message });
  }
};