/**
 * FinPilot AI — Database Seed Script
 * 
 * Populates MongoDB with production-grade benchmark data:
 * 1. Creates compound & unique indexes across all collections
 * 2. Seeds master_user profile (Income ₹1,25,000, Expenses ₹45,000, Cash ₹1,50,000)
 * 3. Seeds sample financial goals (Emergency Fund, House Down Payment, Child Education)
 * 4. Seeds sample multi-asset portfolio holdings (Total Value: ₹4,32,990 across Equity, Stocks, Gold)
 * 5. Seeds long-term user memory for the LangGraph agent
 * 
 * Usage: npm run seed
 * Reads configuration from: .env.local (or defaults to mongodb://localhost:27017/)
 */

import { MongoClient } from 'mongodb';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

// Load .env.local from project root
const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'finpilot';
const MASTER_USER_ID = 'master_user';

async function seed() {
  console.log('🌱 FinPilot AI — Database Seeder');
  console.log(`   Connecting to: ${MONGODB_URI.replace(/\/\/.*@/, '//***@')}`);
  console.log(`   Target Database: ${MONGODB_DB_NAME}`);
  console.log('');

  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(MONGODB_DB_NAME);
    console.log('✓ Successfully connected to MongoDB\n');

    async function safeIndex(collName, keys, options = {}) {
      try {
        await db.collection(collName).createIndex(keys, options);
      } catch (err) {
        if (!err.message.includes('already exists')) {
          console.warn(`   ⚠️ Index notice on ${collName}:`, err.message);
        }
      }
    }

    // ─── 1. Create Indexes ───
    console.log('📑 1/5 Creating collection indexes...');

    await safeIndex('users', { userId: 1 }, { unique: true });
    await safeIndex('sessions', { sessionId: 1 }, { unique: true });
    await safeIndex('sessions', { userId: 1, createdAt: -1 });
    await safeIndex('goals', { userId: 1, status: 1 });
    await safeIndex('goals', { userId: 1, createdAt: -1 });
    await safeIndex('portfolio', { userId: 1 });
    await safeIndex('portfolio', { userId: 1, type: 1 });
    await safeIndex('user_memory', { userId: 1 }, { unique: true });
    await safeIndex('reports', { reportId: 1 }, { unique: true });
    await safeIndex('reports', { userId: 1, createdAt: -1 });

    console.log('   ✓ Unique & compound indexes verified across all collections.');

    // ─── 2. Seed Master User Profile ───
    console.log('\n👤 2/5 Seeding master user profile...');

    const masterUserProfile = {
      userId: MASTER_USER_ID,
      name: 'TuberRishi',
      email: 'rishi@finpilot.local',
      age: 28,
      profession: 'Senior Software Engineer',
      city: 'Bengaluru',
      monthlyIncome: 125000,
      monthlyExpenses: 45000,
      cashBalance: 150000,
      riskTolerance: 'moderate',
      taxRegime: 'new',
      currency: 'INR',
      hasCompletedOnboarding: true,
      updatedAt: new Date(),
    };

    await db.collection('users').updateOne(
      { userId: MASTER_USER_ID },
      { $set: masterUserProfile, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
    console.log(`   ✓ Master user profile verified (${masterUserProfile.name}, Income: ₹${masterUserProfile.monthlyIncome.toLocaleString('en-IN')})`);

    // ─── 3. Seed Sample Goals ───
    console.log('\n🎯 3/5 Seeding sample financial goals...');

    const sampleGoals = [
      {
        goalId: 'goal_emergency_fund',
        userId: MASTER_USER_ID,
        name: 'Emergency Buffer (6-Month)',
        emoji: 'shield',
        target: 500000,
        current: 250000,
        monthlyReq: 15000,
        deadline: '2027-12-31',
        color: '#10b981',
        status: 'ACTIVE',
        completedAt: null,
        contributions: [
          { id: 'tx_g1', amount: 50000, note: 'Initial allocation', source: 'Bank Transfer', date: new Date().toISOString() },
          { id: 'tx_g2', amount: 200000, note: 'Annual bonus deposit', source: 'Savings', date: new Date().toISOString() },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        goalId: 'goal_home_downpayment',
        userId: MASTER_USER_ID,
        name: 'House Down Payment',
        emoji: 'home',
        target: 2500000,
        current: 650000,
        monthlyReq: 35000,
        deadline: '2029-06-30',
        color: '#3b82f6',
        status: 'ACTIVE',
        completedAt: null,
        contributions: [
          { id: 'tx_g3', amount: 650000, note: 'SIP corpus accumulation', source: 'Mutual Fund SIP', date: new Date().toISOString() },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        goalId: 'goal_retirement_fire',
        userId: MASTER_USER_ID,
        name: 'Retirement Independence (FIRE)',
        emoji: 'trending_up',
        target: 35000000,
        current: 1200000,
        monthlyReq: 40000,
        deadline: '2042-12-31',
        color: '#8b5cf6',
        status: 'ACTIVE',
        completedAt: null,
        contributions: [
          { id: 'tx_g4', amount: 1200000, note: 'Equity & EPF balance', source: 'EPF + Equity MFs', date: new Date().toISOString() },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    for (const goal of sampleGoals) {
      await db.collection('goals').updateOne(
        { goalId: goal.goalId },
        { $set: goal },
        { upsert: true }
      );
    }
    console.log(`   ✓ Seeded ${sampleGoals.length} life goals with milestone tracking`);

    // ─── 4. Seed Multi-Asset Portfolio Holdings ───
    console.log('\n💼 4/5 Seeding live portfolio holdings...');

    const sampleHoldings = [
      {
        holdingId: 'hold_nifty50',
        userId: MASTER_USER_ID,
        name: 'UTI Nifty 50 Index Fund Direct-Growth',
        type: 'Equity MF',
        invested: 150000,
        current: 185000,
        returnPct: 23.33,
        monthlySIP: 15000,
        targetPct: 40,
        transactions: [
          { txId: 'tx_p1', type: 'BUY', amount: 150000, date: new Date().toISOString(), source: 'SIP', note: 'Monthly Index SIP' }
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        holdingId: 'hold_flexicap',
        userId: MASTER_USER_ID,
        name: 'Parag Parikh Flexi Cap Fund Direct-Growth',
        type: 'Equity MF',
        invested: 100000,
        current: 128000,
        returnPct: 28.0,
        monthlySIP: 10000,
        targetPct: 25,
        transactions: [
          { txId: 'tx_p2', type: 'BUY', amount: 100000, date: new Date().toISOString(), source: 'SIP', note: 'Global & domestic equity' }
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        holdingId: 'hold_hdfc_bank',
        userId: MASTER_USER_ID,
        name: 'HDFC Bank Ltd',
        type: 'Stocks',
        invested: 50000,
        current: 58000,
        returnPct: 16.0,
        monthlySIP: 0,
        targetPct: 15,
        transactions: [
          { txId: 'tx_p3', type: 'BUY', amount: 50000, date: new Date().toISOString(), source: 'Direct', note: 'Bluechip banking allocation' }
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        holdingId: 'hold_sgb_gold',
        userId: MASTER_USER_ID,
        name: 'Sovereign Gold Bond 2028 Series IV',
        type: 'Gold Bond',
        invested: 45000,
        current: 61990,
        returnPct: 37.76,
        monthlySIP: 0,
        targetPct: 20,
        transactions: [
          { txId: 'tx_p4', type: 'BUY', amount: 45000, date: new Date().toISOString(), source: 'RBI Tranche', note: '2.5% semi-annual coupon' }
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    let totalVal = 0;
    for (const holding of sampleHoldings) {
      await db.collection('portfolio').updateOne(
        { holdingId: holding.holdingId },
        { $set: holding },
        { upsert: true }
      );
      totalVal += holding.current;
    }
    console.log(`   ✓ Seeded ${sampleHoldings.length} holdings (Total Value: ₹${totalVal.toLocaleString('en-IN')})`);

    // ─── 5. Seed Long-Term Memory ───
    console.log('\n🧠 5/5 Seeding dual-tier agent memory...');

    const sampleMemory = {
      userId: MASTER_USER_ID,
      sections: {
        overview: 'TuberRishi, 28-year-old Senior Software Engineer based in Bengaluru. Disciplined investor balancing equity growth with conservative liquidity buffers.',
        income_and_expenses: 'Monthly take-home salary is ₹1,25,000. Fixed living expenses and rent are ₹45,000. Maintains ₹1.5L liquid emergency cash in savings.',
        financial_goals: 'Targeting ₹25 Lakhs down payment for a residential apartment within 3.5 years. FIRE retirement corpus target of ₹3.5 Crore by age 45.',
        investments: 'Active systematic monthly SIP of ₹25,000 in Nifty 50 Index Fund and Parag Parikh Flexi Cap Fund. Direct equity holding in HDFC Bank and Sovereign Gold Bonds.',
        tax_situation: 'Opted for Section 115BAC Revised New Tax Regime (salaried ₹75,000 standard deduction). Prioritizes 12.5% LTCG tax-efficient compounding.',
        preferences: 'Moderate risk tolerance. Strongly prefers low-cost index funds and disciplined step-up compounding over speculative derivatives.',
        life_events: 'Evaluating home loan options and planning residential property purchase in Bengaluru.',
      },
      lastUpdated: new Date(),
      createdAt: new Date(),
      updateHistory: [],
    };

    await db.collection('user_memory').updateOne(
      { userId: MASTER_USER_ID },
      { $set: sampleMemory },
      { upsert: true }
    );
    console.log('   ✓ Seeded 7-section long-term memory for autonomous agent personalization');

    // ─── 6. Database Collection Counts ───
    console.log('\n======================================================');
    console.log('📊 Seeding Summary Across Collections:');
    const collections = ['users', 'goals', 'portfolio', 'user_memory', 'sessions', 'reports'];
    for (const name of collections) {
      const count = await db.collection(name).countDocuments();
      console.log(`   • ${name.padEnd(14)}: ${count} documents`);
    }
    console.log('======================================================');
    console.log('🎉 FinPilot AI database is fully seeded and ready for use!\n');

  } catch (error) {
    console.error('\n❌ Seeding failed with error:', error.message);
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
