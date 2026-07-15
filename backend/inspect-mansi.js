import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB');
  
  const lead = await mongoose.connection.db.collection('leads').findOne({ name: 'MANASI' });
  console.log('MANASI document:', JSON.stringify(lead, null, 2));

  mongoose.connection.close();
}

run().catch(console.error);
