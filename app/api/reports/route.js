import { NextResponse } from 'next/server';
import { listUserReports } from '../../../src/lib/repositories/reportRepository.js';

/**
 * GET /api/reports?userId=...&limit=20
 * 
 * List recent reports for a user.
 * Returns summary metadata (no full report body to keep responses lean).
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

    const reports = await listUserReports(userId, limit);

    return NextResponse.json({ reports });

  } catch (error) {
    console.error('API /api/reports GET Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
