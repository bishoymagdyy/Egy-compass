require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../modules/auth/auth.model');
const AdminProfile = require('../modules/admin/admin.model');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    const adminEmail = 'admin@eg-compass.com';
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log('Admin account already exists. Skipping...');
      process.exit(0);
    }

    // Hash Default Password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Admin123!', salt);

    // 1. Create Admin User
    const adminUser = await User.create({
      email: adminEmail,
      firstName: 'System',
      lastName: 'Admin',
      passwordHash,
      role: 'Admin',
      emailVerified: true,
    });

    // 2. Create Admin Profile
    await AdminProfile.create({
      userId: adminUser._id,
      name: 'System Admin',
      permissionsLevel: 'Super',
      department: 'Management',
    });

    console.log('-----------------------------------------');
    console.log('✅ Admin account seeded successfully!');
    console.log(`Email: ${adminEmail}`);
    console.log('Password: Admin123!');
    console.log('-----------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
