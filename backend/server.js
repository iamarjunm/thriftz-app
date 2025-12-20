// server.js - Main entry point for the Express server (Staging)
const path = require('path');
const functionsPath = path.join(__dirname, 'server', 'functions');

// Change to functions directory and require the main server
process.chdir(functionsPath);
require(path.join(functionsPath, 'server.js'));
