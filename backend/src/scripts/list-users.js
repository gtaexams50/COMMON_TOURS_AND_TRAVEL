/**
 * List all users in the database (Developer troubleshooting only).
 * Run: npm run list:users
 */

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { User } from '../models/user.model.js';
import { logger } from '../utils/logger.js';

dotenv.config();

const listUsers = async () => {
  await connectDatabase();

  const users = await User.find().select('name email role isActive createdAt');

  if (users.length === 0) {
    logger.info('No users found in this database.');
  } else {
    logger.info(`Found ${users.length} user(s):`);
    users.forEach((u) => {
      logger.info(`  - ${u.email} | ${u.role} | active=${u.isActive}`);
    });
  }

  await mongoose.disconnect();
  process.exit(0);
};

listUsers().catch(async (error) => {
  logger.error('Failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
