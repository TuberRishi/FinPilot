'use client';

import Link from 'next/link';
// Icons: Material Symbols Outlined (Stitch design system)
import { useEffect, useState, useCallback, useMemo } from 'react';

// ── Fallback data (shown while loading / on API error) ──
const FALLBACK_METRICS = [
  { label: 'Emergency Fund', current: '—', recommended: '6 months', score: 0, status: 'good', icon: 'verified_user', detail: 'Loading...' },
  { label: 'Debt-to-Income', current: '—', recommended: '< 35%', score: 0, status: 'good', icon: 'account_balance_wallet', detail: 'Loading...' },
  { label: 'Savings Rate', current: '—', recommended: '> 20%', score: 0, status: 'good', icon: 'trending_up', detail: 'Loading...' },
  { label: 'Diversification', current: '—', recommended: '5+ classes', score: 0, status: 'good', icon: 'pie_chart', detail: 'Loading...' },
];

const FALLBACK_HISTORY = [
  { month: 'Apr', score: 0 }, { month: 'May', score: 0 }, { month: 'Jun', score: 0 },
  { month: 'Jul', score: 0 }, { month: 'Aug', score: 0 }, { month: 'Sep', score: 0 },
];

function getStatusColor(status) {
  switch (status) {
    case 'excellent': return 'var(--secondary)';
    case 'good': return 'var(--primary)';
    case 'warning': return 'var(--warning)';
    case 'critical': return 'var(--danger)';
    default: return 'var(--text-secondary)';
  }
}

function getScoreColor(score) {
  if (score >= 80) return 'var(--secondary)';
  if (score >= 60) return 'var(--primary)';
  if (score >= 40) return 'var(--warning)';
  return 'var(--danger)';
}

function getScoreLabel(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Needs Work';
  return 'Critical';
}

