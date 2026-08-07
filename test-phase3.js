/**
 * FinPilot AI — Phase 3 Test Suite
 * 
 * Tests the Backend Infrastructure & Persistence layer:
 * 1. MongoDB Connection
 * 2. User Repository (CRUD)
 * 3. Session Repository (CRUD)
 * 4. Report Repository (CRUD)
 * 5. Persistent Orchestrator (end-to-end with DB)
 * 6. API Route Contracts (via fetch against running server)
 * 
 * Prerequisites:
 *   - MongoDB must be running and MONGODB_URI set in .env.local
 *   - Run: node --test test-phase3.js
 * 
 * ⚠️ This test uses a dedicated test database (finpilot_test) to avoid
 *    polluting production data. It cleans up after itself.
 */

import test from 'node:test';
import assert from 'node:assert';
import { MongoClient } from 'mongodb';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

// Load env
const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;
const TEST_DB_NAME = 'finpilot_test';

// ─── Guard: Skip all tests if no MongoDB ───
if (!MONGODB_URI) {
  console.log('⚠️  MONGODB_URI not set. Skipping Phase 3 DB tests.');
  console.log('   Create a .env.local file from .env.local.example to run these tests.');
  process.exit(0);
}

// ─── Test Helpers ───
let client;
let db;

async function setup() {
  client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(TEST_DB_NAME);
  // Clean slate
  await db.collection('users').deleteMany({});
  await db.collection('sessions').deleteMany({});
  await db.collection('reports').deleteMany({});
}

async function teardown() {
  if (db) {
    await db.dropDatabase();
  }
  if (client) {
    await client.close();
  }
}

// ═══════════════════════════════════════════
// Test Suite 1: MongoDB Connection
// ═══════════════════════════════════════════
test('Phase 3 — Suite 1: MongoDB Connection', async (t) => {

  await t.test('Can connect to MongoDB and ping', async () => {
    const testClient = new MongoClient(MONGODB_URI);
    try {
      await testClient.connect();
      const admin = testClient.db().admin();
      const result = await admin.ping();
      assert.strictEqual(result.ok, 1, 'MongoDB ping should return ok: 1');
    } finally {
      await testClient.close();
    }
  });

  await t.test('Can create and read a document', async () => {
    const testClient = new MongoClient(MONGODB_URI);
    try {
      await testClient.connect();
      const testDb = testClient.db(TEST_DB_NAME);
      const col = testDb.collection('connection_test');

      await col.insertOne({ test: true, timestamp: Date.now() });
      const doc = await col.findOne({ test: true });
      assert.ok(doc, 'Should be able to read the inserted document');
      assert.strictEqual(doc.test, true);

      // Cleanup
      await col.drop();
    } finally {
      await testClient.close();
    }
  });
});


// ═══════════════════════════════════════════
// Test Suite 2: User Repository
// ═══════════════════════════════════════════
test('Phase 3 — Suite 2: User Repository', async (t) => {
  // Override MONGODB_DB_NAME for test isolation
  process.env.MONGODB_DB_NAME = TEST_DB_NAME;

  // Dynamic import so env is set before module loads
  const { findOrCreateUser, getUserProfile, updateUserProfile, deleteUser } =
    await import('./src/lib/repositories/userRepository.js');

  // Clean before suite
  const setupClient = new MongoClient(MONGODB_URI);
  await setupClient.connect();
  await setupClient.db(TEST_DB_NAME).collection('users').deleteMany({});
  await setupClient.close();

  await t.test('findOrCreateUser creates a new user with defaults', async () => {
    const user = await findOrCreateUser('test-user-1');
    assert.ok(user, 'User should be returned');
    assert.strictEqual(user.userId, 'test-user-1');
    assert.ok(user.profile, 'User should have a profile');
    assert.strictEqual(user.profile.age, 28, 'Default age should be 28');
    assert.strictEqual(user.profile.city, 'Mumbai', 'Default city should be Mumbai');
    assert.ok(user.profile.goals.length > 0, 'Default goals should exist');
  });

  await t.test('findOrCreateUser returns existing user on second call', async () => {
    const user1 = await findOrCreateUser('test-user-1');
    const user2 = await findOrCreateUser('test-user-1');
    assert.strictEqual(user1.userId, user2.userId);
    assert.deepStrictEqual(user1.profile, user2.profile);
  });

  await t.test('getUserProfile fetches by userId', async () => {
    const user = await getUserProfile('test-user-1');
    assert.ok(user, 'Profile should be found');
    assert.strictEqual(user.userId, 'test-user-1');
  });

  await t.test('getUserProfile returns null for non-existent user', async () => {
    const user = await getUserProfile('does-not-exist');
    assert.strictEqual(user, null);
  });

  await t.test('updateUserProfile updates specific fields', async () => {
    const updated = await updateUserProfile('test-user-1', {
      age: 32,
      city: 'Bangalore',
      monthlyIncome: 150000,
    });
    assert.strictEqual(updated.profile.age, 32);
    assert.strictEqual(updated.profile.city, 'Bangalore');
    assert.strictEqual(updated.profile.monthlyIncome, 150000);
    // Other fields should be untouched
    assert.strictEqual(updated.profile.occupation, 'Salaried');
  });

  await t.test('deleteUser removes the user', async () => {
    await deleteUser('test-user-1');
    const user = await getUserProfile('test-user-1');
    assert.strictEqual(user, null);
  });
});


