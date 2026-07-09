import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB');
  
  const trips = await mongoose.connection.db.collection('trips').find({}).toArray();
  console.log('Trips in database:', trips.length);
  for (const t of trips) {
    if (JSON.stringify(t).toLowerCase().includes('pilgrimage') || JSON.stringify(t).toLowerCase().includes('activities')) {
      console.log('Match found in Trip ID:', t._id);
      console.log(JSON.stringify(t, null, 2));
    }
  }
  
  mongoose.connection.close();
}

run().catch(console.error);
