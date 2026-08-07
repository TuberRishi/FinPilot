import { NextResponse } from 'next/server';
import {
  listUserSessions,
  deleteSession,
} from '../../../src/lib/repositories/sessionRepository.js';

/**
 * GET /api/sessions?userId=...&limit=20
 * 
 * List recent chat sessions for a user.
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing "userId" query parameter.' },
        { status: 400 }
      );
    }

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
