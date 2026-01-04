// routes/sendMessages.js
/**
 * Handles the /send-message route using MongoDB.
 */

const { Message, Conversation } = require('../utils/chatUtils');

module.exports = () => async (req, res) => {
  const { senderId, receiverId, message, conversationId, type = 'product', productId, requestId } = req.body;

  const authedUid = String(req.user?.uid || '');
  if (!authedUid) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (String(senderId) !== authedUid) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  // Validate required fields
  const missing = [];
  if (!senderId) missing.push("senderId");
  if (!receiverId) missing.push("receiverId");
  if (!message) missing.push("message");
  if (!conversationId) missing.push("conversationId");

  if (missing.length > 0) {
    console.warn("Missing required fields for /send-message:", { missing, body: req.body });
    return res.status(400).json({
      error: "Missing required fields",
      missing,
    });
  }

  try {
    const conv = await Conversation.findById(String(conversationId)).lean();
    if (!conv) return res.status(404).json({ error: 'Conversation not found' });
    if (!Array.isArray(conv.participants) || !conv.participants.includes(authedUid)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Create message data
    const messageData = {
      conversationId: String(conversationId),
      senderId,
      receiverId,
      message,
      status: "sent",
      type: type,
      timestamp: new Date(),
    };

    // Set the appropriate ID field
    if (productId) {
      messageData.productId = productId;
    } else if (requestId) {
      messageData.requestId = requestId;
    }

    // Save message to MongoDB
    const newMessage = await Message.create(messageData);

    // Update conversation metadata
    await Conversation.findByIdAndUpdate(String(conversationId), {
      lastMessage: message,
      lastUpdated: new Date(),
    });

    const messageWithId = {
      id: newMessage._id.toString(),
      ...newMessage.toObject(),
      _id: newMessage._id.toString(),
      timestamp: newMessage.timestamp.toISOString(),
    };

    console.log(`Message saved successfully for conversation ${conversationId}`);

    res.status(200).json({
      success: true,
      message: "Message sent successfully",
      conversationId,
      message: messageWithId,
    });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({
      error: "Failed to send message",
      details: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};