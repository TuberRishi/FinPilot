import { NextResponse } from 'next/server';
import { getReport } from '../../../../src/lib/repositories/reportRepository.js';

/**
 * GET /api/reports/[id]
 * 
 * Fetch a single report by its reportId.
 * Returns the full report body.
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Missing report ID in URL.' },
        { status: 400 }
      );
    }

    const report = await getReport(id);

    if (!report) {
      return NextResponse.json(
        { error: `Report "${id}" not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      reportId: report.reportId,
      userId: report.userId,
      sessionId: report.sessionId,
      intent: report.intent,
      title: report.title,
      type: report.type,
      report: report.report,
      createdAt: report.createdAt,
    });

  } catch (error) {
    console.error('API /api/reports/[id] GET Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
