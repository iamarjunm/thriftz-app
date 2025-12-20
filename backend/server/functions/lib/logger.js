const winston = require('winston');
const { combine, timestamp, printf, colorize, json } = winston.format;
const path = require('path');
const fs = require('fs');
const util = require('util');
const { inspect } = require('util');

// Ensure logs directory exists
const logDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// Custom formatters
const customFormat = printf(({ level, message, timestamp, ...meta }) => {
  const metaString = Object.keys(meta).length ? `\n${inspect(meta, { depth: 4, colors: true })}` : '';
  return `[${timestamp}] ${level}: ${message}${metaString}`;
});

// Log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
  silly: 5
};

// Colors for different log levels
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue',
  silly: 'cyan'
};

winston.addColors(colors);

// Create logger instance
const logger = winston.createLogger({
  levels,
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    process.env.NODE_ENV === 'production' ? json() : combine(colorize(), customFormat)
  ),
  defaultMeta: { service: 'mujthriftz-api' },
  transports: [
    // Console transport for development
    new winston.transports.Console({
      format: combine(
        colorize(),
        customFormat
      ),
      level: 'debug',
      handleExceptions: true,
      handleRejections: true
    }),
    // File transport for errors
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      tailable: true,
      zippedArchive: true
    }),
    // File transport for all logs
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      maxsize: 10485760, // 10MB
      maxFiles: 5,
      tailable: true,
      zippedArchive: true
    })
  ],
  exitOnError: false
});

// Handle uncaught exceptions and unhandled rejections
if (process.env.NODE_ENV === 'production') {
  process
    .on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    })
    .on('uncaughtException', (error) => {
      logger.error('Uncaught Exception thrown:', error);
      process.exit(1);
    });
}

// Create a stream for morgan (HTTP request logging)
logger.stream = {
  write: (message) => {
    logger.http(message.trim());
  }
};

// Add a method to log API requests
logger.api = (req, res, next) => {
  const start = process.hrtime();
  const { method, originalUrl, body, params, query, user } = req;
  
  // Skip logging for health checks
  if (originalUrl === '/health') {
    return next();
  }

  // Log the request
  logger.info(`${method} ${originalUrl}`, {
    method,
    url: originalUrl,
    body: method !== 'GET' ? body : undefined,
    params: Object.keys(params).length ? params : undefined,
    query: Object.keys(query).length ? query : undefined,
    user: user ? user.id : 'anonymous',
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent')
  });

  // Log the response
  const cleanup = () => {
    res.removeListener('finish', logResponse);
    res.removeListener('close', logResponse);
    res.removeListener('error', logError);
  };

  const logResponse = () => {
    cleanup();
    
    const durationInMs = getDurationInMs(start);
    const { statusCode } = res;
    
    const logData = {
      status: statusCode,
      duration: `${durationInMs}ms`,
      contentLength: res.get('content-length'),
      contentType: res.get('content-type')
    };

    // Log based on status code
    if (statusCode >= 500) {
      logger.error(`${method} ${originalUrl} ${statusCode}`, logData);
    } else if (statusCode >= 400) {
      logger.warn(`${method} ${originalUrl} ${statusCode}`, logData);
    } else {
      logger.http(`${method} ${originalUrl} ${statusCode}`, logData);
    }
  };

  const logError = (error) => {
    cleanup();
    logger.error(`Request error: ${method} ${originalUrl}`, {
      error: error.message,
      stack: error.stack
    });
  };

  res.on('finish', logResponse);
  res.on('close', logResponse);
  res.on('error', logError);
  
  next();
};

// Helper to calculate duration in milliseconds
function getDurationInMs(start) {
  const NS_PER_SEC = 1e9;
  const NS_TO_MS = 1e6;
  const diff = process.hrtime(start);
  return (diff[0] * NS_PER_SEC + diff[1]) / NS_TO_MS;
}

// Add a method to log performance metrics
logger.performance = (name, start) => {
  const duration = getDurationInMs(start);
  logger.debug(`Performance: ${name}`, { duration: `${duration}ms` });
  return duration;
};

// Add a method to log database queries
logger.query = (query, params, duration) => {
  logger.debug('Database Query', {
    query,
    params,
    duration: `${duration}ms`
  });
};

// Add a method to log cache hits/misses
logger.cache = (key, hit, ttl) => {
  logger.debug(`Cache ${hit ? 'hit' : 'miss'}`, { key, ttl });
};

module.exports = logger;
