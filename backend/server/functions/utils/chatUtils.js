// utils/chatUtils.js
/**
 * Utility functions related to chat operations using MongoDB.
 */

const mongoose = require('mongoose');

// Conversation Schema
const conversationSchema = new mongoose.Schema({
  participants: [{ type: String, required: true }], // user IDs (from Sanity or Auth)
  productId: { type: String }, // Sanity product ID (optional for requests)
  requestId: { type: String }, // Sanity request ID (optional for products)
  type: { type: String, enum: ['product', 'request', 'roommate', 'borrow'], default: 'product' },
  lastMessage: { type: String, default: '' },
  lastUpdated: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

// Message Schema
const messageSchema = new mongoose.Schema({
  conversationId: { type: String, required: true }, // Store as string, not ObjectId reference
  senderId: { type: String, required: true },
  receiverId: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
  timestamp: { type: Date, default: Date.now },
  type: { type: String, enum: ['product', 'request', 'roommate', 'borrow'], default: 'product' },
  productId: { type: String },
  requestId: { type: String },
});

// Create indexes for better performance
conversationSchema.index({ participants: 1 });
conversationSchema.index({ lastUpdated: -1 });
messageSchema.index({ conversationId: 1, timestamp: -1 });
messageSchema.index({ senderId: 1 });
messageSchema.index({ receiverId: 1 });

const Conversation = mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);
const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);

/**
 * Generates a consistent conversation ID based on sender, receiver, and item ID.
 * @param {string} senderId
 * @param {string} receiverId
 * @param {string} itemId - productId or requestId
 * @returns {string} The generated conversation ID.
 */
const getConversationId = (senderId, receiverId, itemId) => {
  // Sort participants to ensure consistent ID regardless of sender/receiver order
  return `${[senderId, receiverId].sort().join("_")}_${itemId}`;
};

module.exports = {
  getConversationId,
  Conversation,
  Message,
};