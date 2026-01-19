const express = require('express');
const { createClient } = require('@sanity/client');

// Create a dedicated client for file uploads with all necessary permissions
const uploadClient = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  token: process.env.SANITY_TOKEN,
  useCdn: false, // Must be false for uploads
  apiVersion: '2024-01-01',
  withCredentials: true,
  ignoreBrowserTokenWarning: true,
  requestTagPrefix: 'thriftz-upload',
  timeout: 30000
});

// Import the enhanced client for other operations
const { sanityClient } = require('../config/sanity');

const router = express.Router();

// Test Sanity connection
router.get('/test', async (req, res) => {
  try {
    console.log("🧪 Testing Sanity connection...");
    
    // Try to fetch a simple document to test the connection
    const testResult = await sanityClient.fetch('*[_type == "userProfile"][0...1]');
    
    console.log("✅ Sanity connection successful");
    res.json({ 
      success: true, 
      message: "Sanity connection working",
      projectId: process.env.SANITY_PROJECT_ID ? `${process.env.SANITY_PROJECT_ID.substring(0, 8)}...` : "NOT SET",
      dataset: process.env.SANITY_DATASET || "production",
      testResult: testResult.length
    });
  } catch (error) {
    console.error("❌ Sanity connection test failed:", error);
    res.status(500).json({ 
      success: false, 
      error: "Sanity connection failed", 
      details: error.message,
      projectId: process.env.SANITY_PROJECT_ID ? `${process.env.SANITY_PROJECT_ID.substring(0, 8)}...` : "NOT SET",
      dataset: process.env.SANITY_DATASET || "production"
    });
  }
});

// Create a new document
router.post('/create', async (req, res) => {
  try {
    const { documentType, documentData } = req.body;
    
    if (!documentType || !documentData) {
      return res.status(400).json({ error: 'Document type and data are required' });
    }

    // Ensure all array items have _key properties
    const processedData = { ...documentData };
    
    // Process images array if it exists
    if (processedData.images && Array.isArray(processedData.images)) {
      processedData.images = processedData.images
        .filter(image => {
          // Remove images with url property (incorrect format)
          if (image.url) {
            console.warn('Filtering out image with url property:', image);
            return false;
          }
          
          // Keep only images with proper Sanity structure
          if (image.asset && image.asset._ref) {
            return true;
          }
          
          console.warn('Filtering out image without proper asset structure:', image);
          return false;
        })
        .map((image, index) => {
          if (!image._key) {
            return {
              ...image,
              _key: `image_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`
            };
          }
          return image;
        });
    }

    // Process sizes array if it exists
    if (processedData.sizes && Array.isArray(processedData.sizes)) {
      processedData.sizes = processedData.sizes.map((size, index) => {
        if (!size._key) {
          return {
            ...size,
            _key: `size_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`
          };
        }
        return size;
      });
    }

    const result = await sanityClient.create({
      _type: documentType,
      ...processedData
    });

    res.json({ success: true, document: result });
  } catch (error) {
    console.error('Error creating document:', error);
    res.status(500).json({ error: 'Failed to create document', details: error.message });
  }
});

// Patch/update an existing document
router.patch('/patch/:documentId', async (req, res) => {
  try {
    const { documentId } = req.params;
    const { updates } = req.body;
    
    if (!updates) {
      return res.status(400).json({ error: 'Updates are required' });
    }

    // Ensure all array items have _key properties
    const processedUpdates = { ...updates };
    
    // Process images array if it exists
    if (processedUpdates.images && Array.isArray(processedUpdates.images)) {
      processedUpdates.images = processedUpdates.images
        .filter(image => {
          // Remove images with url property (incorrect format)
          if (image.url) {
            console.warn('Filtering out image with url property in patch:', image);
            return false;
          }
          
          // Keep only images with proper Sanity structure
          if (image.asset && image.asset._ref) {
            return true;
          }
          
          console.warn('Filtering out image without proper asset structure in patch:', image);
          return false;
        })
        .map((image, index) => {
          if (!image._key) {
            return {
              ...image,
              _key: `image_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`
            };
          }
          return image;
        });
    }

    // Process sizes array if it exists
    if (processedUpdates.sizes && Array.isArray(processedUpdates.sizes)) {
      processedUpdates.sizes = processedUpdates.sizes.map((size, index) => {
        if (!size._key) {
          return {
            ...size,
            _key: `size_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`
          };
        }
        return size;
      });
    }

    const result = await sanityClient.patch(documentId).set(processedUpdates).commit();
    res.json({ success: true, document: result });
  } catch (error) {
    console.error('Error patching document:', error);
    res.status(500).json({ error: 'Failed to patch document', details: error.message });
  }
});

