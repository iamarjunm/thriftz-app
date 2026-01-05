// app.js (Express app configuration)
/**
 * Configures and initializes the Express application,
 * setting up middleware and importing routes.
 */

const path = require('path');
// Load environment variables from backend directory (Docker context)
require("dotenv").config({ path: path.join(__dirname, '../../.env') });

// Validate required environment variables
const requiredEnvVars = [
  'NODE_ENV',
  'PORT',
  'MONGO_URI',
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'SANITY_PROJECT_ID',
  'SANITY_DATASET',
  'SANITY_API_VERSION',
  'SANITY_TOKEN',
  'FRONTEND_URL',
  'CORS_ORIGIN',
  'DEV_FRONTEND_URL',
  'DOCKER_FRONTEND_URL',
  'DOCKER_INTERNAL_URL',
  'PRODUCTION_URL',
  'RESEND_API_KEY'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingEnvVars.join(', '));
  console.error('📝 Please ensure your .env file contains all required variables');
  process.exit(1);
}

console.log('✅ All required environment variables are present');

const express = require("express");
const cors = require("cors");
const compression = require('compression');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const { cache, noCache } = require('./middleware/simpleCacheMiddleware');
const logger = require('./lib/logger');

const admin = require('firebase-admin');
if (!admin.apps.length) {
  admin.initializeApp();
}

const firebaseAuth = require('./middleware/firebaseauth');

function requireSameUserParam(req, res, next) {
  const requested = String(req.params.userId || '');
  const authed = String(req.user?.uid || '');
  if (!requested || !authed || requested !== authed) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}

// Import utility and configuration files
const { sanityClient } = require("./config/sanity");
const { getConversationId } = require("./utils/chatUtils");
const performanceMiddleware = require('./middleware/performance');

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes'
});

// Import subscription job
const { startSubscriptionExpirationJob } = require('./jobs/subscriptionExpirationJob');

// Start subscription expiration job in non-test environments
if (process.env.NODE_ENV !== 'test') {
  startSubscriptionExpirationJob();
}

// Import route handlers
const conversationsRoute = require("./routes/conversations");
const unreadCountRoute = require("./routes/unreadCount");
const markReadRoute = require("./routes/markRead");
const createConversationRoute = require("./routes/createConversation");
const getConversationRoute = require("./routes/getConversation");
const messagesRoute = require("./routes/messages");
const razorpayRoute = require("./routes/razorpay");
const emailRoute = require("./routes/email");
const sanityRoute = require("./routes/sanity");
const subscriptionExpirationRoute = require("./routes/subscriptionExpiration");
const cartRoute = require("./routes/cart");

const app = express();

// Apply security middleware
app.use(helmet());

// Apply compression
app.use(compression());

// Apply rate limiting to all API routes
app.use('/api/', limiter);

// Performance monitoring
app.use(performanceMiddleware);

// Enable CORS with development-friendly settings
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, Postman, curl)
    if (!origin) return callback(null, true);
    
    // In development, allow all origins
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }
    
    // In production, allow specific origins
    const allowedOrigins = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : [
      process.env.DEV_FRONTEND_URL || "http://localhost:5173", // Development frontend
      process.env.DOCKER_FRONTEND_URL || "http://localhost:3001", // Docker external access
      process.env.DOCKER_INTERNAL_URL || "http://frontend-staging:80", // Docker internal communication
      process.env.PRODUCTION_URL || "https://mujthriftz.in", // Production domain
      "http://localhost:8081", // Expo development server
      "http://192.168.1.100:8081" // Expo LAN development
    ].filter(Boolean);
    
    // Allow localhost and 192.168.x.x for development
    if (origin.includes('localhost') || origin.match(/^http:\/\/192\.168\.\d+\.\d+/)) {
      return callback(null, true);
    }
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all for now, can be restricted later
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Pragma', 'Expires'],
  exposedHeaders: ['Content-Length', 'X-Cache'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
};

// Apply CORS middleware with the configured options
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// --- Route Definitions ---

// Test endpoint
app.get("/api/test", (req, res) => {
  res.json({ message: "Backend server is running!", timestamp: new Date().toISOString() });
});

