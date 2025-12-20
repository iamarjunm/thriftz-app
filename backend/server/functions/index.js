// index.js (main Firebase Functions entry point)
/**
 * Main entry point for Firebase Functions.
 * Initializes the Express app and exports it as an onRequest function.
 */

const { onRequest } = require("firebase-functions/v2/https");
const app = require("./app"); // Import the configured Express app

// Expose the Express app as a Firebase Function
exports.api = onRequest(app);