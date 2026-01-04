const express = require('express');
const { createClient } = require('@sanity/client');
const firebaseAuth = require('../middleware/firebaseauth');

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

// Require authentication for all routes below
router.use(firebaseAuth);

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

// Create a new product listing for the authenticated user
router.post('/create-product-listing', async (req, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const data = req.body || {};
    const title = String(data.title || '').trim();
    const description = String(data.description || '').trim();
    const category = String(data.category || '').trim();
    const condition = String(data.condition || '').trim();
    const listingType = String(data.listingType || '').trim();
    const images = Array.isArray(data.images) ? data.images : [];

    if (!title) return res.status(400).json({ success: false, error: 'Title is required' });
    if (!description) return res.status(400).json({ success: false, error: 'Description is required' });
    if (!category) return res.status(400).json({ success: false, error: 'Category is required' });
    if (!condition) return res.status(400).json({ success: false, error: 'Condition is required' });
    if (listingType !== 'sell' && listingType !== 'lend') {
      return res.status(400).json({ success: false, error: 'Listing type must be sell or lend' });
    }
    if (!Array.isArray(images) || images.length < 1) {
      return res.status(400).json({ success: false, error: 'At least 1 image is required' });
    }

    const seller = await sanityClient.fetch(
      `*[_type == "userProfile" && uid == $uid][0]{ _id }`,
      { uid: String(uid) }
    );
    if (!seller?._id) {
      return res.status(404).json({ success: false, error: 'User profile not found' });
    }

    const slug = String(title)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 96);

    const doc = {
      _type: 'productListing',
      title,
      slug: { _type: 'slug', current: slug },
      description,
      category,
      condition,
      listingType,
      price: listingType === 'sell' ? Number(data.price || 0) : undefined,
      rentalRate:
        listingType === 'lend'
          ? {
              amount: Number(data?.rentalRate?.amount || 0),
              duration: String(data?.rentalRate?.duration || 'day'),
              deposit: data?.rentalRate?.deposit != null ? Number(data.rentalRate.deposit) : undefined,
            }
          : undefined,
      productAge: data.productAge && typeof data.productAge === 'object' ? data.productAge : undefined,
      images,
      isAnonymous: Boolean(data.isAnonymous),
      anonymousName: data.anonymousName ? String(data.anonymousName).trim() : undefined,
      seller: { _type: 'reference', _ref: String(seller._id) },
      tags: Array.isArray(data.tags) ? data.tags.map((t) => String(t)).filter(Boolean) : undefined,
      isAvailable: true,
      isBoosted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const result = await sanityClient.create(doc);
    res.json({ success: true, listing: result });
  } catch (error) {
    console.error('Error creating product listing:', error);
    res.status(500).json({ success: false, error: 'Failed to create product listing', details: error.message });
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

const multer = require('multer');
const memoryStorage = multer.memoryStorage();

const upload = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.match(/^image\/(jpeg|jpg|png|gif|webp)$/)) {
      return cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'), false);
    }
    cb(null, true);
  },
});

const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, error: 'File too large', details: 'Maximum file size is 10MB' });
    }
    return res.status(400).json({ success: false, error: 'File upload error', details: err.message });
  } else if (err) {
    console.error('❌ File upload error:', err);
    return res.status(500).json({ success: false, error: 'File upload failed', details: err.message });
  }
  next();
};

router.post('/upload-image', upload.single('image'), handleMulterError, async (req, res) => {
  let file;
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image file provided' });
    }

    file = req.file;
    if (!file.buffer || !Buffer.isBuffer(file.buffer)) {
      return res.status(400).json({ success: false, error: 'Invalid file data' });
    }

    const uploadPromise = uploadClient.assets.upload('image', file.buffer, {
      filename: file.originalname,
      contentType: file.mimetype,
      metadata: { source: 'thriftz-upload', uploadedBy: 'api-upload-endpoint' },
    });

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Upload timed out after 30 seconds')), 30000)
    );

    const asset = await Promise.race([uploadPromise, timeoutPromise]);

    res.json({
      success: true,
      asset: {
        _id: asset._id,
        url: asset.url,
        metadata: asset.metadata,
      },
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        error: 'Sanity API error',
        details: error.message,
        statusCode: error.statusCode,
      });
    }

    res.status(500).json({ success: false, error: 'Failed to upload image', details: error.message });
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