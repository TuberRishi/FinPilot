/**
 * FinPilot AI — Financial Health API
 * 
 * GET /api/health
 * 
 * Delegates to the shared healthScore engine (SSOT) so that the
 * UI and AI Copilot always return identical scores and metrics.
 */

import { NextResponse } from 'next/server';
import { calculateHealthScore } from '@/src/lib/finance/healthScore';

export async function GET() {
  try {
    const result = await calculateHealthScore();

    return NextResponse.json({
      healthScore: result.healthScore,
      label: result.label,
      status: result.status,
      metrics: result.metrics,
      scoreHistory: result.scoreHistory,
    });
  } catch (error) {
    console.error('[API /health] Error calculating financial health:', error);
    return NextResponse.json(
      { error: 'Failed to calculate financial health', details: error.message },
      { status: 500 }
    );
  }
}