// ═══════════════════════════════════════════
// Test Suite 3: Session Repository
// ═══════════════════════════════════════════
test('Phase 3 — Suite 3: Session Repository', async (t) => {
  process.env.MONGODB_DB_NAME = TEST_DB_NAME;

  const {
    createSession, getSession, updateSession,
    listUserSessions, deleteSession, deleteUserSessions,
  } = await import('./src/lib/repositories/sessionRepository.js');

  // Clean
  const setupClient = new MongoClient(MONGODB_URI);
  await setupClient.connect();
  await setupClient.db(TEST_DB_NAME).collection('sessions').deleteMany({});
  await setupClient.close();

  const testSessionId = `session_test_${Date.now()}`;
  const testUserId = 'test-user-sessions';

  await t.test('createSession inserts a new session', async () => {
    const initialState = {
      status: 'NEW',
      classification: { intent: 'TAX_PLANNING', type: 'COMPLEX' },
      plan: null,
      context: { amount: 1500000 },
      results: {},
    };

    const session = await createSession(testUserId, testSessionId, initialState);
    assert.ok(session, 'Session should be returned');
    assert.strictEqual(session.sessionId, testSessionId);
    assert.strictEqual(session.userId, testUserId);
    assert.strictEqual(session.status, 'NEW');
    assert.strictEqual(session.context.amount, 1500000);
  });

  await t.test('getSession retrieves by sessionId', async () => {
    const session = await getSession(testSessionId);
    assert.ok(session, 'Session should be found');
    assert.strictEqual(session.sessionId, testSessionId);
    assert.strictEqual(session.classification.intent, 'TAX_PLANNING');
  });

  await t.test('getSession returns null for non-existent session', async () => {
    const session = await getSession('fake-session-id');
    assert.strictEqual(session, null);
  });

  await t.test('updateSession modifies fields', async () => {
    const updated = await updateSession(testSessionId, {
      status: 'AWAITING_INPUT',
      context: { amount: 1500000, annualRate: 8.5 },
    });
    assert.strictEqual(updated.status, 'AWAITING_INPUT');
    assert.strictEqual(updated.context.annualRate, 8.5);
  });

  await t.test('listUserSessions returns recent sessions', async () => {
    // Create a second session
    await createSession(testUserId, `session_test_2_${Date.now()}`, {
      status: 'NEW',
      classification: { intent: 'EMI_CALCULATOR', type: 'COMPLEX' },
      context: {},
      results: {},
    });

    const sessions = await listUserSessions(testUserId);
    assert.ok(Array.isArray(sessions));
    assert.ok(sessions.length >= 2, 'Should have at least 2 sessions');
    // Should be sorted newest first
    assert.ok(sessions[0].createdAt >= sessions[1].createdAt);
  });

  await t.test('deleteSession removes a session', async () => {
    await deleteSession(testSessionId);
    const session = await getSession(testSessionId);
    assert.strictEqual(session, null);
  });

  await t.test('deleteUserSessions removes all for a user', async () => {
    await deleteUserSessions(testUserId);
    const sessions = await listUserSessions(testUserId);
    assert.strictEqual(sessions.length, 0);
  });
});


