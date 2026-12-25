/**
 * RUN THIS ONCE to create your first admin account.
 * After that, you can create more admins from the admin panel.
 *
 * Usage:
 *   cd backend
 *   npm install
 *   node seed.js
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existing = await User.findOne({ username: 'admin' });
    if (existing) {
      console.log('Admin already exists. Username: admin');
      process.exit(0);
    }

    await User.create({
      name: 'Admin',
      username: 'admin',
      password: 'admin123', // CHANGE THIS after first login!
      role: 'admin',
    });

    console.log('✅ Admin created!');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('   ⚠️  Change the password immediately after first login!');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
