/**
 * CREATE ADMIN — Developer use only
 *
 * 1. Fill in name, email, and password below
 * 2. Run: npm run create:admin
 * 3. Clear the password field after the admin is created
 *
 * Only run this on your machine / server — never commit real passwords.
 */

const NEW_ADMIN = {
  name: 'Admin',
  email: 'a@gmail.com', // e.g. admin@youragency.com
  password: '123456789', // min 8 characters
};

// ─── Do not edit below this line ───────────────────────────────────────────

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { userRepository } from '../repositories/user.repository.js';
import { userService } from '../services/user.service.js';
import { logger } from '../utils/logger.js';

dotenv.config();

const validateInput = () => {
  const errors = [];

  if (!NEW_ADMIN.name?.trim()) {
    errors.push('name is required');
  }
  if (!NEW_ADMIN.email?.trim()) {
    errors.push('email is required — fill it in at the top of this file');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(NEW_ADMIN.email.trim())) {
    errors.push('email is not valid');
  }
  if (!NEW_ADMIN.password) {
    errors.push('password is required — fill it in at the top of this file');
  } else if (NEW_ADMIN.password.length < 8) {
    errors.push('password must be at least 8 characters');
  }

  return errors;
};

const createAdmin = async () => {
  const errors = validateInput();
  if (errors.length > 0) {
    logger.error('Cannot create admin:');
    errors.forEach((msg) => logger.error(`  - ${msg}`));
    process.exit(1);
  }

  await connectDatabase();

  const developer = await userRepository.findDeveloper();
  if (!developer) {
    logger.error('No Developer account found. Run npm run seed:developer first.');
    await mongoose.disconnect();
    process.exit(1);
  }

  const admin = await userService.createAdmin({
    name: NEW_ADMIN.name.trim(),
    email: NEW_ADMIN.email.trim().toLowerCase(),
    password: NEW_ADMIN.password,
  });

  logger.info(`Admin account created: ${admin.email}`);
  logger.info('Admin can log in at /login and will be redirected to /dashboard');
  logger.info('Remember to clear the password in this file after creation.');

  await mongoose.disconnect();
  process.exit(0);
};

createAdmin().catch(async (error) => {
  logger.error('Create admin failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
