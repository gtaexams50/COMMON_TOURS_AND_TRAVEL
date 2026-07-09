import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { User } from '../models/user.model.js';
import { logger } from '../utils/logger.js';

dotenv.config();

const seedClientUser = async () => {
  const email = process.env.CLIENT_EMAIL || 's1@gmail.com';
  const password = process.env.CLIENT_PASSWORD || 'pass-12345';

  logger.info(`Seeding client user: ${email}`);

  await connectDatabase();

  let user = await User.findOne({ email });

  if (user) {
    logger.info(`User ${email} already exists. Updating password.`);
    user.password = password;
    user.role = 'ADMIN';
    user.name = 'Client Admin';
    await user.save();
  } else {
    logger.info(`Creating new user ${email}.`);
    user = await User.create({
      name: 'Client Admin',
      email: email,
      password: password,
      role: 'ADMIN',
      isActive: true
    });
  }

  logger.info(`Client user successfully seeded: ${user.email}`);
  await mongoose.disconnect();
  process.exit(0);
};

seedClientUser().catch(async (error) => {
  logger.error('Seed failed', error.message);
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  process.exit(1);
});
