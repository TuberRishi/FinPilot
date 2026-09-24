import { NextResponse } from 'next/server';
import {
  listUserSessions,
  getSessionWithMessages,
  deleteSession,
} from '../../../src/lib/repositories/sessionRepository.js';
import { MASTER_USER_ID } from '../../../src/db/userRepository.js';

/**
 * GET /api/sessions
 * 
 * Two modes:
 *   ?sessionId=xyz   → Returns the full session with all messages
 *   ?userId=xyz      → Lists recent sessions (default: master_user)
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    const userId = searchParams.get('userId') || MASTER_USER_ID;
    const limit = parseInt(searchParams.get('limit') || '30', 10);

    // Mode 1: Fetch a specific session with full message history
    if (sessionId) {
      const session = await getSessionWithMessages(sessionId);
      if (!session) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 });
      }
      return NextResponse.json({ session });
    }

    // Mode 2: List recent sessions for the user
    const sessions = await listUserSessions(userId, limit);
    return NextResponse.json({ sessions });

  } catch (error) {
    console.error('API /api/sessions GET Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/sessions?sessionId=...
 * 
 * Delete a specific session.
 */
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Missing "sessionId" query parameter.' },
        { status: 400 }
      );
    }

    await deleteSession(sessionId);

    return NextResponse.json({ success: true, deleted: sessionId });

  } catch (error) {
    console.error('API /api/sessions DELETE Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

