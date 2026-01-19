// routes/sendMessages.js
/**
 * Handles the /send-message route using MongoDB.
 */

const mongoose = require('mongoose');
const { Message, Conversation } = require('../utils/chatUtils');

module.exports = () => async (req, res) => {
  const { senderId, receiverId, message, conversationId, type = 'product', productId, requestId } = req.body;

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
    // Convert string conversationId to ObjectId
    let objectId;
    try {
      objectId = new mongoose.Types.ObjectId(conversationId);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid conversation ID format' });
    }

    // Create message data
    const messageData = {
      conversationId: objectId,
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
    await Conversation.findByIdAndUpdate(objectId, {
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