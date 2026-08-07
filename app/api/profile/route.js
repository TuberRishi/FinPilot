import { NextResponse } from 'next/server';
import {
  getUserProfile,
  updateUserProfile,
  ensureMasterUser,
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

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('API /api/profile GET Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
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
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
