'use client';

import { useState, useEffect } from 'react';
import { FileText, Calendar, TrendingUp, ChevronRight, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports/monthly');
      const data = await res.json();
      setReports(data.reports || []);

      // Auto-select the latest report
      if (data.reports?.length > 0 && !selectedReport) {
        await loadReport(data.reports[0].month);
      }
    } catch (e) {
      console.error('Failed to fetch reports:', e);
    }
    setLoading(false);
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
    }
  };

  const generateReport = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/cron/generate-report', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        await fetchReports();
        if (data.month) {
          await loadReport(data.month);
        }
      }
    } catch (e) {
      console.error('Failed to generate report:', e);
    }
    setGenerating(false);
  };

  const formatMonth = (monthStr) => {
    if (!monthStr) return '';
    const [year, month] = monthStr.split('-');
    const date = new Date(year, parseInt(month) - 1);
    return date.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '28px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: 'var(--radius-md)',
            background: 'var(--primary-soft)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <FileText size={22} color="var(--primary)" />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.5rem', fontFamily: 'var(--font-display)' }}>
              Monthly Reports
            </h2>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>
              AI-generated financial summaries & insights
            </p>
          </div>
        </div>

        <button
          onClick={generateReport}
          disabled={generating}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '10px 20px', borderRadius: 'var(--radius-full)',
            background: generating ? 'var(--bg-elevated)' : 'var(--primary)',
            color: generating ? 'var(--text-tertiary)' : 'white',
            fontWeight: 600, fontSize: '0.88rem',
            boxShadow: generating ? 'none' : 'var(--shadow-glow-primary)',
            cursor: generating ? 'not-allowed' : 'pointer',
            transition: 'all var(--transition-fast)',
          }}
        >
          {generating ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles size={16} />
              Generate Report
            </>
          )}
        </button>
      </div>

      <div style={{ display: 'flex', gap: '20px' }}>
        {/* Report List (Left Sidebar) */}
        <div style={{
          width: '260px', flexShrink: 0,
          background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)', padding: '16px',
          display: 'flex', flexDirection: 'column', gap: '4px',
        }}>
          <h3 style={{
            fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-tertiary)',
            textTransform: 'uppercase', letterSpacing: '0.06em',
            marginBottom: '8px', padding: '0 8px',
          }}>
            Past Reports
          </h3>

          {loading ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
              <Loader2 size={20} className="animate-spin" style={{ margin: '0 auto 8px' }} />
              Loading...
            </div>
          ) : reports.length === 0 ? (
            <div style={{
              padding: '24px 12px', textAlign: 'center',
              color: 'var(--text-tertiary)', fontSize: '0.84rem',
            }}>
              No reports yet. Click &quot;Generate Report&quot; to create your first monthly summary.
            </div>
          ) : (
            reports.map(r => (
              <button
                key={r.month}
                onClick={() => loadReport(r.month)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 12px', borderRadius: 'var(--radius-md)',
                  background: selectedReport?.month === r.month ? 'var(--primary-soft)' : 'transparent',
                  color: selectedReport?.month === r.month ? 'var(--text-primary)' : 'var(--text-secondary)',
                  transition: 'all var(--transition-fast)',
                  width: '100%', textAlign: 'left',
                  fontWeight: selectedReport?.month === r.month ? 600 : 400,
                }}
              >
                <Calendar size={16} style={{
                  color: selectedReport?.month === r.month ? 'var(--primary)' : 'var(--text-tertiary)',
                  flexShrink: 0,
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '0.85rem', margin: 0 }}>{formatMonth(r.month)}</p>
                  {r.portfolioSnapshot?.returnPercent !== undefined && (
                    <p style={{
                      fontSize: '0.72rem', margin: 0,
                      color: r.portfolioSnapshot.returnPercent >= 0 ? 'var(--success)' : 'var(--danger)',
                    }}>
                      <TrendingUp size={10} style={{ marginRight: '3px' }} />
                      {r.portfolioSnapshot.returnPercent >= 0 ? '+' : ''}{r.portfolioSnapshot.returnPercent}%
                    </p>
                  )}
                </div>
                <ChevronRight size={14} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
              </button>
            ))
          )}
        </div>

        {/* Report Content (Main) */}
        <div style={{
          flex: 1,
          background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)',
          minHeight: '500px',
        }}>
          {selectedReport ? (
            <>
              {/* Report Header */}
              <div style={{
                padding: '20px 28px', borderBottom: '1px solid var(--border-subtle)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <h3 style={{
                    fontSize: '1.1rem', fontWeight: 700, margin: 0,
                    fontFamily: 'var(--font-display)',
                  }}>
                    {selectedReport.title}
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', margin: '4px 0 0' }}>
                    Generated {new Date(selectedReport.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>

                {/* Portfolio snapshot badge */}
                {selectedReport.portfolioSnapshot && (
                  <div style={{
                    display: 'flex', gap: '16px', alignItems: 'center',
                    padding: '8px 16px', borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                  }}>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)', margin: 0 }}>INVESTED</p>
                      <p style={{ fontSize: '0.88rem', fontWeight: 600, margin: 0 }}>
                        ₹{((selectedReport.portfolioSnapshot.totalInvested || 0) / 100000).toFixed(1)}L
                      </p>
                    </div>
                    <div style={{ width: '1px', height: '28px', background: 'var(--border-subtle)' }} />
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)', margin: 0 }}>CURRENT</p>
                      <p style={{ fontSize: '0.88rem', fontWeight: 600, margin: 0 }}>
                        ₹{((selectedReport.portfolioSnapshot.currentValue || 0) / 100000).toFixed(1)}L
                      </p>
                    </div>
                    <div style={{ width: '1px', height: '28px', background: 'var(--border-subtle)' }} />
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)', margin: 0 }}>RETURN</p>
                      <p style={{
                        fontSize: '0.88rem', fontWeight: 600, margin: 0,
                        color: (selectedReport.portfolioSnapshot.returnPercent || 0) >= 0 ? 'var(--success)' : 'var(--danger)',
                      }}>
                        {(selectedReport.portfolioSnapshot.returnPercent || 0) >= 0 ? '+' : ''}
                        {selectedReport.portfolioSnapshot.returnPercent || 0}%
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Markdown content */}
              <div style={{ padding: '28px' }}>
                <div className="prose">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {selectedReport.markdownContent}
                  </ReactMarkdown>
                </div>
              </div>
            </>
          ) : (
            <div style={{
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              height: '100%', minHeight: '500px', padding: '40px',
              color: 'var(--text-tertiary)', textAlign: 'center',
            }}>
              <FileText size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                No Report Selected
              </h3>
              <p style={{ fontSize: '0.88rem', maxWidth: '360px', lineHeight: 1.5 }}>
                Select a report from the sidebar or click &quot;Generate Report&quot; to create your first AI-powered monthly financial summary.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
