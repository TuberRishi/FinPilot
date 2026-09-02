import { NextResponse } from 'next/server';
import { listMonthlyReports, getMonthlyReport, getLatestReport } from '../../../../src/db/monthlyReportRepository.js';

/**
 * GET /api/reports/monthly
 * Returns monthly reports list or a specific report.
 * Query params: ?month=2026-08 (specific) or ?latest=true (most recent) or none (list all)
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');
    const latest = searchParams.get('latest') === 'true';

    if (month) {
      const report = await getMonthlyReport(month);
      if (!report) {
        return NextResponse.json({ error: 'Report not found for this month' }, { status: 404 });
      }
      return NextResponse.json({ report });
    }

    if (latest) {
      const report = await getLatestReport();
      if (!report) {
        return NextResponse.json({ error: 'No reports available yet' }, { status: 404 });
      }
      return NextResponse.json({ report });
    }

    // List all reports
    const reports = await listMonthlyReports();
    return NextResponse.json({ reports });
  } catch (error) {
    console.error('Error fetching monthly reports:', error);
    return NextResponse.json(
      { error: 'Failed to fetch monthly reports' },
      { status: 500 }
    );
  }
}
