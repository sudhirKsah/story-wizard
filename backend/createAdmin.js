import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGODB_URI;

async function createAdmin() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  const username = 'admin';
  const email = 'admin@example.com';
  const password = 'admin123'; 
  const role = 'admin';

  const existing = await User.findOne({ username });
  if (existing) {
    console.log('Admin user already exists:', existing.email);
    process.exit(0);
  }

  const admin = new User({ username, email, password, role });
  await admin.save();

  console.log('Admin user created:', admin.email);
  mongoose.disconnect();
}

createAdmin().catch(err => {
  console.error('Error creating admin:', err);
  mongoose.disconnect();
});