// Delete a document
router.delete('/delete/:documentId', async (req, res) => {
  try {
    const { documentId } = req.params;
    
    const result = await sanityClient.delete(documentId);
    res.json({ success: true, result });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ error: 'Failed to delete document', details: error.message });
  }
});

// Create multiple documents
router.post('/create-multiple', async (req, res) => {
  try {
    const { documents } = req.body;
    
    if (!Array.isArray(documents)) {
      return res.status(400).json({ error: 'Documents must be an array' });
    }

    const results = [];
    for (const doc of documents) {
      const result = await sanityClient.create({
        _type: doc._type,
        ...doc
      });
      results.push(result);
    }

    res.json({ success: true, documents: results });
  } catch (error) {
    console.error('Error creating multiple documents:', error);
    res.status(500).json({ error: 'Failed to create documents', details: error.message });
  }
});

// Patch multiple documents
router.patch('/patch-multiple', async (req, res) => {
  try {
    const { patches } = req.body;
    
    if (!Array.isArray(patches)) {
      return res.status(400).json({ error: 'Patches must be an array' });
    }

    const results = [];
    for (const patch of patches) {
      const result = await sanityClient.patch(patch.documentId).set(patch.updates).commit();
      results.push(result);
    }

    res.json({ success: true, documents: results });
  } catch (error) {
    console.error('Error patching multiple documents:', error);
    res.status(500).json({ error: 'Failed to patch documents', details: error.message });
  }
});
const BATCH_SIZE = 50;

// Helper function to process items in batches
async function processInBatches(items, processFn, batchSize = 10) {
  const results = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchPromises = batch.map(item => processFn(item));
    results.push(...(await Promise.all(batchPromises)));
  }
  return results;
}

// In-memory lock to prevent concurrent executions
let isProcessing = false;
const LOCK_TIMEOUT = 5 * 60 * 1000; // 5 minutes

// Rate limiting configuration
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 1, // limit each IP to 1 request per windowMs
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Helper function to expire listings of a specific type
 * @param {string} type - The Sanity document type
 * @param {string} statusField - The field that indicates active status (e.g., 'isAvailable', 'isActive')
 * @param {string} dateField - The field that contains the expiration date
 * @param {string} requestId - The request ID for logging
 * @returns {Promise<Array>} - Array of expired items
 */
async function expireListings(type, statusField, dateField, requestId) {
  try {
    const now = new Date().toISOString();
    const query = `*[_type == $type && ${statusField} == true && ${dateField} < $now]{
      _id,
      _type
    }[0...100]`; // Limit to 100 items per batch

    const items = await sanityClient.fetch(query, { type, now });
    if (items.length === 0) return [];

    console.log(`[${requestId}] 📋 Found ${items.length} expired ${type} listings`);

    // Process in batches
    await processInBatches(items, (item) =>
      sanityClient
        .patch(item._id)
        .set({ [statusField]: false })
        .commit()
    );

    return items;
  } catch (error) {
    console.error(`[${requestId}] ❌ Error expiring ${type} listings:`, error.message);
    throw error; // Re-throw to be caught by the main handler
  }
}

/**
 * Special handling for ad boosts
 * @param {string} requestId - The request ID for logging
 * @returns {Promise<Array>} - Array of expired boosts
 */
async function expireAdBoosts(requestId) {
  try {
    const now = new Date().toISOString();
    const query = `*[_type == "productAdBoost" && status == "active" && endDate < $now]{
      _id,
      "productId": product._ref,
      _type
    }[0...50]`; // Limit to 50 boosts per run

    const items = await sanityClient.fetch(query, { now });
    if (items.length === 0) return [];

    console.log(`[${requestId}] 📋 Found ${items.length} expired ad boosts`);

    // Process in smaller batches due to transaction complexity
    await processInBatches(items, async (item) => {
      const transaction = sanityClient.transaction();

      // Mark boost as expired
      transaction.patch(item._id, { set: { status: 'expired' } });

      // Unboost the product if needed
      if (item.productId) {
        transaction.patch(item.productId, { set: { isBoosted: false } });
      }

      return transaction.commit();
    }, 5); // Smaller batch size for transactions

    return items;
  } catch (error) {
    console.error(`[${requestId}] ❌ Error expiring ad boosts:`, error.message);
    throw error; // Re-throw to be caught by the main handler
  }
}

