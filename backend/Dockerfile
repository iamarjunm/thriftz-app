# Backend Dockerfile for Node.js Express server (Staging)
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --omit=dev && npm install multer

# Copy source code
COPY . .

# Create logs directory
RUN mkdir -p logs

# Expose port 5000
EXPOSE 5000

# Set environment variables
ENV NODE_ENV=staging
ENV PORT=5000

# Start the server
CMD ["npm", "start"]
