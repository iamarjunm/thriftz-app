const NodeCache = require('node-cache');
const { createHash } = require('crypto');

// Default cache TTL: 5 minutes
const DEFAULT_TTL = 300;
// Cache check period: 1 minute
const CACHE_CHECK_PERIOD = 60;
// Maximum cache size (in MB)
const MAX_CACHE_SIZE_MB = 100;

// Create a namespaced cache instance
class CacheManager {
  constructor(namespace, options = {}) {
    this.namespace = namespace;
    this.cache = new NodeCache({
      stdTTL: options.ttl || DEFAULT_TTL,
      checkperiod: options.checkPeriod || CACHE_CHECK_PERIOD,
      maxKeys: options.maxKeys || 1000,
      useClones: false, // Better performance with direct references
      deleteOnExpire: true,
      enableSize: true,
      maxSize: (options.maxSizeMB || MAX_CACHE_SIZE_MB) * 1024 * 1024, // Convert MB to bytes
    });
  }

  // Generate a cache key from request parameters
  generateKey(req) {
    const key = {
      path: req.path,
      method: req.method,
      query: req.query,
      params: req.params,
      // Exclude sensitive headers and large bodies
      headers: {
        'content-type': req.get('content-type'),
        'accept': req.get('accept'),
      },
      // For POST/PUT requests, include a hash of the body
      ...(req.method !== 'GET' && req.body && Object.keys(req.body).length > 0 && {
        bodyHash: createHash('md5').update(JSON.stringify(req.body)).digest('hex')
      })
    };

    return `${this.namespace}:${createHash('md5').update(JSON.stringify(key)).digest('hex')}`;
  }

  // Middleware to cache responses
  cacheMiddleware(options = {}) {
    return async (req, res, next) => {
      // Skip caching for non-GET requests by default
      if (req.method !== 'GET' && !options.cacheNonGet) {
        return next();
      }

      // Skip cache if explicitly disabled for this route
      if (req.query._noCache) {
        return next();
      }

      const key = this.generateKey(req);
      
      try {
        // Try to get from cache
        const cachedData = this.cache.get(key);
        if (cachedData) {
          // Add cache hit header
          res.set('X-Cache', 'HIT');
          
          // If it's a cache hit, return the cached data
          if (options.beforeSend) {
            await options.beforeSend(cachedData, req, res);
          }
          
          return res.json(cachedData);
        }

        // Cache miss - override res.json to cache the response
        const originalJson = res.json;
        res.json = (body) => {
          // Don't cache error responses
          if (res.statusCode >= 400) {
            return originalJson.call(res, body);
          }

          // Calculate TTL (time to live) for the cache
          let ttl = options.ttl || this.cache.options.stdTTL;
          
          // Allow per-request TTL override
          if (req.query._cacheTtl) {
            ttl = parseInt(req.query._cacheTtl, 10);
          }

          // Cache the response
          if (ttl > 0) {
            this.cache.set(key, body, ttl);
          }

          // Add cache header
          res.set('X-Cache', 'MISS');
          if (ttl > 0) {
            res.set('Cache-Control', `public, max-age=${ttl}`);
            res.set('Expires', new Date(Date.now() + ttl * 1000).toUTCString());
          }

          return originalJson.call(res, body);
        };

        next();
      } catch (error) {
        console.error('Cache middleware error:', error);
        next();
      }
    };
  }

  // Invalidate cache by key pattern
  invalidate(pattern) {
    const keys = this.cache.keys();
    const regex = new RegExp(`^${this.namespace}:${pattern.replace(/\*/g, '.*')}`);
    const matchingKeys = keys.filter(key => regex.test(key));
    
    if (matchingKeys.length > 0) {
      this.cache.del(matchingKeys);
    }
    
    return matchingKeys.length;
  }

  // Clear the entire cache
  clear() {
    return this.cache.flushAll();
  }

  // Get cache stats
  getStats() {
    return {
      keys: this.cache.keys().length,
      hits: this.cache.getStats().hits,
      misses: this.cache.getStats().misses,
      size: this.cache.getStats().ksize,
      sizeMB: (this.cache.getStats().ksize || 0) / 1024 / 1024,
    };
  }
}

// Create a default cache instance
exports.defaultCache = new CacheManager('api');

// Create a factory function for creating namespaced caches
exports.createCache = (namespace, options) => {
  return new CacheManager(namespace, options);
};

// Middleware to handle cache control headers
exports.cacheControl = (options = {}) => {
  return (req, res, next) => {
    const ttl = options.ttl || DEFAULT_TTL;
    
    // Set cache control headers
    if (ttl > 0) {
      res.set('Cache-Control', `public, max-age=${ttl}`);
      res.set('Expires', new Date(Date.now() + ttl * 1000).toUTCString());
    } else {
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
    }
    
    next();
  };
};

// Middleware to skip cache for the current request
exports.noCache = (req, res, next) => {
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
};
