/**
 * FinPilot AI — Database Seed Script
 * 
 * Seeds the MongoDB database with:
 * 1. A default user profile
 * 2. Database indexes for efficient queries
 * 
 * Usage: npm run seed
 * Requires: MONGODB_URI in .env.local
 */

import { MongoClient } from 'mongodb';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

// Load .env.local from project root
const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'finpilot';

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not set. Create a .env.local file from .env.local.example');
  process.exit(1);
}

async function seed() {
  console.log('🌱 FinPilot Database Seeder');
  console.log(`   Connecting to: ${MONGODB_URI.replace(/\/\/.*@/, '//***@')}`);
  console.log(`   Database: ${MONGODB_DB_NAME}`);
  console.log('');

  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(MONGODB_DB_NAME);
    console.log('✓ Connected to MongoDB');

    // ─── 1. Create Indexes ───
    console.log('\n📑 Creating indexes...');

    await db.collection('users').createIndex(
      { userId: 1 },
      { unique: true, name: 'idx_users_userId' }
    );
    console.log('   ✓ users.userId (unique)');

    await db.collection('sessions').createIndex(
      { sessionId: 1 },
      { unique: true, name: 'idx_sessions_sessionId' }
    );
    await db.collection('sessions').createIndex(
      { userId: 1, createdAt: -1 },
      { name: 'idx_sessions_userId_createdAt' }
    );
    console.log('   ✓ sessions.sessionId (unique)');
    console.log('   ✓ sessions.userId + createdAt (compound)');

    await db.collection('reports').createIndex(
      { reportId: 1 },
      { unique: true, name: 'idx_reports_reportId' }
    );
    await db.collection('reports').createIndex(
      { userId: 1, createdAt: -1 },
      { name: 'idx_reports_userId_createdAt' }
    );
    console.log('   ✓ reports.reportId (unique)');
    console.log('   ✓ reports.userId + createdAt (compound)');

    // ─── 2. Seed Default User ───
    console.log('\n👤 Seeding default user...');

    const defaultUser = {
      userId: 'default',
      profile: {
        age: 28,
        occupation: 'Salaried',
        city: 'Mumbai',
        monthlyIncome: 85000,
        monthlyExpenses: 45000,
        monthlySavings: 15000,
        monthlyEMIs: 12000,
        monthlyInvestments: 10000,
        monthlySurplus: 3000,
        emergencyFund: 180000,
        emergencyMonths: 4,
        savingsRate: 17.6,
        debtRatio: 14.1,
        hasInsurance: true,
        goals: [
          { name: 'Emergency Fund', target: 510000, current: 180000, priority: 'High' },
          { name: 'House Down Payment', target: 2000000, current: 350000, priority: 'Medium' },
          { name: 'Retirement Corpus', target: 50000000, current: 800000, priority: 'Long-term' },
        ],
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('users').updateOne(
      { userId: 'default' },
      { $setOnInsert: defaultUser },
      { upsert: true }
    );

    if (result.upsertedCount > 0) {
      console.log('   ✓ Default user created');
    } else {
      console.log('   ⏭ Default user already exists (skipped)');
    }

    // ─── 3. Print Summary ───
    console.log('\n📊 Collection Counts:');
    const collections = ['users', 'sessions', 'reports'];
    for (const name of collections) {
      const count = await db.collection(name).countDocuments();
      console.log(`   ${name}: ${count} documents`);
    }

    console.log('\n✅ Seed complete!');

  } catch (error) {
    console.error('\n❌ Seed failed:', error.message);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