// MongoDB test endpoint
app.get("/api/test-mongo", async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const { Conversation, Message } = require('./utils/chatUtils');
    
    const isConnected = mongoose.connection.readyState === 1;
    const collections = isConnected ? await mongoose.connection.db.listCollections().toArray() : [];
    const conversationCount = isConnected ? await Conversation.countDocuments() : 0;
    const messageCount = isConnected ? await Message.countDocuments() : 0;
    
    res.json({
      mongoConnected: isConnected,
      collections: collections.map(c => c.name),
      conversationCount,
      messageCount,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: "MongoDB test failed",
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// API routes - mount under /api with caching

// Conversation routes with caching
app.post("/api/create-conversation", noCache, firebaseAuth, createConversationRoute());

app.get("/api/users/:userId/conversations", 
  cache({
    ttl: 60, // 1 minute
    key: (req) => `user:${req.params.userId}:conversations`,
    skip: (req) => req.query._noCache === 'true'
  }),
  firebaseAuth,
  requireSameUserParam,
  conversationsRoute(sanityClient)
);

app.get("/api/users/:userId/unread-count", 
  cache({
    ttl: 30, // 30 seconds
    key: (req) => `user:${req.params.userId}:unread-count`
  }),
  firebaseAuth,
  requireSameUserParam,
  unreadCountRoute()
);

app.post("/api/conversations/:conversationId/mark-read", noCache, firebaseAuth, markReadRoute());

//fteching mssges and single conversation 
app.get("/api/conversations/:conversationId", 
  cache({
    ttl: 300, // 5 minutes
    key: (req) => `conversation:${req.params.conversationId}`
  }),
  firebaseAuth,
  getConversationRoute()
);

app.get("/api/conversations/:conversationId/messages", 
  cache({
    ttl: 300, // 5 minutes
    key: (req) => `conversation:${req.params.conversationId}:messages`,
    skip: (req) => req.query._noCache === 'true' || req.query.page > 1
  }),
  firebaseAuth,
  messagesRoute()
);

// Chat message routes
const sendMessagesRoute = require("./routes/sendMessages");
app.post("/api/send-message", firebaseAuth, sendMessagesRoute());

// User routes
const usersRoute = require("./routes/users");
const usersRouter = express.Router();
usersRoute(usersRouter);
app.use("/api/users", usersRouter);

// Subscription routes
const subscriptionRoute = require("./routes/subscription");
app.get("/api/subscription/:userId", subscriptionRoute());

// Subscription expiration management
app.use("/api/subscriptions", subscriptionExpirationRoute);

// Delete conversation route
const deleteConversationRoute = require("./routes/deleteConversation");
app.delete("/api/conversations/:conversationId", firebaseAuth, deleteConversationRoute());

// Registration routes
const registrationRoute = require("./routes/registration");
app.use("/api/registration", registrationRoute);

// Auto subscription routes
const autoSubscriptionRoute = require("./routes/autoSubscription");
app.use("/api/auto-subscription", autoSubscriptionRoute);

// Admin subscription management routes
const adminSubscriptionRoute = require("./routes/adminSubscription");
app.use("/api/admin-subscription", adminSubscriptionRoute);

// Razorpay payment routes
app.use("/api/razorpay", razorpayRoute);
app.use("/api/razorpay/checkout", razorpayRoute);

// Email routes
app.use("/api/email", emailRoute);

// Sanity operations route
app.use("/api/sanity", sanityRoute);

// Cart routes
app.use("/api/cart", cartRoute);

// Discount codes routes
const discountsRoute = require("./routes/discounts");
app.use("/api/discounts", discountsRoute);

// Discount codes routes
const discountCodesRoute = require("./routes/discountCodes");
app.use("/api/discount-codes", discountCodesRoute);

// Recruitment routes
const recruitmentRoute = require("./routes/recruitment");
app.use("/api/recruitment", recruitmentRoute);

// Contact routes
const contactRoute = require("./routes/contact");
app.use("/api/contact", contactRoute);

// Roommate finder routes
const roommateFinderRoute = require("./routes/roommateFinder");
app.use("/api/roommate-finder", roommateFinderRoute);

// Request product routes
const requestProductRoute = require("./routes/requestProduct");
app.use("/api/request-product", requestProductRoute);

// Ads management routes
const adsRoute = require("./routes/ads");
app.use("/api/ads", adsRoute);

// Mini store banner routes
const miniStoreBannerRoute = require("./routes/miniStoreBanner");
app.use("/api/mini-store-banner", miniStoreBannerRoute);

// Mini store carousel routes
const miniStoreCarouselRoute = require("./routes/miniStoreCarousel");
app.use("/api/mini-store-carousel", miniStoreCarouselRoute);

// Finance management routes
const financeRoute = require("./routes/finance");
app.use("/api/finance", financeRoute);


// Stock management routes
const stockRoute = require("./routes/stock");
app.use("/api/stock", stockRoute);

// Reviews management routes
const reviewsRoute = require("./routes/reviews");
app.use("/api/reviews", reviewsRoute);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

//credit routes
const creditRoute = require("./routes/Credit");
app.use("/api/credit",creditRoute)

// --- Centralized Error Handling Middleware ---
app.use((err, req, res, next) => {
  // logger.error("An unhandled error occurred:", err); // Removed logger
  res.status(500).json({
    error: "Internal Server Error",
    details: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

module.exports = app;