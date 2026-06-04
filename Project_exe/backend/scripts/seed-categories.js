/**
 * Seed Categories Script
 * Imports initial category data into MongoDB
 *
 * Usage:
 *   node scripts/seed-categories.js
 *
 * Requires MongoDB running on localhost:27017
 * or set env: MONGO_URI=mongodb://...
 */

const { MongoClient } = require('mongodb');

const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://localhost:27017/tiktok-chatbox';

const categories = [
  { name: 'Laptop Gaming' },
  { name: 'Laptop Văn phòng' },
  { name: 'Laptop Học sinh - Sinh viên' },
  { name: 'Laptop Đồ họa - Thiết kế' },
  { name: 'Laptop Lập trình' },
  { name: 'Laptop Mỏng nhẹ (Ultrabook)' },
  { name: 'MacBook' },
  { name: 'Laptop 2-in-1' },
  { name: 'Workstation' },
];

async function seed() {
  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB:', MONGO_URI);

    const db = client.db();
    const collection = db.collection('categories');

    let inserted = 0;
    let skipped = 0;

    for (const cat of categories) {
      // Case-insensitive duplicate check
      const exists = await collection.findOne({
        name: { $regex: new RegExp(`^${cat.name}$`, 'i') },
      });

      if (exists) {
        console.log(`⚠️  Skipped (already exists): "${cat.name}"`);
        skipped++;
      } else {
        await collection.insertOne({
          name: cat.name,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        console.log(`➕ Inserted: "${cat.name}"`);
        inserted++;
      }
    }

    console.log(`\n📊 Done — ${inserted} inserted, ${skipped} skipped.`);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seed();
