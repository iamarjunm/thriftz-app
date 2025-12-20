const NodeCache = require('node-cache');
const logger = require('../lib/logger');

// Default TTL in seconds
const DEFAULT_TTL = process.env.CACHE_TTL ? parseInt(process.env.CACHE_TTL, 10) : 300; // 5 minutes
const MEMORY_CACHE_TTL = 60; // 1 minute for memory cache

// Cache statistics
const stats = {
  hits: 0,
  misses: 0,
  sets: 0,
  deletes: 0,
  errors: 0
};

class SimpleCacheService {
  constructor() {
    this.cache = new NodeCache({
      stdTTL: MEMORY_CACHE_TTL,
      checkperiod: 60,
      useClones: false,
      maxKeys: process.env.MEMORY_CACHE_MAX_KEYS || 1000,
      deleteOnExpire: true,
      enableSize: true,
      maxSize: (process.env.MEMORY_CACHE_MAX_SIZE_MB || 100) * 1024 * 1024, // MB to bytes
    });
    
    this.initialized = false;
    this.statsInterval = null;
    
    // Initialize on creation
    this.init().catch(error => {
      logger.error('Failed to initialize cache service:', error);
    });
  }

  async init() {
    if (this.initialized) return;
    
    try {
      // Start stats logging
      this.startStatsLogging();
      
      this.initialized = true;
      logger.info('Simple cache service initialized with in-memory cache');
    } catch (error) {
      logger.error('Failed to initialize cache service:', error);
      this.initialized = true; // Mark as initialized to prevent repeated failed init attempts
    }
  }
  
  /**
   * Log cache statistics at regular intervals
   */
  startStatsLogging() {
    if (this.statsInterval) {
      clearInterval(this.statsInterval);
    }
    
    // Log stats every 5 minutes
    this.statsInterval = setInterval(() => {
      const memoryStats = this.cache.getStats();
      logger.info('Cache statistics:', {
        hits: stats.hits,
        misses: stats.misses,
        hitRate: stats.hits + stats.misses > 0 
          ? (stats.hits / (stats.hits + stats.misses) * 100).toFixed(2) + '%' 
          : '0%',
        sets: stats.sets,
        deletes: stats.deletes,
        errors: stats.errors,
        keys: memoryStats.keys,
        memoryUsage: `${(memoryStats.vsize / 1024 / 1024).toFixed(2)} MB`
      });
    }, 5 * 60 * 1000); // 5 minutes
  }
  
  /**
   * Get a value from cache
   */
  async get(key, options = {}) {
    if (!this.initialized) await this.init();
    
    try {
      const value = this.cache.get(key);
      if (value !== undefined) {
        stats.hits++;
        return value;
      }
      
      stats.misses++;
      return null;
    } catch (error) {
      stats.errors++;
      logger.error('Error getting value from cache:', { key, error: error.message });
      return null;
    }
  }
  
  /**
   * Set a value in cache
   */
  async set(key, value, options = {}) {
    if (!this.initialized) await this.init();
    
    const ttl = options.ttl || DEFAULT_TTL;
    
    try {
      const success = this.cache.set(key, value, ttl);
      if (success) {
        stats.sets++;
        return true;
      }
      return false;
    } catch (error) {
      stats.errors++;
      logger.error('Error setting value in cache:', { key, error: error.message });
      return false;
    }
  }
  
  /**
   * Delete a value from cache
   */
  async del(key) {
    if (!this.initialized) await this.init();
    
    try {
      const count = this.cache.del(key);
      if (count > 0) {
        stats.deletes++;
        return true;
      }
      return false;
    } catch (error) {
      stats.errors++;
      logger.error('Error deleting value from cache:', { key, error: error.message });
      return false;
    }
  }
  
  /**
   * Clear the entire cache
   */
  async flush() {
    if (!this.initialized) await this.init();
    
    try {
      this.cache.flushAll();
      return true;
    } catch (error) {
      stats.errors++;
      logger.error('Error flushing cache:', { error: error.message });
      return false;
    }
  }
  
  /**
   * Get cache statistics
   */
  getStats() {
    const memoryStats = this.cache.getStats();
    return {
      hits: stats.hits,
      misses: stats.misses,
      hitRate: stats.hits + stats.misses > 0 
        ? (stats.hits / (stats.hits + stats.misses) * 100).toFixed(2) + '%' 
        : '0%',
      sets: stats.sets,
      deletes: stats.deletes,
      errors: stats.errors,
      keys: memoryStats.keys,
      memoryUsage: `${(memoryStats.vsize / 1024 / 1024).toFixed(2)} MB`
    };
  }
}

// Create and export a singleton instance
const cacheService = new SimpleCacheService();
module.exports = cacheService;
