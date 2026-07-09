import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { Package } from '../models/package.model.js';

dotenv.config({ path: './.env' });

async function run() {
  await connectDatabase();
  console.log('Connected to DB');
  
  const pkg = await Package.findOne({ slug: 'amazing-kashi-tour-with-ayodhya-prayagraj' });
  if (!pkg) {
    console.log('Package not found');
  } else {
    pkg.faqs = [
      {
        question: 'What is the best time to visit Kashi?',
        answer: 'The best time to visit Kashi (Varanasi) is between October and March when the weather is cool and pleasant for outdoor sightseeing and attending temple rituals.'
      },
      {
        question: 'Are double occupancy hotel rooms clean and verified?',
        answer: 'Yes, we only partner with standard hotels that are regularly audited for cleanliness, hygiene, and hospitality.'
      }
    ];
    await pkg.save();
    console.log('Updated package with FAQs successfully!');
  }
  
  await mongoose.connection.close();
  console.log('Connection closed');
}

run().catch(console.error);
