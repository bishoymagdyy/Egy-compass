require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const User = require('../src/modules/auth/auth.model');
const Landmark = require('../src/modules/landmark/landmark.model');
const authService = require('../src/modules/auth/auth.service');

async function prepare() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB...');

    // 1. Get Landmark
    const landmark = await Landmark.findOne({ name: 'Great Pyramid of Giza' });
    if (!landmark) {
      console.error('❌ Landmark "Great Pyramid of Giza" not found. Please run landmark seeder first.');
      process.exit(1);
    }
    console.log(`✅ Found Landmark: ${landmark.name} (${landmark._id})`);

    // 2. Setup Test Tourist
    const email = 'test-tourist@eg-compass.com';
    const password = 'Tourist123!';
    let user = await User.findOne({ email });

    if (!user) {
      console.log('Creating new test tourist...');
      await authService.register({
        email,
        password,
        firstName: 'Test',
        lastName: 'Tourist'
      });
      user = await User.findOne({ email });
    }

    // Bypass email verification for test
    user.emailVerified = true;
    await user.save();

    // 3. Get Token
    const { tokens } = await authService.login({ email, password });
    
    // 4. Update test_concurrency.js Automatically
    const scriptPath = path.join(__dirname, 'test_concurrency.js');
    let scriptContent = fs.readFileSync(scriptPath, 'utf8');
    
    scriptContent = scriptContent.replace(/const AUTH_TOKEN = '.*';/, `const AUTH_TOKEN = '${tokens.accessToken}';`);
    scriptContent = scriptContent.replace(/const LANDMARK_ID = '.*';/, `const LANDMARK_ID = '${landmark._id}';`);
    
    fs.writeFileSync(scriptPath, scriptContent);
    console.log('✅ Updated scripts/test_concurrency.js with live credentials!');

    process.exit(0);
  } catch (error) {
    console.error('Preparation failed:', error.message);
    process.exit(1);
  }
}

prepare();
