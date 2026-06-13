require('dotenv').config();
const mongoose = require('mongoose');
const Landmark = require('../src/modules/landmark/landmark.model');
const TourBooking = require('../src/modules/booking/booking.model');

async function setCapacity() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    const landmark = await Landmark.findOne({ name: 'Great Pyramid of Giza' });
    const testDate = new Date(Date.UTC(2026, 5, 15)); // 2026-06-15

    // 1. CLEAR EXISTING TEST BOOKINGS
    await TourBooking.deleteMany({ landmarkId: landmark._id, date: testDate });
    console.log(`🧹 Cleared existing bookings for ${testDate.toISOString().split('T')[0]}`);

    // 2. Add a capacity override of 1 for the test date
    const override = { date: testDate, capacity: 1 };
    
    // Wipe any existing override for that date
    landmark.capacityOverrides = (landmark.capacityOverrides ?? []).filter(
      o => o.date.toISOString() !== testDate.toISOString()
    );
    
    landmark.capacityOverrides.push(override);
    await landmark.save();

    console.log(`✅ Set capacity to 1 for ${landmark.name} on ${testDate.toISOString().split('T')[0]}`);
    process.exit(0);
  } catch (error) {
    console.error('Failed to set capacity:', error.message);
    process.exit(1);
  }
}

setCapacity();
