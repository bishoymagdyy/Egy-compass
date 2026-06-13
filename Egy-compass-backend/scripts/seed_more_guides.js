require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/modules/auth/auth.model');
const TourGuideProfile = require('../src/modules/guide/guide.model');
const bcrypt = require('bcryptjs');

const CITIES = ["Cairo", "Luxor", "Aswan", "Alexandria"];
const LANGUAGES = ["English", "Arabic", "French", "German", "Spanish", "Italian"];
const NAMES = [
  "Amr Zaki", "Sarah Ahmed", "Youssef Ibrahim", "Mona Hassan", "Tarek Mansour",
  "Nour El-Din", "Laila Mahmoud", "Karim Adel", "Dina Aly", "Omar Farouk",
  "Heba Magdy", "Mahmoud Gamal", "Rania Yassin", "Mostafa Kamal", "Fatima Zahra",
  "Khaled Saeed", "Yasmin Sabry", "Ahmed Helmy", "Mona Zaki", "Hend Sabry",
  "Asser Yassin", "Nelly Karim", "Amir Karara", "Mai Ezz El-Din", "Ahmed Ezz"
];

async function seedMoreGuides() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const hashedPassword = await bcrypt.hash('password123', 10);

    for (let i = 0; i < NAMES.length; i++) {
      const name = NAMES[i];
      const email = `guide_${i + 1}@egcompass.com`;
      
      // Check if user exists
      let user = await User.findOne({ email });
      if (!user) {
        user = await User.create({
          firstName: name.split(' ')[0],
          lastName: name.split(' ')[1],
          email,
          password: hashedPassword,
          role: 'Guide',
          isVerified: true
        });
        console.log(`Created User: ${email}`);
      }

      // Check if profile exists
      let profile = await TourGuideProfile.findOne({ userId: user._id });
      if (!profile) {
        const cityCount = Math.floor(Math.random() * 2) + 1;
        const langCount = Math.floor(Math.random() * 2) + 1;
        
        const cities = [];
        for(let j=0; j<cityCount; j++) {
            const city = CITIES[Math.floor(Math.random() * CITIES.length)];
            if(!cities.includes(city)) cities.push(city);
        }

        const langs = [];
        for(let j=0; j<langCount; j++) {
            const lang = LANGUAGES[Math.floor(Math.random() * LANGUAGES.length)];
            if(!langs.includes(lang)) langs.push(lang);
        }

        await TourGuideProfile.create({
          userId: user._id,
          name: name,
          bio: `Hello, I am ${name}, a professional tour guide with years of experience in ${cities.join(' and ')}. I speak ${langs.join(', ')} and I am passionate about Egypt's history.`,
          hourlyRate: Math.floor(Math.random() * 400) + 100,
          availableCities: cities,
          languagesSpoken: langs,
          licenseStatus: 'Approved',
          isAvailable: true,
          rating: (Math.random() * 2 + 3).toFixed(1), // 3.0 to 5.0
          reviewCount: Math.floor(Math.random() * 50)
        });
        console.log(`Created Profile for: ${name}`);
      }
    }

    console.log('Successfully seeded additional guides!');
    mongoose.disconnect();
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seedMoreGuides();
