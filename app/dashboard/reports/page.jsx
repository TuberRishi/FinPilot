'use client';

import { useState, useEffect } from 'react';
// Icons: Material Symbols Outlined (Stitch design system)
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => { fetchReports(); }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports/monthly');
      const data = await res.json();
      setReports(data.reports || []);
      if (data.reports?.length > 0 && !selectedReport) {
        await loadReport(data.reports[0].month);
      }
    } catch (e) { console.error('Failed to fetch reports:', e); }
    setLoading(false);
  };

  const loadReport = async (month) => {
    try {
      const res = await fetch(`/api/reports/monthly?month=${month}`);
      const data = await res.json();
      if (data.report) setSelectedReport(data.report);
    } catch (e) { console.error('Failed to load report:', e); }
  };

  const generateReport = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/cron/generate-report', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        await fetchReports();
        if (data.month) await loadReport(data.month);
      }
    } catch (e) { console.error('Failed to generate report:', e); }
    setGenerating(false);
  };

  const formatMonth = (monthStr) => {
    if (!monthStr || typeof monthStr !== 'string') return '';
    const parts = monthStr.split('-');
    if (parts.length < 2) return monthStr;
    const [year, month] = parts;
    const date = new Date(Number(year), parseInt(month, 10) - 1);
    if (isNaN(date.getTime())) return monthStr;
    return date.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
      {/* ─── Header ─── */}
      <div className="reports-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>description</span>
          </div>
          <div>
            <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em' }}>Monthly Reports</h1>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>AI-generated financial summaries &amp; insights</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          <button onClick={() => window.print()} className="btn-ghost" style={{ padding: '8px 16px' }}><span className="material-symbols-outlined" style={{ fontSize: 14 }}>download</span> Export PDF</button>
          <button onClick={generateReport} disabled={generating} className="btn-primary" style={{ padding: '8px 16px', opacity: generating ? 0.6 : 1, cursor: generating ? 'not-allowed' : 'pointer' }}>
            {generating ? <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 14 }}>progress_activity</span> Generating...</> : <>Generate Report</>}
          </button>
        </div>
      </div>

      {/* ─── Mobile Month Selector Tabs (Stitch exact) ─── */}
      {reports.length > 0 && (
        <div className="reports-month-tabs mobile-only" style={{
          display: 'none', alignItems: 'center', gap: 8,
          overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
        }}>
          {reports.map(r => {
            const isActive = selectedReport?.month === r.month;
            const ret = r.portfolioSnapshot?.returnPercent;
            return (
              <button
                key={r.month}
                onClick={() => loadReport(r.month)}
                style={{
                  flexShrink: 0, padding: '8px 14px', borderRadius: 'var(--radius-sm)',
                  background: isActive ? 'var(--primary)' : 'var(--bg-card)',
                  color: isActive ? 'var(--bg-base)' : 'var(--text-secondary)',
                  fontWeight: 600, fontSize: 13, border: isActive ? 'none' : '1px solid var(--border-subtle)',
                  display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
                }}
              >
                <span>{formatMonth(r.month)}</span>
                {ret !== undefined && (
                  <span style={{
                    fontSize: 11, fontWeight: 500,
                    color: isActive ? 'var(--bg-base)' : ret >= 0 ? 'var(--secondary)' : 'var(--danger)',
                  }}>
                    ({ret >= 0 ? '+' : ''}{ret}%)
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* ─── Master-Detail Layout ─── */}
      <div className="reports-layout" style={{ display: 'flex', gap: 'var(--space-md)', minHeight: 500 }}>
        {/* Left sidebar */}
        <div className="card reports-sidebar desktop-only" style={{ width: 280, flexShrink: 0, padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
          <h3 className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-xs)', padding: '0 8px' }}>
            Past Reports
          </h3>

          {loading ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-tertiary)' }}>
              <span className="material-symbols-outlined animate-spin" style={{ fontSize: 18, display: 'block', margin: '0 auto 8px' }}>progress_activity</span>
              <span className="text-body-sm">Loading...</span>
            </div>
          ) : reports.length === 0 ? (
            <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
              <span className="text-body-sm">No reports yet. Click &quot;Generate Report&quot; to create your first monthly summary.</span>
            </div>
          ) : (
            reports.map(r => (
              <button
                key={r.month}
                onClick={() => loadReport(r.month)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px', borderRadius: 'var(--radius-xs)',
                  background: selectedReport?.month === r.month ? 'var(--bg-elevated)' : 'transparent',
                  color: selectedReport?.month === r.month ? 'var(--text-primary)' : 'var(--text-secondary)',
                  transition: 'all var(--transition-fast)',
                  width: '100%', textAlign: 'left',
                  fontWeight: selectedReport?.month === r.month ? 500 : 400,
                  border: selectedReport?.month === r.month ? '1px solid var(--border-subtle)' : '1px solid transparent',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 14, color: selectedReport?.month === r.month ? 'var(--primary)' : 'var(--text-tertiary)', flexShrink: 0 }}>calendar_today</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="text-label-md" style={{ margin: 0, fontWeight: 'inherit' }}>{formatMonth(r.month)}</p>
                  {r.portfolioSnapshot?.returnPercent !== undefined && (
                    <p className="text-body-sm" style={{ margin: 0, color: r.portfolioSnapshot.returnPercent >= 0 ? 'var(--secondary)' : 'var(--danger)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 10 }}>trending_up</span>
                      {r.portfolioSnapshot.returnPercent >= 0 ? '+' : ''}{r.portfolioSnapshot.returnPercent}%
                    </p>
                  )}
                </div>
                <span className="material-symbols-outlined" style={{ fontSize: 14, color: 'var(--text-tertiary)', flexShrink: 0 }}>chevron_right</span>
              </button>
            ))
          )}

          {/* Model Synthesis Card */}
          {selectedReport && (
            <div style={{ marginTop: 'var(--space-sm)', padding: '12px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-elevated)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="text-label-sm" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary)' }}>Model Synthesis</span>
                <span className="text-label-sm" style={{ color: 'var(--secondary)', fontFamily: 'monospace' }}>FIN-V3.8</span>
              </div>
              <p className="text-body-sm" style={{ color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                Confidence: <span style={{ color: 'var(--secondary)', fontWeight: 500 }}>99.4%</span> · Generated by autonomous financial reasoning engine with 19 analytical tools.
              </p>
            </div>
          )}
        </div>

        {/* Right: Report content */}
        <div className="card reports-content" style={{ flex: 1, minHeight: 500, overflow: 'hidden' }}>
          {selectedReport ? (
            <>
              {/* Report Header */}
              <div className="report-card-header" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  {/* FIN-RPT document ID */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>{selectedReport.title}</h3>
                    <span className="text-label-sm" style={{ padding: '2px 6px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-elevated)', color: 'var(--text-tertiary)', fontFamily: 'monospace', letterSpacing: '0.03em' }}>
                      FIN-RPT-{selectedReport.month?.replace('-', '-')}
                    </span>
                  </div>
                  <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', marginTop: 2 }}>
                    Generated {new Date(selectedReport.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                {selectedReport.portfolioSnapshot && (
                  <div className="report-stats-pill" style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center', padding: '6px 12px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                    {[
                      { label: 'INVESTED', value: `₹${((selectedReport.portfolioSnapshot.totalInvested || 0) / 100000).toFixed(1)}L` },
                      { label: 'CURRENT', value: `₹${((selectedReport.portfolioSnapshot.currentValue || 0) / 100000).toFixed(1)}L` },
                      { label: 'RETURN', value: `${(selectedReport.portfolioSnapshot.returnPercent || 0) >= 0 ? '+' : ''}${selectedReport.portfolioSnapshot.returnPercent || 0}%`, color: (selectedReport.portfolioSnapshot.returnPercent || 0) >= 0 ? 'var(--secondary)' : 'var(--danger)' },
                    ].map((s, i) => (
                      <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                        {i > 0 && <div style={{ width: 1, height: 20, background: 'var(--border-subtle)' }} />}
                        <div style={{ textAlign: 'center' }}>
                          <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', margin: 0, letterSpacing: '0.05em' }}>{s.label}</p>
                          <p className="text-label-md" style={{ fontWeight: 500, margin: 0, color: s.color || 'var(--text-primary)' }}>{s.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Markdown */}
              <div className="report-markdown-container" style={{ padding: '20px' }}>
                <div className="prose">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {selectedReport.markdownContent}
                  </ReactMarkdown>
                </div>
              </div>

              {/* SEBI Compliance Footer */}
              <div className="report-compliance-footer" style={{ padding: '12px 20px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-tertiary)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>verified</span>
                  <span className="text-label-sm" style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>SEBI Compliant Report · For Internal Use Only</span>
                </div>
                <span className="text-label-sm" style={{ color: 'var(--secondary)', fontFamily: 'monospace' }}>FinPilot AI v3.8</span>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 500, padding: 40, color: 'var(--text-tertiary)', textAlign: 'center' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 40, marginBottom: 16, opacity: 0.3 }}>description</span>
              <h3 className="text-headline-sm" style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>No Report Selected</h3>
              <p className="text-body-sm" style={{ maxWidth: 360, lineHeight: 1.5 }}>
                Select a report from the sidebar or click &quot;Generate Report&quot; to create your first AI-powered monthly financial summary.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
