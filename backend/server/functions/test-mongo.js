// test-mongo.js - Test MongoDB connection and basic operations
const mongoose = require('mongoose');
require('dotenv').config();

// Import the models
const { Conversation, Message } = require('./utils/chatUtils');

const testMongoConnection = async () => {
  try {
    console.log('Testing MongoDB connection...');
    
    if (!process.env.MONGO_URI) {
      console.error('MONGO_URI not found in environment variables');
      return;
    }
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB connected successfully');
    
    // Test creating a conversation
    const testConversation = await Conversation.create({
      participants: ['user1', 'user2'],
      productId: 'test-product-123',
      type: 'product',
      lastMessage: 'Hello!',
      lastUpdated: new Date(),
      createdAt: new Date(),
    });
    
    console.log('✅ Test conversation created:', testConversation._id);
    
    // Test creating a message
    const testMessage = await Message.create({
      conversationId: testConversation._id,
      senderId: 'user1',
      receiverId: 'user2',
      message: 'Hello, this is a test message!',
      status: 'sent',
      type: 'product',
      timestamp: new Date(),
      productId: 'test-product-123',
    });
    
    console.log('✅ Test message created:', testMessage._id);
    
    // Test fetching messages
    const messages = await Message.find({ conversationId: testConversation._id });
    console.log('✅ Messages fetched:', messages.length);
    
    // Test fetching conversations
    const conversations = await Conversation.find({ participants: 'user1' });
    console.log('✅ Conversations fetched:', conversations.length);
    
    // Clean up test data
    await Message.deleteOne({ _id: testMessage._id });
    await Conversation.deleteOne({ _id: testConversation._id });
    console.log('✅ Test data cleaned up');
    
    console.log('🎉 All MongoDB tests passed!');
    
  } catch (error) {
    console.error('❌ MongoDB test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
  }
};

testMongoConnection();
