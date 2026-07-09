import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { Package } from '../models/package.model.js';

dotenv.config({ path: './.env' });

async function run() {
  await connectDatabase();
  console.log('Connected to DB');
  
  const pkgs = await Package.find({}).lean();
  console.log('Total packages found:', pkgs.length);
  for (const p of pkgs) {
    console.log(`Package: ${p.name}`);
    console.log(`Slug: ${p.slug}`);
    console.log(`Status: ${p.status}`);
    console.log(`faqs:`, JSON.stringify(p.faqs, null, 2));
    console.log('---');
  }
  
  await mongoose.connection.close();
  console.log('Connection closed');
}

run().catch(console.error);
