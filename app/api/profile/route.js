import { NextResponse } from 'next/server';
import {
  getUserProfile,
  updateUserProfile,
  ensureMasterUser,
  DEFAULT_PROFILE,
} from '../../../src/db/userRepository.js';

/**
 * GET /api/profile
 * 
 * Fetch the master user's profile (single-user mode).
 * Auto-seeds the profile if it doesn't exist.
 */
export async function GET() {
  try {
    await ensureMasterUser();
    const profile = await getUserProfile();

    return NextResponse.json({ profile: profile || DEFAULT_PROFILE });
  } catch (error) {
    console.error('API /api/profile GET Error (returning fallback defaults):', error);
    return NextResponse.json({ profile: DEFAULT_PROFILE, offline: true });
  }
}

/**
 * PUT /api/profile
 * 
 * Update the master user's profile fields (partial update).
 * 
 * Request Body:
 * {
 *   updates: { monthlyIncome: 120000, age: 30, ... }
 * }
 */
export async function PUT(request) {
  try {
    const body = await request.json();
    const { updates } = body;

    if (!updates || typeof updates !== 'object' || Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: 'Missing or empty "updates" in request body.' },
        { status: 400 }
      );
    }

    const updated = await updateUserProfile(updates);

    return NextResponse.json({ profile: updated });
  } catch (error) {
    console.error('API /api/profile PUT Error:', error);
    const msg = error?.message || '';
    const isDbOffline = msg.includes('Server selection timed out') || msg.includes('ECONNREFUSED');
    const userMessage = isDbOffline
      ? 'MongoDB is not running on localhost:27017. Please start the MongoDB service (e.g. run "net start MongoDB" in an Administrator terminal or start it from services.msc) to save your settings.'
      : msg || 'Failed to update profile.';

    return NextResponse.json(
      { error: userMessage, isDbOffline },
      { status: 500 }
    );
  }
}
