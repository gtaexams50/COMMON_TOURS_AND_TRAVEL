import mongoose from 'mongoose';
import { Package } from './src/models/package.model.js';
import dotenv from 'dotenv';

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB');
  
  const matches = await Package.find({
    $or: [
      { name: /pilgrimage/i },
      { category: /pilgrimage/i },
      { shortDescription: /pilgrimage/i },
      { overview: /pilgrimage/i }
    ]
  });
  
  console.log(`Found ${matches.length} matching packages:`);
  for (const m of matches) {
    console.log(`ID: ${m._id}, Name: ${m.name}, Category: ${m.category}`);
  }
  
  mongoose.connection.close();
}

run().catch(console.error);