export default function HealthPage() {
  const [healthScore, setHealthScore] = useState(0);
  const [metrics, setMetrics] = useState(FALLBACK_METRICS);
  const [scoreHistory, setScoreHistory] = useState(FALLBACK_HISTORY);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [lastCalculatedTime, setLastCalculatedTime] = useState('09:41 AM');

  // ── Fetch health data from /api/health ──
  const fetchHealth = useCallback(async (isRecalc = false) => {
    if (isRecalc) setRecalculating(true);
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      setHealthScore(data.healthScore || 0);
      setMetrics(data.metrics || FALLBACK_METRICS);
      setScoreHistory(data.scoreHistory || FALLBACK_HISTORY);
      const now = new Date();
      setLastCalculatedTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (err) {
      console.error('[HealthPage] Failed to fetch health data:', err);
    } finally {
      setLoading(false);
      setRecalculating(false);
    }
  }, []);

  useEffect(() => { fetchHealth(); }, [fetchHealth]);

  // ── Animate score ring ──
  useEffect(() => {
    setAnimatedScore(0);
    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      if (current >= healthScore) {
        setAnimatedScore(healthScore);
        clearInterval(interval);
      } else {
        setAnimatedScore(current);
      }
    }, 20);
    return () => clearInterval(interval);
  }, [healthScore]);

  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // ── 6-Month Trajectory Delta ──
  const trajectoryDelta = useMemo(() => {
    if (!scoreHistory || scoreHistory.length === 0) return { delta: 0, text: '+0 pts overall' };
    const first = scoreHistory[0]?.score || 0;
    const last = scoreHistory[scoreHistory.length - 1]?.score || healthScore;
    const d = last - first;
    return {
      delta: d,
      text: `${d >= 0 ? `+${d}` : d} pts overall`,
    };
  }, [scoreHistory, healthScore]);

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>

      {/* ─── Header (Stitch Exact: Status + Recalculate) ─── */}
      <div className="health-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 'var(--radius-sm)',
            background: 'rgba(62, 222, 178, 0.12)',
            border: '1px solid rgba(62, 222, 178, 0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--secondary)',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>favorite</span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
              <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em' }}>Financial Wellness</h1>
              <span style={{
                fontSize: 10,
                padding: '2px 8px',
                borderRadius: 9999,
                background: 'rgba(99, 102, 241, 0.15)',
                border: '1px solid rgba(99, 102, 241, 0.35)',
                color: '#a5b4fc',
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
              }}>
                PREVIEW • FUTURE SCOPE
              </span>
            </div>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>
              Experimental composite health diagnostic. Unified 4-pillar stress-testing and prescriptive action plans are synthesized via the <Link href="/dashboard/workspace" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>AI Workspace</Link> (Thesis Chapter 8).
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--secondary)', display: 'inline-block', boxShadow: '0 0 8px var(--secondary)' }} />
            <span className="text-body-sm" style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>Last calculated today, {lastCalculatedTime}</span>
          </div>
          <button
            className="btn-ghost"
            style={{
              padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6,
              borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', background: 'var(--bg-elevated)',
            }}
            onClick={() => fetchHealth(true)}
            disabled={recalculating}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 14, transition: 'transform 0.3s', transform: recalculating ? 'rotate(360deg)' : 'none' }}
            >refresh</span>
            {recalculating ? 'Recalculating...' : 'Recalculate'}
          </button>
        </div>
      </div>

      {/* ─── Score + Metrics 2-Column Split Layout ─── */}
      <div className="resp-grid-split" style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: 'var(--space-md)', alignItems: 'start' }}>
        
        {/* ── Left Column: Composite Engine + Pillar Diagnostics + Key AI Action ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div className="card" style={{ padding: 'var(--space-lg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            {/* Composite Engine label — Stitch exact */}
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12 }}>
              <span className="text-label-sm" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-tertiary)' }}>Composite Engine</span>
              <span className="text-label-sm" style={{ color: 'var(--secondary)', fontFamily: 'monospace' }}>FIN-V3.8</span>
            </div>
            <div style={{ position: 'relative', width: 160, height: 160 }}>
              <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="80" cy="80" r="70" fill="none" stroke="var(--bg-elevated)" strokeWidth="8" />
                <circle
                  cx="80" cy="80" r="70" fill="none"
                  stroke={getScoreColor(animatedScore)}
                  strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 0.05s linear, stroke 0.3s ease' }}
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 36, fontWeight: 700, fontFamily: 'var(--font-heading)', lineHeight: 1, color: getScoreColor(animatedScore) }}>
                  {animatedScore}
                </span>
                <span className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>out of 100</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 16 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: getScoreColor(healthScore) }} />
              <p className="text-headline-sm" style={{ fontWeight: 600, color: getScoreColor(healthScore), margin: 0 }}>
                {getScoreLabel(healthScore)}
              </p>
            </div>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', textAlign: 'center', marginTop: 6, lineHeight: 1.4, maxWidth: 280 }}>
              {healthScore >= 60
                ? 'Your financial health is above average. Strong liquidity balances minor protection gaps.'
                : healthScore >= 40
                ? 'Your financial health needs attention. Consider augmenting liquid savings.'
                : 'Your financial health needs urgent attention. High outflow debt ratio.'}
            </p>
          </div>

          {/* Pillar diagnostics */}
          <div className="card" style={{ padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <h3 className="text-label-md" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0, fontWeight: 600 }}>Pillar Diagnostics</h3>
              <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', fontSize: 11 }}>4 Assessed</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {metrics.map(m => (
                <div key={m.label} style={{ padding: '10px 12px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="text-body-sm" style={{ fontSize: 13, color: 'var(--text-primary)' }}>{m.label.split(' ')[0]}</span>
                  <span className="text-label-sm" style={{
                    padding: '2px 8px', borderRadius: 'var(--radius-xs)', fontWeight: 500, fontSize: 11,
                    background: m.status === 'warning' || m.status === 'critical' ? 'rgba(245, 158, 11, 0.12)' : 'rgba(62, 222, 178, 0.12)',
                    color: m.status === 'warning' || m.status === 'critical' ? 'var(--warning)' : 'var(--secondary)',
                    textTransform: 'capitalize',
                  }}>{m.status === 'warning' ? 'Needs Work' : m.status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Key AI Recommendation Banner (Stitch exact) */}
          {(() => {
            const weakMetric = (metrics && metrics.length > 0)
              ? (metrics.find(m => m.status === 'warning' || m.status === 'critical') || metrics.find(m => m.score < 80) || metrics[0])
              : null;
            const potentialPts = weakMetric?.status === 'critical' ? '+15 pts' : weakMetric?.status === 'warning' ? '+10 pts' : '+8 pts';
            const actionAdvice = !weakMetric
              ? 'Maintain your regular savings and balanced asset allocation to keep your portfolio on track.'
              : weakMetric.label === 'Emergency Fund'
              ? 'Augment liquid savings to 6 months of baseline expenses for maximum financial resilience.'
              : weakMetric.label === 'Debt-to-Income'
              ? 'Pay down highest-interest liabilities to bring debt service ratio below the 30% safety threshold.'
              : weakMetric.label === 'Savings Rate'
              ? 'Increase monthly automated SIP contributions by ₹2,500 to achieve optimal savings momentum.'
              : 'Broaden asset allocation into Sovereign Gold and Debt to balance equity market volatility.';
            return (
              <div className="card" style={{
                padding: 'var(--space-md)',
                background: 'var(--bg-container-low, #1b1b24)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                display: 'flex', alignItems: 'flex-start', gap: 12,
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 'var(--radius-xs)',
                  background: 'rgba(196, 192, 255, 0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--primary)', flexShrink: 0, marginTop: 2,
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>lightbulb</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className="text-label-sm" style={{ color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Primary AI Action
                    </span>
                    <span style={{
                      padding: '1px 6px', borderRadius: 'var(--radius-xs)',
                      background: 'rgba(62, 222, 178, 0.15)', color: 'var(--secondary)',
                      fontSize: 10, fontWeight: 600,
                    }}>
                      {potentialPts}
                    </span>
                  </div>
                  <p className="text-body-sm" style={{ color: 'var(--text-primary)', margin: '0 0 8px 0', lineHeight: 1.4 }}>
                    {actionAdvice}
                  </p>
                  <Link
                    href={`/dashboard/workspace?q=${encodeURIComponent(`How can I improve my ${weakMetric.label} to increase my financial health score?`)}`}
                    className="text-label-sm"
                    style={{
                      color: 'var(--primary)', fontWeight: 600, display: 'inline-flex',
                      alignItems: 'center', gap: 4, textDecoration: 'none',
                    }}
                  >
                    <span>Simulate in AI Workspace</span>
                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>arrow_forward</span>
                  </Link>
                </div>
              </div>
            );
          })()}
        </div>

        {/* ── Right Column: Health Metrics (2x2 Grid) + 6-Month Score Trajectory ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          
          {/* Header Row: HEALTH METRICS | Monthly Benchmark Thresholds */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--text-tertiary)' }}>grid_view</span>
              <span className="text-label-sm" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-tertiary)', fontWeight: 600 }}>Health Metrics</span>
            </div>
            <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>Monthly Benchmark Thresholds</span>
          </div>

          {/* 2x2 Metric Cards Grid */}
          <div className="resp-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            {metrics.map(metric => (
              <div key={metric.label} className="card" style={{ padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-elevated)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', color: getStatusColor(metric.status),
                  }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{metric.icon}</span>
                  </div>
                  <span style={{
                    padding: '2px 8px', borderRadius: 'var(--radius-xs)',
                    fontSize: 10, fontWeight: 500, textTransform: 'capitalize',
                    fontFamily: 'var(--font-heading)',
                    background: metric.status === 'excellent' ? 'rgba(62, 222, 178, 0.1)' :
                      metric.status === 'good' ? 'rgba(196, 192, 255, 0.1)' :
                        metric.status === 'warning' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: getStatusColor(metric.status),
                  }}>
                    {metric.status === 'warning' ? 'Needs Work' : metric.status}
                  </span>
                </div>
                <div>
                  <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{metric.label}</p>
                  <p className="text-headline-md" style={{ fontWeight: 600 }}>{metric.current}</p>
                </div>
                <div className="progress-track" style={{ height: 4 }}>
                  <div style={{
                    width: `${metric.score}%`, height: '100%', borderRadius: 'var(--radius-full)',
                    background: getStatusColor(metric.status), transition: 'width 1s var(--ease-out)',
                  }} />
                </div>
                <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', lineHeight: 1.4 }}>{metric.detail}</p>
              </div>
            ))}
          </div>

          {/* ─── 6-Month Score Trajectory (Stitch Exact: Placed in Right Column under Metrics) ─── */}
          <div className="card" style={{ padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--text-secondary)' }}>monitoring</span>
                <h3 className="text-label-md" style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>6-Month Score Trajectory</h3>
              </div>
              <span style={{
                fontSize: 12, fontWeight: 600,
                color: trajectoryDelta.delta >= 0 ? 'var(--secondary)' : 'var(--warning)',
                fontFamily: 'var(--font-heading)',
              }}>
                {trajectoryDelta.text}
              </span>
            </div>

            {/* 6 Monthly Score Snapshot Blocks */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10, alignItems: 'end' }}>
              {scoreHistory.map((item, idx) => {
                const isCurrent = idx === scoreHistory.length - 1;
                return (
                  <div key={item.month || idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                    <span style={{
                      fontSize: 12,
                      fontWeight: isCurrent ? 700 : 500,
                      color: isCurrent ? 'var(--secondary)' : 'var(--text-secondary)',
                      fontFamily: 'var(--font-heading)',
                    }}>
                      {item.score}
                    </span>
                    <div style={{
                      width: '100%',
                      height: 42,
                      borderRadius: 'var(--radius-xs)',
                      background: isCurrent ? 'var(--secondary)' : 'var(--bg-elevated)',
                      border: isCurrent ? 'none' : '1px solid var(--border-subtle)',
                      boxShadow: isCurrent ? '0 0 16px rgba(62, 222, 178, 0.25)' : 'none',
                      transition: 'all 0.3s ease',
                    }} />
                    <span style={{
                      fontSize: 11,
                      fontWeight: isCurrent ? 600 : 500,
                      color: isCurrent ? 'var(--text-primary)' : 'var(--text-tertiary)',
                      textTransform: 'capitalize',
                      fontFamily: 'var(--font-heading)',
                    }}>
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
