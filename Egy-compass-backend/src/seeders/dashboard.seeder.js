require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../modules/auth/auth.model');
const Landmark = require('../modules/landmark/landmark.model');
const TourGuideProfile = require('../modules/guide/guide.model');
const TourBooking = require('../modules/booking/booking.model');
const { faker } = require('@faker-js/faker');

const seedDashboardData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for dashboard seeding...');

    // 1. Clear existing non-admin data to avoid bloat
    await User.deleteMany({ role: { $in: ['Tourist', 'Guide'] } });
    await TourGuideProfile.deleteMany({});
    await TourBooking.deleteMany({});

    console.log('Cleared existing Tourists, Guides, and Bookings.');

    // 2. Fetch or seed Landmarks
    let landmarks = await Landmark.find({});
    if (landmarks.length === 0) {
      console.log('No landmarks found. Please run landmark.seeder.js first.');
      process.exit(1);
    }

    // 3. Seed Tourists (15)
    const tourists = [];
    for (let i = 0; i < 15; i++) {
      const user = await User.create({
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        email: faker.internet.email(),
        password: 'Password123!',
        role: 'Tourist',
        isVerified: true
      });
      tourists.push(user);
    }
    console.log('Seeded 15 Tourists.');

    // 4. Seed Guides (5)
    const guides = [];
    for (let i = 0; i < 5; i++) {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        const user = await User.create({
          firstName,
          lastName,
          email: `guide${i}@egycompass.com`,
          password: 'Password123!',
          role: 'Guide',
          isVerified: true
        });
        
        const profile = await TourGuideProfile.create({
            userId: user._id,
            name: `${firstName} ${lastName}`,
            bio: faker.lorem.paragraph(),
            specialties: ['History', 'Archaeology'],
            languagesSpoken: ['English', 'Arabic'],
            yearsExperience: faker.number.int({ min: 2, max: 15 }),
            licenseStatus: 'Approved',
            hourlyRate: faker.number.int({ min: 20, max: 100 }),
            rating: faker.number.float({ min: 4, max: 5, fractionDigits: 1 })
        });
        guides.push(profile);
    }
    console.log('Seeded 5 Guides.');

    // 5. Seed Bookings (60) spread over 30 days
    const statuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
    const now = new Date();

    for (let i = 0; i < 60; i++) {
        const tourist = tourists[faker.number.int({ min: 0, max: tourists.length - 1 })];
        const landmark = landmarks[faker.number.int({ min: 0, max: landmarks.length - 1 })];
        const guide = faker.helpers.arrayElement(guides);
        
        const bookingDate = faker.date.recent({ days: 30 });
        const totalPrice = (landmark.ticketPrice || 100) + (guide.hourlyRate || 50);
        
        await TourBooking.create({
            touristId: tourist._id,
            landmarkId: landmark._id,
            guideId: guide._id,
            date: bookingDate,
            time: '09:00 AM',
            totalPrice: totalPrice,
            priceSnapshot: {
                ticketPrice: landmark.ticketPrice || 100,
                guideRate: guide.hourlyRate || 50
            },
            status: faker.helpers.arrayElement(statuses),
            groupSize: faker.number.int({ min: 1, max: 4 }),
            createdAt: bookingDate
        });
    }
    console.log('Seeded 60 Bookings.');

    console.log('✅ Dashboard seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedDashboardData();