// ═══════════════════════════════════════════
// Test Suite 4: Report Repository
// ═══════════════════════════════════════════
test('Phase 3 — Suite 4: Report Repository', async (t) => {
  process.env.MONGODB_DB_NAME = TEST_DB_NAME;

  const {
    saveReport, getReport, listUserReports,
    deleteReport, deleteUserReports,
  } = await import('./src/lib/repositories/reportRepository.js');

  // Clean
  const setupClient = new MongoClient(MONGODB_URI);
  await setupClient.connect();
  await setupClient.db(TEST_DB_NAME).collection('reports').deleteMany({});
  await setupClient.close();

  const testUserId = 'test-user-reports';
  let savedReportId;

  await t.test('saveReport inserts a report', async () => {
    const report = {
      type: 'tax',
      title: 'Tax Planning & Optimization',
      summary: 'Old Regime saves you ₹45,000.',
      calculations: [{ label: 'Effective Tax Rate', value: '15%' }],
      recommendations: [{ text: 'Invest in ELSS', priority: 'High' }],
    };

    const saved = await saveReport(testUserId, 'session_rpt_1', 'TAX_PLANNING', report);
    assert.ok(saved, 'Report should be returned');
    assert.ok(saved.reportId, 'Report should have a reportId');
    assert.strictEqual(saved.userId, testUserId);
    assert.strictEqual(saved.intent, 'TAX_PLANNING');
    assert.strictEqual(saved.title, 'Tax Planning & Optimization');
    assert.strictEqual(saved.report.summary, 'Old Regime saves you ₹45,000.');
    savedReportId = saved.reportId;
  });

  await t.test('getReport retrieves by reportId', async () => {
    const report = await getReport(savedReportId);
    assert.ok(report, 'Report should be found');
    assert.strictEqual(report.reportId, savedReportId);
    assert.strictEqual(report.intent, 'TAX_PLANNING');
    assert.ok(report.report.recommendations.length > 0);
  });

  await t.test('getReport returns null for non-existent report', async () => {
    const report = await getReport('fake-report-id');
    assert.strictEqual(report, null);
  });

  await t.test('listUserReports returns report summaries', async () => {
    // Add a second report
    await saveReport(testUserId, 'session_rpt_2', 'RETIREMENT', {
      type: 'retirement',
      title: 'Retirement Blueprint',
      summary: 'You need 5Cr.',
    });

    const reports = await listUserReports(testUserId);
    assert.ok(Array.isArray(reports));
    assert.ok(reports.length >= 2);
    // Should have summary fields but NOT full report body
    assert.ok(reports[0].reportId);
    assert.ok(reports[0].title);
    assert.strictEqual(reports[0].report, undefined, 'List should not include full report body');
  });

  await t.test('deleteReport removes a report', async () => {
    await deleteReport(savedReportId);
    const report = await getReport(savedReportId);
    assert.strictEqual(report, null);
  });

  await t.test('deleteUserReports removes all for a user', async () => {
    await deleteUserReports(testUserId);
    const reports = await listUserReports(testUserId);
    assert.strictEqual(reports.length, 0);
  });
});


