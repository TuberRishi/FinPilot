/**
 * test-finpilot-architecture.js
 * 
 * Automated test script to verify the core backend database layers
 * of the Single-User and Dual-Tier Memory Architecture.
 * 
 * Run via: node scripts/test-finpilot-architecture.js
 */

import { getClient } from '../src/lib/mongodb.js';
import { ensureMasterUser, getUserProfile, updateUserProfile, MASTER_USER_ID } from '../src/db/userRepository.js';
import { createGoal, getGoals } from '../src/db/goalRepository.js';
import { createHolding, getHoldings } from '../src/db/portfolioRepository.js';
import { getMemory, updateMemorySections, clearAllMemory } from '../src/db/memoryRepository.js';
import { dbTools } from '../src/tools/dbTools.js';

async function runTests() {
  console.log('🧪 Starting FinPilot Architecture Tests...\n');
  
  let client;
  try {
    client = await getClient();
    console.log('✅ Connected to MongoDB.');

    // ---------------------------------------------------------
    // TEST 1: User Profile Repository (Single User Mode)
    // ---------------------------------------------------------
    process.stdout.write('⏳ Testing userRepository... ');
    await ensureMasterUser();
    let profile = await getUserProfile();
    if (profile.userId !== MASTER_USER_ID) throw new Error('Master user ID mismatch');
    
    // Update profile
    await updateUserProfile({ monthlyIncome: 125000 });
    profile = await getUserProfile();
    if (profile.monthlyIncome !== 125000) throw new Error('Profile update failed');
    console.log('✅ Pass');

    // ---------------------------------------------------------
    // TEST 2: Goal & Portfolio Repositories
    // ---------------------------------------------------------
    process.stdout.write('⏳ Testing goal & portfolio repositories... ');
    const goal = await createGoal({
      name: 'Test Goal',
      target: 500000,
      current: 10000,
      deadline: new Date('2027-01-01')
    });
    const goals = await getGoals();
    if (!goals.find(g => g.goalId === goal.goalId)) throw new Error('Goal creation/fetch failed');

    const holding = await createHolding({
      name: 'Test Holding',
      type: 'EQUITY',
      invested: 50000,
      current: 55000,
      returnPct: 10
    });
    const holdings = await getHoldings();
    if (!holdings.find(h => h.holdingId === holding.holdingId)) throw new Error('Holding creation/fetch failed');
    console.log('✅ Pass');

    // ---------------------------------------------------------
    // TEST 3: Memory Repository
    // ---------------------------------------------------------
    process.stdout.write('⏳ Testing memoryRepository... ');
    await clearAllMemory();
    await updateMemorySections({ overview: 'Test memory update' });
    const memory = await getMemory();
    if (memory.sections.overview !== 'Test memory update') throw new Error('Memory update/fetch failed');
    console.log('✅ Pass');

    // ---------------------------------------------------------
    // TEST 4: DB Tools Interface (Agent MCP tools)
    // ---------------------------------------------------------
    process.stdout.write('⏳ Testing agent dbTools... ');
    const getProfileTool = dbTools.find(t => t && t.id === 'get-user-profile');
    if (!getProfileTool) {
      console.log('\\nDebug - Available tools:', dbTools.map(t => t ? t.id : 'undefined'));
      throw new Error('Missing get-user-profile tool');
    }
    
    const profileResponse = await getProfileTool.execute();
    if (!profileResponse.success || profileResponse.data.monthlyIncome !== 125000) {
      throw new Error('Tool did not return updated profile data');
    }
    console.log('✅ Pass');

    console.log('\n🎉 All backend architecture tests passed successfully!');

  } catch (err) {
    console.error('\n❌ TEST FAILED:', err.message);
    console.error(err);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('🔌 Disconnected from MongoDB.');
    }
    process.exit(0);
  }
}

runTests();
