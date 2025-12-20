const { performance } = require('perf_hooks');

const performanceMiddleware = (req, res, next) => {
  const start = performance.now();
  
  // Store the original end function
  const originalEnd = res.end;
  
  // Override the end function to measure the time
  res.end = function(chunk, encoding) {
    const duration = performance.now() - start;
    const contentLength = res.getHeader('content-length') || 0;
    
    // Log performance metrics
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${duration.toFixed(2)}ms - ${contentLength}b`);
    
    // Log slow requests
    if (duration > 1000) { // 1 second threshold
      console.warn(`⚠️  Slow request: ${req.method} ${req.originalUrl} took ${duration.toFixed(2)}ms`);
    }
    
    // Call the original end function
    originalEnd.call(this, chunk, encoding);
  };
  
  // Add cache control headers
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'public, max-age=300'); // 5 minutes cache
  }
  
  next();
};

module.exports = performanceMiddleware;
