const NodeCache = require('node-cache');

// Create a cache with 5-minute default TTL
const cache = new NodeCache({
  stdTTL: 300, // 5 minutes
  checkperiod: 600, // Check for expired items every 10 minutes
  useClones: false, // Better performance
  deleteOnExpire: true, // Auto-remove expired items
});

// Cache middleware for Express
const cacheMiddleware = (duration = 300) => {
  return (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    const key = req.originalUrl || req.url;
    const cachedResponse = cache.get(key);

    if (cachedResponse) {
      res.set('X-Cache', 'HIT');
      return res.json(cachedResponse);
    }

    const originalSend = res.json;
    res.json = (body) => {
      // Don't cache error responses
      if (res.statusCode >= 400) {
        return originalSend.call(res, body);
      }
      
      // Cache the response
      cache.set(key, body, duration);
      res.set('X-Cache', 'MISS');
      res.set('Cache-Control', `public, max-age=${duration}`);
      return originalSend.call(res, body);
    };
    next();
  };
};

// Clear cache for specific key or all keys if no key provided
const clearCache = (key) => {
  if (key) {
    cache.del(key);
  } else {
    cache.flushAll();
  }
};

module.exports = {
  cache,
  cacheMiddleware,
  clearCache,
};
