const { sanityClient } = require('../config/sanity');
const { Conversation, Message } = require('../utils/chatUtils');

module.exports = () => async (req, res) => {
  const { conversationId } = req.params;
  
  if (!conversationId) {
    return res.status(400).json({ error: 'Conversation ID is required' });
  }

  try {
    // Delete conversation from MongoDB
    const deletedConversation = await Conversation.findByIdAndDelete(conversationId);
    
    if (!deletedConversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Delete all messages associated with this conversation
    await Message.deleteMany({ conversationId });

    res.json({ 
      success: true, 
      message: 'Conversation and all associated messages deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({ error: 'Failed to delete conversation' });
  }
};
