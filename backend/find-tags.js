import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB');
  
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log('Collections:', collections.map(c => c.name));
  
  for (const col of collections) {
    const modelName = col.name;
    const documents = await mongoose.connection.db.collection(modelName).find({}).toArray();
    
    // Check if any document contains "Pilgrimage Packages" or "Activities"
    for (const doc of documents) {
      const docStr = JSON.stringify(doc);
      if (docStr.includes('Pilgrimage Packages') || docStr.includes('Activities')) {
        console.log(`FOUND in collection [${modelName}], doc ID: ${doc._id || doc.id}`);
        // print keys that match
        Object.keys(doc).forEach(k => {
          const val = JSON.stringify(doc[k]);
          if (val.includes('Pilgrimage Packages') || val.includes('Activities')) {
            console.log(`  Key [${k}]:`, doc[k]);
          }
        });
      }
    }
  }
  
  mongoose.connection.close();
}

run().catch(console.error);
