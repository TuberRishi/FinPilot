import { NextResponse } from 'next/server';
import { getMonthlyReport } from '../../../../src/db/monthlyReportRepository.js';

/**
 * GET /api/reports/[id]
 * Fetch a single report by ID from monthlyReportRepository
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Missing report id' }, { status: 400 });
    }
    const report = await getMonthlyReport(id);
    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }
    return NextResponse.json({ report });
  } catch (error) {
    console.error('API /api/reports/[id] GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
