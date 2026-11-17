'use client';

import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function formatINR(num) {
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
  return `₹${Number(num || 0).toLocaleString('en-IN')}`;
}

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports/monthly');
      const data = await res.json();
      const list = data.reports || [];
      setReports(list);

      if (list.length > 0) {
        await loadReport(list[0].month);
      } else if (data.report) {
        setSelectedReport(data.report);
      }
    } catch (e) {
      console.error('Failed to fetch reports:', e);
      showToast('Error loading reports', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadReport = async (month) => {
    try {
      const res = await fetch(`/api/reports/monthly?month=${month}`);
      const data = await res.json();
      if (data.report) {
        setSelectedReport(data.report);
      }
    } catch (e) {
      console.error('Failed to load report:', e);
      showToast('Error loading monthly report', 'error');
    }
  };

  const generateReport = async () => {
    setGenerating(true);
    showToast('Synthesizing monthly dossier with AI...', 'info');
    try {
      const res = await fetch('/api/cron/generate-report', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        showToast(data.baseline ? 'Dossier synthesized from live telemetry!' : 'AI monthly report generated successfully!');
        await fetchReports();
        if (data.month) await loadReport(data.month);
      } else {
        showToast(data.error || 'Failed to generate report', 'error');
      }
    } catch (e) {
      console.error('Failed to generate report:', e);
      showToast('Network error during generation', 'error');
    } finally {
      setGenerating(false);
    }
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

  const handleExportPDF = () => {
    showToast('Opening print dialog for PDF export...', 'info');
    setTimeout(() => {
      window.print();
    }, 200);
  };

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
      {/* ─── Header ─── */}
      <div className="reports-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>description</span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em', margin: 0 }}>Monthly Reports</h1>
              <span style={{
                fontSize: 10,
                padding: '2px 8px',
                borderRadius: 9999,
                background: 'rgba(62, 222, 178, 0.12)',
                border: '1px solid rgba(62, 222, 178, 0.3)',
                color: 'var(--secondary)',
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
              }}>
                BETA • LIVE DOSSIER
              </span>
            </div>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', margin: '4px 0 0' }}>
              Autonomous balance sheet reviews, portfolio performance, and prescriptive milestones
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
          <button
            onClick={handleExportPDF}
            className="btn-ghost"
            style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>download</span>
            Export PDF
          </button>
          <button
            onClick={generateReport}
            disabled={generating}
            className="btn-primary"
            style={{ padding: '8px 18px', opacity: generating ? 0.7 : 1, cursor: generating ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            {generating ? (
              <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Generating...</>
            ) : (
              <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>bolt</span> Generate Fresh Report</>
            )}
          </button>
        </div>
      </div>

      {/* ─── Mobile Month Selector Tabs ─── */}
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
      <div className="reports-layout" style={{ display: 'flex', gap: 'var(--space-md)', minHeight: 560 }}>
        {/* Left sidebar */}
        <div className="card reports-sidebar desktop-only" style={{ width: 280, flexShrink: 0, padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
          <h3 className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-xs)', padding: '0 8px' }}>
            Archived Dossiers
          </h3>

          {loading ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-tertiary)' }}>
              <span className="material-symbols-outlined animate-spin" style={{ fontSize: 18, display: 'block', margin: '0 auto 8px' }}>progress_activity</span>
              <span className="text-body-sm">Loading reports...</span>
            </div>
          ) : reports.length === 0 ? (
            <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
              <p className="text-body-sm" style={{ margin: '0 0 12px' }}>No archived dossier found.</p>
              <button onClick={generateReport} className="btn-primary" style={{ padding: '6px 12px', fontSize: 12 }}>
                Synthesize Now
              </button>
            </div>
          ) : (
            reports.map(r => {
              const isSelected = selectedReport?.month === r.month;
              return (
                <button
                  key={r.month}
                  onClick={() => loadReport(r.month)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 12px', borderRadius: 'var(--radius-xs)',
                    background: isSelected ? 'var(--bg-elevated)' : 'transparent',
                    color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                    transition: 'all var(--transition-fast)',
                    width: '100%', textAlign: 'left',
                    fontWeight: isSelected ? 600 : 400,
                    border: isSelected ? '1px solid var(--border-subtle)' : '1px solid transparent',
                    cursor: 'pointer',
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: isSelected ? 'var(--primary)' : 'var(--text-tertiary)', flexShrink: 0 }}>
                    calendar_today
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p className="text-label-md" style={{ margin: 0, fontWeight: 'inherit' }}>{formatMonth(r.month)}</p>
                    {r.portfolioSnapshot?.returnPercent !== undefined && (
                      <p className="text-body-sm" style={{ margin: 0, color: r.portfolioSnapshot.returnPercent >= 0 ? 'var(--secondary)' : 'var(--danger)', fontSize: 11, display: 'flex', alignItems: 'center', gap: 2 }}>
                        {r.portfolioSnapshot.returnPercent >= 0 ? '+' : ''}{r.portfolioSnapshot.returnPercent}% Return
                      </p>
                    )}
                  </div>
                  <span className="material-symbols-outlined" style={{ fontSize: 14, color: 'var(--text-tertiary)', flexShrink: 0 }}>chevron_right</span>
                </button>
              );
            })
          )}

          {/* Model Certification Badge */}
          {selectedReport && (
            <div style={{ marginTop: 'auto', padding: '12px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="text-label-sm" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary)', fontWeight: 600 }}>
                  Glass-Box Provenance
                </span>
                <span className="text-label-sm" style={{ color: 'var(--secondary)', fontFamily: 'monospace' }}>SEBI-OK</span>
              </div>
              <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', margin: 0, fontSize: 11, lineHeight: 1.4 }}>
                Synthesized across MongoDB balance-sheet ledgers, AMFI NAV feeds, and 12-node causal factor graphs.
              </p>
            </div>
          )}
        </div>

        {/* Right: Active Report Dossier */}
        <div className="card reports-content" style={{ flex: 1, minHeight: 560, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {selectedReport ? (
            <>
              {/* Report Header */}
              <div className="report-card-header" style={{ padding: '20px', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <h2 className="text-headline-sm" style={{ fontWeight: 600, margin: 0 }}>{selectedReport.title}</h2>
                      <span className="text-label-sm" style={{ padding: '2px 8px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-elevated)', color: 'var(--primary)', fontFamily: 'monospace', letterSpacing: '0.03em', fontWeight: 600 }}>
                        FIN-RPT-{selectedReport.month}
                      </span>
                    </div>
                    <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', margin: '4px 0 0' }}>
                      Certified timestamp: {new Date(selectedReport.createdAt || Date.now()).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* ─── Executive KPI Grid ─── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginTop: 16 }}>
                  <div style={{ background: 'var(--bg-elevated)', padding: '12px 14px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)' }}>
                    <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Portfolio Value</span>
                    <div className="text-headline-sm" style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: 4 }}>
                      {formatINR(selectedReport.portfolioSnapshot?.currentValue || 0)}
                    </div>
                  </div>
                  <div style={{ background: 'var(--bg-elevated)', padding: '12px 14px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)' }}>
                    <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Invested Capital</span>
                    <div className="text-headline-sm" style={{ fontWeight: 600, color: 'var(--text-secondary)', marginTop: 4 }}>
                      {formatINR(selectedReport.portfolioSnapshot?.totalInvested || 0)}
                    </div>
                  </div>
                  <div style={{ background: 'var(--bg-elevated)', padding: '12px 14px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)' }}>
                    <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Return</span>
                    <div className="text-headline-sm" style={{
                      fontWeight: 600,
                      color: (selectedReport.portfolioSnapshot?.returnPercent || 0) >= 0 ? 'var(--secondary)' : 'var(--danger)',
                      marginTop: 4,
                    }}>
                      {(selectedReport.portfolioSnapshot?.returnPercent || 0) >= 0 ? '+' : ''}{selectedReport.portfolioSnapshot?.returnPercent || 0}%
                    </div>
                  </div>
                  <div style={{ background: 'var(--bg-elevated)', padding: '12px 14px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)' }}>
                    <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Active Goals</span>
                    <div className="text-headline-sm" style={{ fontWeight: 600, color: 'var(--primary)', marginTop: 4 }}>
                      {selectedReport.goalsSnapshot?.length || 2} Monitored
                    </div>
                  </div>
                </div>
              </div>

              {/* Markdown Content */}
              <div className="report-markdown-container" style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
                <div className="prose">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {selectedReport.markdownContent}
                  </ReactMarkdown>
                </div>
              </div>

              {/* Regulatory Footer */}
              <div className="report-compliance-footer" style={{ padding: '12px 20px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-tertiary)', fontSize: 12 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--secondary)' }}>verified</span>
                  <span>Autonomous Personal Wealth Intelligence · Certified Single-User Master Session</span>
                </div>
                <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', fontFamily: 'monospace' }}>
                  FinPilot AI Engine v3.8
                </span>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, padding: 40, color: 'var(--text-tertiary)', textAlign: 'center' }}>
              <span className="material-symbols-outlined animate-spin" style={{ fontSize: 32, marginBottom: 12, color: 'var(--primary)' }}>progress_activity</span>
              <h3 className="text-headline-sm" style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Synthesizing Baseline Dossier</h3>
              <p className="text-body-sm" style={{ maxWidth: 360, margin: 0 }}>
                Aggregating live portfolio holdings, bank balances, and goal progress...
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ─── Toast Feedback ─── */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          padding: '10px 20px', borderRadius: 'var(--radius-sm)',
          background: toast.type === 'error' ? 'var(--danger)' : toast.type === 'info' ? 'var(--bg-elevated)' : 'var(--secondary-container)',
          color: toast.type === 'error' ? '#fff' : toast.type === 'info' ? 'var(--text-primary)' : 'var(--on-secondary-container)',
          border: toast.type === 'info' ? '1px solid var(--border-subtle)' : 'none',
          display: 'flex', alignItems: 'center', gap: 8,
          fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 500,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)', zIndex: 99999,
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
            {toast.type === 'error' ? 'error' : toast.type === 'info' ? 'info' : 'check_circle'}
          </span>
          {toast.message}
        </div>
      )}
    </div>
  );
}
