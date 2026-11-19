import { NextResponse } from 'next/server';
import { listMonthlyReports } from '../../../src/db/monthlyReportRepository.js';
import { MASTER_USER_ID } from '../../../src/db/userRepository.js';

/**
 * GET /api/reports
 * Unified reports endpoint forwarding to monthly dossiers
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || MASTER_USER_ID;
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const reports = await listMonthlyReports(userId, limit);
    return NextResponse.json({ reports });
  } catch (error) {
    console.error('API /api/reports GET Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
