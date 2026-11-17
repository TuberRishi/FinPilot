import { NextResponse } from 'next/server';
import {
  listMonthlyReports,
  getMonthlyReport,
  getLatestReport,
  generateBaselineDossier,
} from '../../../../src/db/monthlyReportRepository.js';

/**
 * GET /api/reports/monthly
 * Returns monthly reports list or a specific report.
 * Query params: ?month=2026-08 (specific) or ?latest=true (most recent) or none (list all)
 * 
 * Auto-synthesizes a baseline report if none exists to eliminate empty states.
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');
    const latest = searchParams.get('latest') === 'true';

    if (month) {
      let report = await getMonthlyReport(month);
      if (!report) {
        report = await generateBaselineDossier(month);
      }
      return NextResponse.json({ report });
    }

    if (latest) {
      let report = await getLatestReport();
      if (!report) {
        report = await generateBaselineDossier();
      }
      return NextResponse.json({ report });
    }

    // List all reports
    let reports = await listMonthlyReports();
    if (!reports || reports.length === 0) {
      const baseline = await generateBaselineDossier();
      reports = [
        {
          reportId: baseline.reportId || `mrpt_${Date.now()}`,
          month: baseline.month,
          title: baseline.title,
          createdAt: new Date(),
          portfolioSnapshot: baseline.portfolioSnapshot,
        },
      ];
    }

    return NextResponse.json({ reports });
  } catch (error) {
    console.error('Error in monthly reports API (falling back to baseline dossier):', error);
    try {
      const fallbackReport = await generateBaselineDossier();
      return NextResponse.json({
        reports: [{
          reportId: 'mrpt_fallback',
          month: fallbackReport.month,
          title: fallbackReport.title,
          createdAt: new Date(),
          portfolioSnapshot: fallbackReport.portfolioSnapshot,
        }],
        report: fallbackReport,
      });
    } catch (innerErr) {
      return NextResponse.json(
        { error: 'Failed to synthesize monthly reports', details: innerErr.message },
        { status: 500 }
      );
    }
  }
}
