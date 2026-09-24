'use client';

// Icons: Material Symbols Outlined (Stitch design system)
import { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';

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

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>

      {/* ─── Header ─── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>favorite</span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
              <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em' }}>Financial Wellness</h1>
              <span className="badge" style={{ background: 'rgba(62, 222, 178, 0.1)', color: 'var(--secondary)', border: 'none', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>AI Evaluated</span>
            </div>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>Your overall financial health assessment and real-time stress index</p>
          </div>
        </div>
        <button
          className="btn-ghost"
          style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6 }}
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

      {/* ─── Score + Metrics Layout ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: 'var(--space-md)', alignItems: 'start' }}>
        {/* Left: Score Ring + Pillar Diagnostics */}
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
            <p className="text-headline-sm" style={{ marginTop: 16, fontWeight: 600, color: getScoreColor(healthScore) }}>
              {getScoreLabel(healthScore)}
            </p>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', textAlign: 'center', marginTop: 4 }}>
              {healthScore >= 60 ? 'Your financial health is above average' : healthScore >= 40 ? 'Your financial health needs attention' : 'Your financial health needs urgent attention'}
            </p>
          </div>

          {/* Pillar diagnostics */}
          <div className="card" style={{ padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            <h3 className="text-label-md" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Pillar Diagnostics</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {metrics.map(m => (
                <div key={m.label} style={{ padding: '10px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="text-body-sm">{m.label.split(' ')[0]}</span>
                  <span className="text-label-sm" style={{
                    padding: '2px 6px', borderRadius: 'var(--radius-xs)', fontWeight: 500,
                    background: m.status === 'warning' || m.status === 'critical' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(62, 222, 178, 0.1)',
                    color: m.status === 'warning' || m.status === 'critical' ? 'var(--warning)' : 'var(--secondary)',
                    textTransform: 'capitalize',
                  }}>{m.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Health Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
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
                  {metric.status}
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
      </div>

      {/* ─── Score Trajectory ─── */}
      <div className="card" style={{ padding: 'var(--space-md)' }}>
        <h3 className="text-headline-sm" style={{ fontWeight: 600, marginBottom: 'var(--space-md)' }}>6-Month Score Trajectory</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={scoreHistory} barSize={32}>
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#918fa1', fontSize: 12, fontFamily: 'var(--font-heading)' }} />
            <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#918fa1', fontSize: 11 }} />
            <Bar dataKey="score" radius={[4, 4, 0, 0]}>
              {scoreHistory.map((entry, i) => (
                <Cell key={i} fill={i === scoreHistory.length - 1 ? '#8781ff' : '#1f1f2a'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
