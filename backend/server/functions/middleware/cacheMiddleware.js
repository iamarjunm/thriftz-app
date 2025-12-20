const cacheService = require('../services/simpleCacheService');
const logger = require('../lib/logger');
const { createHash } = require('crypto');

// Default cache TTL in seconds
const DEFAULT_TTL = process.env.CACHE_TTL ? parseInt(process.env.CACHE_TTL, 10) : 300; // 5 minutes
const CACHE_PREFIX = 'api';

/**
 * Generate a cache key from the request
 */
function generateCacheKey(req) {
  const keyData = {
    method: req.method,
    path: req.path,
    query: req.query,
    params: req.params,
    // Include auth info if available
    user: req.user ? { id: req.user.id, role: req.user.role } : null,
    // Include body for non-GET requests
    ...(req.method !== 'GET' && req.body && Object.keys(req.body).length > 0 && {
      body: req.body
    })
  };

  // Create a hash of the key data
  const keyString = JSON.stringify(keyData);
  return `${CACHE_PREFIX}:${createHash('md5').update(keyString).digest('hex')}`;
}

/**
 * Cache middleware for Express routes
 */
function cacheMiddleware(options = {}) {
  const {
    ttl = DEFAULT_TTL,
    key: keyFn = generateCacheKey,
    skip = () => false,
    headers = true,
    cacheStatusHeader = 'X-Cache-Status',
    cacheControl = true,
    vary = true
  } = options;

  return async (req, res, next) => {
    // Skip cache if requested or for non-GET requests
    if (req.method !== 'GET' || skip(req)) {
      if (headers && cacheStatusHeader) {
        res.set(cacheStatusHeader, 'SKIP');
      }
      return next();
    }

    const cacheKey = keyFn(req);
    
    try {
      // Try to get from cache
      const cached = await cacheService.get(cacheKey);
      
      if (cached) {
        // Serve from cache
        if (headers) {
          if (cacheStatusHeader) {
            res.set(cacheStatusHeader, 'HIT');
          }
          if (cacheControl) {
            res.set('Cache-Control', `public, max-age=${ttl}`);
          }
          if (vary) {
            res.vary('Accept-Encoding');
          }
        }
        
        return res.json(cached);
      }

      // Cache miss - override res.json to cache the response
      const originalJson = res.json;
      res.json = function(data) {
        // Only cache successful responses (status 200-299)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          cacheService.set(cacheKey, data, { ttl }).catch(err => {
            logger.error('Failed to cache response:', err);
          });
        }
        
        // Set cache headers
        if (headers) {
          if (cacheStatusHeader) {
            res.set(cacheStatusHeader, 'MISS');
          }
          if (cacheControl) {
            res.set('Cache-Control', `public, max-age=${ttl}`);
          }
          if (vary) {
            res.vary('Accept-Encoding');
          }
      if (res.statusCode >= 400) {
        return originalJson.call(res, body);
      }

      const response = {
        data: body,
        status: res.statusCode,
        headers: {
          'Cache-Control': `public, max-age=${ttl}`,
          'Expires': new Date(Date.now() + ttl * 1000).toUTCString()
        }
      };

      // Cache the response
      cacheService.set(cacheKey, response, { 
        prefix: '',
        ttl,
        skipMemory: options.skipMemoryCache
      }).catch(error => {
        logger.error('Cache set error:', error);
      });

      // Set cache status header
      if (cacheStatusHeader) {
        res.set('X-Cache-Status', 'miss');
        res.set('X-Cache-Key', cacheKey);
      }

      // Set cache control headers
      Object.entries(response.headers).forEach(([key, value]) => {
        res.set(key, value);
      });

      return originalJson.call(res, body);
    };

    next();
  };
}

/**
 * Middleware to invalidate cache
 */
function invalidateCache(options = {}) {
  const { 
    key: cacheKey, 
    prefix = CACHE_PREFIX,
    pattern,
    exact = true
  } = options;

  return async (req, res, next) => {
    try {
      if (pattern) {
        // Invalidate by pattern
        const fullPattern = `${prefix}:${typeof pattern === 'function' ? pattern(req) : pattern}`;
        const count = await cacheService.invalidate(fullPattern, { prefix: '' });
        logger.debug(`Invalidated ${count} cache entries matching pattern: ${fullPattern}`);
      } else if (cacheKey) {
        // Invalidate specific key
        const key = typeof cacheKey === 'function' ? cacheKey(req) : cacheKey;
        const fullKey = exact ? `${prefix}:${key}` : key;
        await cacheService.del(fullKey, { prefix: '' });
        logger.debug(`Invalidated cache key: ${fullKey}`);
      } else {
        // Invalidate all cache for the prefix
        const count = await cacheService.invalidate('*', { prefix });
        logger.debug(`Invalidated all cache entries with prefix: ${prefix} (${count} entries)`);
      }
    } catch (error) {
      logger.error('Cache invalidation error:', error);
      // Don't fail the request if cache invalidation fails
    }
    
    next();
  };
}

/**
 * Middleware to skip cache for the current request
 */
function noCache(req, res, next) {
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
}

module.exports = {
  cache: cacheMiddleware,
  invalidate: invalidateCache,
  noCache,
  generateCacheKey
};
