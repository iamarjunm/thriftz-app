const fs = require('fs');
const { execSync } = require('child_process');

// Read the current package.json
const packagePath = './package.json';
const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

// Add new dependencies
const newDependencies = {
  "node-cache": "^5.1.2",
  "winston": "^3.11.0",
  "winston-daily-rotate-file": "^4.7.1",
  "morgan": "^1.10.0",
  "compression": "^1.7.4",
  "helmet": "^7.1.0",
  "express-rate-limit": "^7.1.5",
  "express-slow-down": "^1.6.0",
  "http-errors": "^2.0.0",
  "jq": "^1.7.2"
};

// Update dependencies
packageJson.dependencies = {
  ...packageJson.dependencies,
  ...newDependencies
};

// Write back to package.json
fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2));

console.log('package.json updated with new dependencies.');

// Install the dependencies
try {
  console.log('Installing dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  console.log('Dependencies installed successfully!');
} catch (error) {
  console.error('Error installing dependencies:', error);
  process.exit(1);
}
