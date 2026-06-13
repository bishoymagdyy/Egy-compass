require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/modules/auth/auth.model');
const GuideProfile = require('../src/modules/guide/guide.model');
const Landmark = require('../src/modules/landmark/landmark.model');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Connected to Atlas: ${process.env.MONGO_URI.split('@')[1]}`);

    const password = 'TestPass123!';
    const passwordHash = await bcrypt.hash(password, 12);

    const accounts = [
      { email: 'admin_test@egcompass.com', firstName: 'Test', lastName: 'Admin', role: 'Admin' },
      { email: 'guide_test@egcompass.com', firstName: 'Test', lastName: 'Guide', role: 'Guide' },
      { email: 'tourist_test@egcompass.com', firstName: 'Test', lastName: 'Tourist', role: 'Tourist' },
    ];

    for (const acc of accounts) {
      // 1. Clean up existing
      await User.deleteOne({ email: acc.email });
      
      // 2. Create User
      const user = await User.create({
        ...acc,
        passwordHash,
        emailVerified: true,
        isActive: true
      });
      console.log(`Created ${acc.role}: ${acc.email}`);

      // 3. Special setup for Guide
      if (acc.role === 'Guide') {
        const profileExists = await GuideProfile.findOne({ userId: user._id });
        if (profileExists) await GuideProfile.deleteOne({ userId: user._id });
        
        // Fetch all landmarks for total authorization
        const landmarks = await Landmark.find({}).select('_id');
        const landmarkIds = landmarks.map(l => l._id);

        await GuideProfile.create({
          userId: user._id,
          name: 'Test Guide',
          bio: 'Automated test account with full authorizations and schedule.',
          languagesSpoken: ['English', 'Arabic'],
          hourlyRate: 30,
          availableCities: ['Cairo'],
          licenseStatus: 'Approved',
          isAvailable: true,
          assignedLandmarks: landmarkIds,
          workDays: [0, 1, 2, 3, 4, 5, 6], // 24/7
          shiftStart: '00:01',
          shiftEnd: '23:59'
        });
        console.log(`Initialized Profile for ${acc.email} with ${landmarkIds.length} landmarks.`);
      }
    }

    console.log('Seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
