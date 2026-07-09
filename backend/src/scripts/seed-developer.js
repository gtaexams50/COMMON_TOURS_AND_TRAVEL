import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { env } from '../config/env.js';
import { userRepository } from '../repositories/user.repository.js';
import { ROLES } from '../constants/roles.js';
import { logger } from '../utils/logger.js';

dotenv.config();

const seedDeveloper = async () => {
  if (!env.DEVELOPER_EMAIL || !env.DEVELOPER_PASSWORD) {
    logger.error('DEVELOPER_EMAIL and DEVELOPER_PASSWORD must be set in .env');
    process.exit(1);
  }

  await connectDatabase();

  const existingDeveloper = await userRepository.findDeveloper();
  if (existingDeveloper) {
    logger.info('Developer account already exists. Skipping seed.');
    await mongoose.disconnect();
    process.exit(0);
  }

  const developer = await userRepository.create({
    name: env.DEVELOPER_NAME || 'Developer',
    email: env.DEVELOPER_EMAIL,
    password: env.DEVELOPER_PASSWORD,
    role: ROLES.DEVELOPER,
  });

  logger.info(`Developer account created: ${developer.email}`);
  await mongoose.disconnect();
  process.exit(0);
};

seedDeveloper().catch(async (error) => {
  logger.error('Seed failed', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
