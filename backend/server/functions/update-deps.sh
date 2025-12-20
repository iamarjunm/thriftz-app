#!/bin/bash

# Update package.json with new dependencies
jq '.dependencies += {
  "node-cache": "^5.1.2",
  "winston": "^3.11.0",
  "winston-daily-rotate-file": "^4.7.1",
  "morgan": "^1.10.0",
  "compression": "^1.7.4",
  "helmet": "^7.1.0",
  "express-rate-limit": "^7.1.5",
  "express-slow-down": "^1.6.0",
  "cors": "^2.8.5",
  "http-errors": "^2.0.0"
}' package.json > package.tmp && mv package.tmp package.json

# Install the new dependencies
echo "Installing new dependencies..."
npm install

echo "Dependencies updated successfully!"
