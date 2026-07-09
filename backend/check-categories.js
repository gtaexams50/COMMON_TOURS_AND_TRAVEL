import mongoose from 'mongoose';
import { Package } from './src/models/package.model.js';
import dotenv from 'dotenv';

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB');
  
  const categories = await Package.distinct('category');
  console.log('Distinct package categories in database:', categories);
  
  const packages = await Package.find({}, { name: 1, category: 1 });
  console.log('All packages name & category:');
  console.log(JSON.stringify(packages, null, 2));
  
  mongoose.connection.close();
}

run().catch(console.error);
