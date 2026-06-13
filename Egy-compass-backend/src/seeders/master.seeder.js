require('dotenv').config();
const mongoose = require('mongoose');

// Import individual seeders
const seedUsers = require('./users.seeder');
const seedLandmarks = require('./landmark.seeder');
const seedItineraries = require('./itineraries.seeder');
const seedBookings = require('./bookings.seeder');
const seedReviews = require('./reviews.seeder');
const seedNotifications = require('./notifications.seeder');

const runMasterSeeder = async () => {
  try {
    console.log('🌱 Starting Master Database Seeder...');
    
    // Connect to DB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // 1. Users & Profiles
    const users = await seedUsers();

    // 2. Landmarks
    const landmarks = await seedLandmarks();

    // 3. Itineraries
    const itineraries = await seedItineraries(users, landmarks);

    // 4. Bookings & Payments
    const bookings = await seedBookings(users, landmarks, users.guideProfiles);

    // 5. Reviews (Updates Landmarks and Guides with average ratings)
    await seedReviews(users, landmarks, users.guideProfiles);

    // 6. Notifications
    await seedNotifications(users, bookings);

    console.log('\n🎉 Master Seeding Completed Successfully! All collections populated with relational data.');
    console.log('Login with any user using: Password123!');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Master Seeding Failed:');
    console.error(error);
    process.exit(1);
  }
};

runMasterSeeder();
