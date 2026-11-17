import { NextResponse } from 'next/server';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { getHoldings, getPortfolioSummary } from '../../../../src/db/portfolioRepository.js';
import { getGoals } from '../../../../src/db/goalRepository.js';
import { getNotificationsSince } from '../../../../src/db/notificationRepository.js';
import { saveMonthlyReport, generateBaselineDossier } from '../../../../src/db/monthlyReportRepository.js';

/**
 * POST /api/cron/generate-report
 * 
 * Generates a comprehensive AI-written monthly financial report.
 * Falls back deterministically to live telemetry baseline if API is unavailable.
 */
export async function POST(request) {
  const now = new Date();
  const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthName = now.toLocaleString('en-IN', { month: 'long', year: 'numeric' });

  try {
    // ─── 1. Gather all data ───
    const [holdings, portfolioSummary, goals, notifications] = await Promise.all([
      getHoldings().catch(() => []),
      getPortfolioSummary().catch(() => ({ totalInvested: 0, totalCurrentValue: 0, overallReturnPct: 0 })),
      getGoals().catch(() => []),
      getNotificationsSince(30).catch(() => []),
    ]);

    // Check if API key is present; if not, immediately generate baseline
    if (!process.env.GOOGLE_API_KEY) {
      const baseline = await generateBaselineDossier(monthStr);
      return NextResponse.json({
        success: true,
        reportId: baseline.reportId,
        month: monthStr,
        title: baseline.title,
        baseline: true,
        message: 'Report synthesized from live telemetry.',
      });
    }

    // ─── 2. Build context for the AI ───
    const portfolioContext = holdings.length > 0
      ? holdings.map(h => `- ${h.name} (${h.type}): Invested ₹${(h.invested / 100000).toFixed(1)}L, Current ₹${(h.current / 100000).toFixed(1)}L, Return ${h.returnPct > 0 ? '+' : ''}${h.returnPct}%`).join('\n')
      : 'No holdings found.';

    const goalsContext = goals.length > 0
      ? goals.map(g => {
          const progress = (g.target || 0) > 0 ? Math.round(((g.current || 0) / g.target) * 100) : 0;
          return `- ${g.emoji || '🎯'} ${g.name}: ₹${((g.current || 0) / 100000).toFixed(1)}L / ₹${((g.target || 0) / 100000).toFixed(1)}L (${progress}%) — Deadline: ${g.deadline || 'Not set'}`;
        }).join('\n')
      : 'No active goals.';

    const newsContext = notifications.length > 0
      ? notifications.map(n => `- [${n.severity?.toUpperCase() || 'INFO'}] ${n.title}: ${n.sourceHeadline || n.message?.substring(0, 100)}`).join('\n')
      : 'No major market events this month.';

    const highlightHeadlines = notifications
      .filter(n => n.severity === 'high')
      .map(n => n.sourceHeadline || n.title)
      .slice(0, 5);

    // ─── 3. Generate the report with Gemini ───
    const llm = new ChatGoogleGenerativeAI({
      model: 'gemini-3.6-flash',
      temperature: 0.3,
      maxOutputTokens: 4096,
      apiKey: process.env.GOOGLE_API_KEY,
    });

    const systemPrompt = `You are FinPilot, a premium AI financial advisor. Write a detailed, professional monthly financial report for the user.

The report should be in Markdown and include these sections:
1. **Executive Summary** — 2-3 sentence overview of the month
2. **Portfolio Performance** — How their investments did, which grew, which declined
3. **Goal Progress** — Update on each financial goal with recommendations
4. **Market Events & Impact** — How major news events affected their portfolio (connect the dots)
5. **Key Highlights** — The most important 3-5 events from the month
6. **Recommendations for Next Month** — Actionable advice (rebalancing, new SIPs, goal adjustments)
7. **Risk Assessment** — Any emerging risks they should watch

Use Indian financial context (₹, Nifty, SIP, ELSS, Section 80C, etc.).
Use data-driven insights, not generic advice.
Keep the tone professional but approachable.
Use tables, bullet points, and bold text for readability.`;

    const userPrompt = `Generate the monthly financial report for **${monthName}**.

## Portfolio Data
Total Invested: ₹${((portfolioSummary.totalInvested || 0) / 100000).toFixed(1)}L
Current Value: ₹${((portfolioSummary.totalCurrentValue || 0) / 100000).toFixed(1)}L
Overall Return: ${portfolioSummary.overallReturnPct || 0}%

### Holdings
${portfolioContext}

## Financial Goals
${goalsContext}

## Market Events This Month
${newsContext}

Generate the full report now.`;

    const result = await llm.invoke([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    let markdownContent = '';
    if (typeof result?.content === 'string') {
      markdownContent = result.content;
    } else if (Array.isArray(result?.content)) {
      markdownContent = result.content
        .map(b => (b && typeof b === 'object' ? b.text || b.content || '' : String(b || '')))
        .filter(Boolean)
        .join('\n\n');
    } else if (result?.content && typeof result.content === 'object') {
      markdownContent = result.content.text || result.content.content || JSON.stringify(result.content);
    } else {
      markdownContent = String(result?.content || '');
    }

    // ─── 4. Save the report ───
    const report = await saveMonthlyReport({
      month: monthStr,
      title: `Monthly Financial Report — ${monthName}`,
      markdownContent,
      highlights: highlightHeadlines,
      portfolioSnapshot: {
        totalInvested: portfolioSummary.totalInvested || 0,
        currentValue: portfolioSummary.totalCurrentValue || 0,
        returnPercent: portfolioSummary.overallReturnPct || 0,
      },
      goalsSnapshot: goals.map(g => ({
        name: g.name,
        progress: (g.target || 0) > 0 ? Math.round(((g.current || 0) / g.target) * 100) : 0,
      })),
    });

    return NextResponse.json({
      success: true,
      reportId: report.reportId,
      month: monthStr,
      title: report.title,
      contentLength: markdownContent.length,
      generatedAt: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error generating monthly report with AI, falling back to deterministic baseline:', error);
    try {
      const fallbackReport = await generateBaselineDossier(monthStr);
      return NextResponse.json({
        success: true,
        reportId: fallbackReport.reportId || `mrpt_baseline_${Date.now()}`,
        month: monthStr,
        title: fallbackReport.title,
        baseline: true,
        message: 'Synthesized from live database telemetry.',
      });
    } catch (innerErr) {
      return NextResponse.json(
        { error: 'Failed to generate report', details: innerErr.message },
        { status: 500 }
      );
    }
  }
}
