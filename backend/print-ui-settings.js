import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB');
  
  const documents = await mongoose.connection.db.collection('uisettings').find({}).toArray();
  console.log('UI Settings documents:');
  console.log(JSON.stringify(documents, null, 2));
  
  mongoose.connection.close();
}

run().catch(console.error);