// ═══════════════════════════════════════════
// Test Suite 5: Persistent Orchestrator
// ═══════════════════════════════════════════
test('Phase 3 — Suite 5: Persistent Orchestrator (E2E)', async (t) => {
  process.env.MONGODB_DB_NAME = TEST_DB_NAME;

  const { processPersistentMessage } =
    await import('./src/engine/persistentOrchestrator.js');

  // Import repos for verification
  const { getSession } = await import('./src/lib/repositories/sessionRepository.js');
  const { listUserReports } = await import('./src/lib/repositories/reportRepository.js');
  const { deleteUser } = await import('./src/lib/repositories/userRepository.js');

  // Clean
  const setupClient = new MongoClient(MONGODB_URI);
  await setupClient.connect();
  const testDb = setupClient.db(TEST_DB_NAME);
  await testDb.collection('users').deleteMany({ userId: 'e2e-test-user' });
  await testDb.collection('sessions').deleteMany({ userId: 'e2e-test-user' });
  await testDb.collection('reports').deleteMany({ userId: 'e2e-test-user' });
  await setupClient.close();

  const userId = 'e2e-test-user';

  await t.test('Simple query: returns report and creates session', async () => {
    const result = await processPersistentMessage({
      userId,
      input: 'What is SIP?',
    });

    assert.strictEqual(result.type, 'report', `Expected 'report', got '${result.type}': ${JSON.stringify(result.response)}`);
    assert.ok(result.sessionId, 'Should return a sessionId');
    assert.ok(result.response, 'Should have a response');

    // Verify session was persisted
    const session = await getSession(result.sessionId);
    assert.ok(session, 'Session should be persisted in DB');
    assert.strictEqual(session.userId, userId);
  });

  await t.test('Simple query: report is persisted', async () => {
    const reports = await listUserReports(userId);
    assert.ok(reports.length >= 1, 'At least one report should be saved');
  });

  await t.test('Complex multi-turn: EMI calculation with follow-ups', async () => {
    // Step 1: Initial query (should ask for missing data)
    const step1 = await processPersistentMessage({
      userId,
      input: 'Calculate EMI for a 30 lakh loan',
    });

    assert.strictEqual(step1.type, 'question', `Expected 'question', got '${step1.type}'`);
    assert.ok(step1.sessionId, 'Should return sessionId for follow-up');
    assert.ok(step1.response.field, 'Should specify which field is missing');

    // Step 2: Supply interest rate (follow-up using sessionId)
    const step2 = await processPersistentMessage({
      userId,
      input: { field: 'annualRate', value: 9.0 },
      sessionId: step1.sessionId,
    });

    assert.strictEqual(step2.type, 'question', `Expected 'question' for years, got '${step2.type}'`);
    assert.strictEqual(step2.sessionId, step1.sessionId, 'SessionId should be consistent');

    // Step 3: Supply tenure — should produce final report
    const step3 = await processPersistentMessage({
      userId,
      input: { field: 'years', value: 20 },
      sessionId: step1.sessionId,
    });

    assert.strictEqual(step3.type, 'report', `Expected 'report', got '${step3.type}': ${JSON.stringify(step3.response)}`);
    assert.ok(step3.reportId, 'Completed report should have a reportId');
    assert.strictEqual(step3.response.title, 'Loan Amortization Analysis');

    // Verify the final session state in DB
    const finalSession = await getSession(step1.sessionId);
    assert.strictEqual(finalSession.status, 'COMPLETED');
  });

  // Cleanup
  await t.test('Cleanup: remove e2e test data', async () => {
    const cleanClient = new MongoClient(MONGODB_URI);
    await cleanClient.connect();
    const cleanDb = cleanClient.db(TEST_DB_NAME);
    await cleanDb.collection('users').deleteMany({ userId });
    await cleanDb.collection('sessions').deleteMany({ userId });
    await cleanDb.collection('reports').deleteMany({ userId });
    await cleanClient.close();
    assert.ok(true, 'Cleanup complete');
  });
});


// ═══════════════════════════════════════════
// Test Suite 6: API Route Contracts (Unit-style)
// ═══════════════════════════════════════════
test('Phase 3 — Suite 6: API Route Contracts', async (t) => {
  // These tests verify the route handlers have the correct exports
  // without requiring a running server.

  await t.test('/api/chat exports POST handler', async () => {
    const chatRoute = await import('./app/api/chat/route.js');
    assert.strictEqual(typeof chatRoute.POST, 'function', 'Should export a POST function');
  });

  await t.test('/api/profile exports GET and PUT handlers', async () => {
    const profileRoute = await import('./app/api/profile/route.js');
    assert.strictEqual(typeof profileRoute.GET, 'function', 'Should export a GET function');
    assert.strictEqual(typeof profileRoute.PUT, 'function', 'Should export a PUT function');
  });

  await t.test('/api/sessions exports GET and DELETE handlers', async () => {
    const sessionsRoute = await import('./app/api/sessions/route.js');
    assert.strictEqual(typeof sessionsRoute.GET, 'function', 'Should export a GET function');
    assert.strictEqual(typeof sessionsRoute.DELETE, 'function', 'Should export a DELETE function');
  });

  await t.test('/api/reports exports GET handler', async () => {
    const reportsRoute = await import('./app/api/reports/route.js');
    assert.strictEqual(typeof reportsRoute.GET, 'function', 'Should export a GET function');
  });

  await t.test('/api/reports/[id] exports GET handler', async () => {
    const reportDetailRoute = await import('./app/api/reports/[id]/route.js');
    assert.strictEqual(typeof reportDetailRoute.GET, 'function', 'Should export a GET function');
  });

  await t.test('/api/tools exports GET handler', async () => {
    const toolsRoute = await import('./app/api/tools/route.js');
    assert.strictEqual(typeof toolsRoute.GET, 'function', 'Should export a GET function');
  });
});
