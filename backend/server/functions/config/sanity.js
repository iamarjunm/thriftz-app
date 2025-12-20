// config/sanity.js (REWRITTEN)
/**
 * Optimized Sanity client with caching and performance enhancements
 */

const { createClient } = require("@sanity/client");
const { cache } = require('../utils/cache'); // Assuming you have a cache utility at this path

// --- 1. Environment Variable Validation ---
console.log("🔍 Initializing Sanity Client...");

const requiredVars = {
  SANITY_PROJECT_ID: process.env.SANITY_PROJECT_ID,
  SANITY_TOKEN: process.env.SANITY_TOKEN // It's good practice to rename this to SANITY_API_TOKEN in your .env
};

Object.entries(requiredVars).forEach(([key, value]) => {
  if (!value) {
    console.error(`❌ FATAL: ${key} environment variable is not set!`);
    throw new Error(`${key} is required for the Sanity client.`);
  }
});

// --- 2. Create ONE Definitive Client Instance ---
// This single client is configured for both reading and writing from the server.
const sanityClient = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || "production",
  apiVersion: "2024-01-01",
  token: process.env.SANITY_TOKEN,
  useCdn: false, // Always use the live API for a server-side client to get fresh data
  perspective: 'published',
});

console.log("✅ Sanity client configured.");

// --- 3. Enhance the Client with Caching ---

// Keep a reference to the original fetch method.
// .bind() ensures the 'this' context is correct when we call it.
const originalFetch = sanityClient.fetch.bind(sanityClient);

// Now, override the .fetch() method on the client instance itself.
sanityClient.fetch = async function(query, params = {}, options = {}) {
  const { useCache = true, ttl = 300, skipCache = false } = options; // Default TTL of 5 minutes

  const getCacheKey = () => `sanity:${Buffer.from(JSON.stringify({ query, params })).toString('base64')}`;
  const cacheKey = getCacheKey();

  // Try to get from cache if caching is enabled for this request
  if (useCache && !skipCache) {
    const cachedResult = cache.get(cacheKey);
    if (cachedResult) {
      console.log(`💾 Cache hit for query`);
      return cachedResult;
    }
  }

  // If not in cache, call the ORIGINAL Sanity fetch method
  try {
    const startTime = Date.now();
    const result = await originalFetch(query, params); // Use the original method
    const duration = Date.now() - startTime;
    console.log(`🚀 Sanity query successful (${duration}ms)`);

    // Cache the result if successful and caching is enabled
    if (useCache && result) {
      cache.set(cacheKey, result, ttl);
    }
    return result;

  } catch (error) {
    console.error(`❌ Sanity query failed:`, error.message);
    // Re-throw the error so the calling function can handle it
    throw error;
  }
};

// You can also attach other utility methods directly to the client
sanityClient.clearCache = () => {
  const keys = cache.keys();
  const sanityKeys = keys.filter(key => key.startsWith('sanity:'));
  if (sanityKeys.length > 0) {
    cache.del(sanityKeys);
    console.log(`🧹 Cleared ${sanityKeys.length} Sanity cache entries.`);
  }
};


console.log("✨ Sanity client enhanced with caching logic.");

// --- 4. Export the single, enhanced client ---
module.exports = {
  sanityClient, // This client now has a custom fetch and ALL other original methods
};