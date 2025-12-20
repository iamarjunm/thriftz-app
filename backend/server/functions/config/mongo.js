const mongoose = require('mongoose');

const connectMongo = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.log('MongoDB URI not provided, skipping MongoDB connection');
      return false;
    }
    
    console.log('Attempting to connect to MongoDB...');
    console.log('MongoDB URI:', process.env.MONGO_URI ? 'Present' : 'Missing');
    
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    });
    console.log('MongoDB connected successfully');
    
    // Test the connection
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Available collections:', collections.map(c => c.name));
    
    return true;
  } catch (err) {
    console.error('MongoDB connection error:', err);
    console.log('Please check your MongoDB URI and IP whitelist settings');
    console.log('Continuing without MongoDB connection - chat features will be limited');
    return false;
  }
};

module.exports = { connectMongo }; 