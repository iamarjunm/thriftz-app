const fs = require('fs');
const path = require('path');

// Auto-create android/local.properties with correct SDK path
const localPropertiesPath = path.join(__dirname, '..', 'android', 'local.properties');
const androidSdkPath = 'C:\\\\Users\\\\Admin\\\\AppData\\\\Local\\\\Android\\\\Sdk';

if (fs.existsSync(path.join(__dirname, '..', 'android'))) {
    fs.writeFileSync(localPropertiesPath, `sdk.dir=${androidSdkPath}\n`);
    console.log('✅ android/local.properties created successfully.');
} else {
    console.log('⚠️  android/ folder not found. Run expo prebuild first.');
}