// Expire listings (product listings, requests, roommate finders, and boosts)
router.post('/expire-listings', limiter, async (req, res) => {
  const startTime = Date.now();
  const requestId = `expire-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Check if another process is already running
  if (isProcessing) {
    console.log(`[${requestId}] ⚠️ Another expiration process is already running, skipping...`);
    return res.status(429).json({
      success: false,
      message: 'Expiration process is already running',
      requestId
    });
  }

  // Set processing lock
  isProcessing = true;
  const lockTimeout = setTimeout(() => {
    isProcessing = false; // Auto-release lock after timeout
    console.log(`[${requestId}] ⏱️ Auto-released processing lock after timeout`);
  }, LOCK_TIMEOUT);

  console.log(`[${requestId}] 🚀 Starting expiration process at ${new Date().toISOString()}`);

  try {
    // Process each listing type in parallel but with optimized queries
    const [expiredProducts, expiredRequests, expiredRoommates, expiredBoosts] = await Promise.all([
      expireListings('productListing', 'isAvailable', 'expirationDate', requestId),
      expireListings('requestProduct', 'isActive', 'expirationDate', requestId),
      expireListings('roommateFinder', 'isActive', 'expirationDate', requestId),
      expireAdBoosts(requestId)
    ]);

    const duration = Date.now() - startTime;
    const stats = {
      requestId,
      durationMs: duration,
      processed: {
        productListings: expiredProducts.length,
        requestListings: expiredRequests.length,
        roommateListings: expiredRoommates.length,
        adBoosts: expiredBoosts.length
      },
      timestamp: new Date().toISOString()
    };

    console.log(`[${requestId}] ✅ Completed expiration process in ${duration}ms`);
    res.json({ success: true, ...stats });
  } catch (error) {
    console.error(`[${requestId}] ❌ Error in expiration process:`, error);
    
    // Check if it's a connection error
    if (error.code === 'ENOTFOUND' || error.message.includes('getaddrinfo')) {
      console.error(`[${requestId}] ❌ Network error - could not connect to Sanity`);
      res.status(503).json({
        success: false,
        error: 'Could not connect to the database',
        code: 'SERVICE_UNAVAILABLE',
        requestId
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: error.message || 'Failed to expire listings',
        requestId
      });
    }
  } finally {
    // Always release the lock
    clearTimeout(lockTimeout);
    isProcessing = false;
    console.log(`[${requestId}] 🔓 Released processing lock`);
  }
});

// Upload image asset to Sanity
const multer = require('multer');
const memoryStorage = multer.memoryStorage();

// Configure multer for memory storage with file size limits
const upload = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 1 // Single file upload
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (!file.mimetype.match(/^image\/(jpeg|jpg|png|gif|webp)$/)) {
      return cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'), false);
    }
    cb(null, true);
  }
});

// Error handling middleware for multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // A Multer error occurred when uploading
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ 
        error: 'File too large', 
        details: 'Maximum file size is 10MB' 
      });
    }
    return res.status(400).json({ 
      error: 'File upload error', 
      details: err.message 
    });
  } else if (err) {
    // An unknown error occurred
    console.error('❌ File upload error:', err);
    return res.status(500).json({ 
      error: 'File upload failed', 
      details: err.message 
    });
  }
  next();
};

router.post('/upload-image', upload.single('image'), handleMulterError, async (req, res) => {
  let file;
  try {
    console.log('🖼️ Image upload request received');
    
    if (!req.file) {
      console.log('❌ No image file provided in request');
      return res.status(400).json({ 
        success: false,
        error: 'No image file provided',
        receivedFiles: req.files,
        body: req.body
      });
    }
    
    file = req.file;
    console.log(`📁 File details: ${file.originalname}, ${file.mimetype}, ${file.size} bytes`);
    
    // Validate file buffer
    if (!file.buffer || !Buffer.isBuffer(file.buffer)) {
      console.error('❌ Invalid file buffer received');
      return res.status(400).json({
        success: false,
        error: 'Invalid file data',
        bufferType: typeof file.buffer,
        bufferLength: file.buffer?.length
      });
    }

    console.log('🔍 Sanity client config:', {
      projectId: process.env.SANITY_PROJECT_ID ? `${process.env.SANITY_PROJECT_ID.substring(0, 8)}...` : 'NOT SET',
      dataset: process.env.SANITY_DATASET || 'production',
      token: process.env.SANITY_TOKEN ? 'SET' : 'MISSING'
    });

    console.log('⬆️ Starting file upload to Sanity...');
    const uploadStart = Date.now();
    
    // Log the file details for debugging
    console.log('File details:', {
      name: file.originalname,
      type: file.mimetype,
      size: file.size,
      bufferLength: file.buffer.length
    });

    // Upload to Sanity using the upload client
    console.log('Uploading file to Sanity...');
    const uploadPromise = uploadClient.assets
      .upload('image', file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
        // Add any additional metadata
        metadata: {
          source: 'thriftz-upload',
          uploadedBy: 'api-upload-endpoint'
        }
      })
      .catch(error => {
        console.error('Sanity upload error:', {
          message: error.message,
          statusCode: error.statusCode,
          response: error.responseBody ? (typeof error.responseBody === 'string' ? error.responseBody : JSON.stringify(error.responseBody)) : null,
          stack: error.stack
        });
        throw new Error(`Failed to upload image to Sanity: ${error.message}`);
      });

    // Add timeout handling
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Upload timed out after 30 seconds')), 30000)
    );

    const asset = await Promise.race([uploadPromise, timeoutPromise]);
    
    const uploadTime = Date.now() - uploadStart;
    console.log(`✅ Image uploaded successfully in ${uploadTime}ms:`, {
      assetId: asset._id,
      size: file.size,
      type: file.mimetype
    });
    
    res.json({ 
      success: true, 
      asset: {
        _id: asset._id,
        url: asset.url,
        metadata: asset.metadata
      } 
    });
  } catch (error) {
    console.error('❌ Error uploading image to Sanity:', {
      error: error.message,
      stack: error.stack,
      file: file ? {
        name: file.originalname,
        type: file.mimetype,
        size: file.size,
        hasBuffer: !!file.buffer,
        bufferLength: file.buffer?.length
      } : 'No file data',
      headers: req.headers,
      body: req.body
    });
    
    // Handle specific Sanity API errors
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        error: 'Sanity API error',
        details: error.message,
        statusCode: error.statusCode
      });
    }
    
    res.status(500).json({ 
      success: false,
      error: 'Failed to upload image', 
      details: error.message 
    });
  }
});

// Fix missing keys and invalid image structures in mini store products
router.post('/fix-missing-keys', async (req, res) => {
  try {
    console.log("🔧 Fixing missing keys and invalid image structures in mini store products...");
    
    // Fetch all mini store products
    const products = await sanityClient.fetch(`
      *[_type == "miniStoreProduct"]
    `);
    
    let fixedCount = 0;
    let invalidImagesRemoved = 0;
    
    for (const product of products) {
      let needsUpdate = false;
      const updatedImages = [];
      
      if (product.images && Array.isArray(product.images)) {
        for (let i = 0; i < product.images.length; i++) {
          const image = product.images[i];
          
          // Check for various invalid image structures
          const hasInvalidStructure = (
            (image.url && !image.asset) || // Direct URL without asset reference
            (!image.asset) || // No asset at all
            (image.asset && !image.asset._ref) || // Asset without _ref
            (typeof image === 'string') || // Just a string
            (image && typeof image === 'object' && !image._type) // Object without _type
          );
          
          if (hasInvalidStructure) {
            console.log(`⚠️ Removing invalid image structure from product: ${product.title}`, image);
            invalidImagesRemoved++;
            needsUpdate = true;
            continue; // Skip this image
          }
          
          // Check if image has missing key
          if (!image._key) {
            // Add missing key
            updatedImages.push({
              ...image,
              _key: `image_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 9)}`
            });
            needsUpdate = true;
          } else {
            updatedImages.push(image);
          }
        }
      }
      
      if (needsUpdate) {
        await sanityClient.patch(product._id)
          .set({ images: updatedImages })
          .commit();
        fixedCount++;
        console.log(`✅ Fixed product: ${product.title}`);
      }
    }
    
    res.json({ 
      success: true, 
      message: `Fixed ${fixedCount} products. Removed ${invalidImagesRemoved} invalid images.`,
      fixedCount,
      invalidImagesRemoved
    });
  } catch (error) {
    console.error('❌ Error fixing missing keys:', error);
    res.status(500).json({ 
      error: 'Failed to fix missing keys', 
      details: error.message 
    });
  }
});

module.exports = router;