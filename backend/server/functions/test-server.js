// test-server.js - Simple test to check server functionality
console.log('🧪 Running backend tests...');

const path = require('path');
// Load environment variables from backend directory (Docker context)
require("dotenv").config({ path: path.join(__dirname, '../../.env') });

const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test Firebase config loading (without initialization)
try {
  const firebaseConfig = require("./config/firebase");
  console.log('✅ Firebase config loaded successfully (backend disabled)');
} catch (error) {
  console.log('❌ Firebase config error:', error.message);
}

// Test environment variables - only checking essential variables from staging/.env
const requiredEnvVars = [
  'MONGO_URI',
  'RAZORPAY_KEY_ID', 
  'RAZORPAY_KEY_SECRET',
  'SANITY_PROJECT_ID',
  'SANITY_TOKEN'
];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
if (missingEnvVars.length > 0) {
  console.log('❌ Missing environment variables:', missingEnvVars.join(', '));
} else {
  console.log('✅ All required environment variables are present');
}

// Test basic server functionality
app.get("/test", (req, res) => {
  res.json({ 
    message: "Backend test server is running!", 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Test environment endpoint
app.get("/test-env", (req, res) => {
  const envVars = {
    NODE_ENV: process.env.NODE_ENV ? '✅ Set' : '❌ Missing',
    PORT: process.env.PORT ? '✅ Set' : '❌ Missing',
    MONGO_URI: process.env.MONGO_URI ? '✅ Set' : '❌ Missing',
    SANITY_PROJECT_ID: process.env.SANITY_PROJECT_ID ? '✅ Set' : '❌ Missing',
    SANITY_TOKEN: process.env.SANITY_TOKEN ? '✅ Set' : '❌ Missing',
  };
  
  res.json({
    message: "Environment variables check",
    variables: envVars
  });
});

console.log('Backend tests completed');

module.exports = app;
