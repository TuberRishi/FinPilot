'use client';

import Link from 'next/link';
import { useEffect, useState, useCallback, useMemo } from 'react';

// ── Fallback data (shown while loading / on API error) ──
const FALLBACK_METRICS = [
  { label: 'Emergency Fund', current: '—', recommended: '6 months', score: 0, status: 'good', icon: 'verified_user', detail: 'Loading...' },
  { label: 'Expense Ratio', current: '—', recommended: '< 35%', score: 0, status: 'good', icon: 'account_balance_wallet', detail: 'Loading...' },
  { label: 'Savings Rate', current: '—', recommended: '> 20%', score: 0, status: 'good', icon: 'trending_up', detail: 'Loading...' },
  { label: 'Diversification', current: '—', recommended: '5+ classes', score: 0, status: 'good', icon: 'pie_chart', detail: 'Loading...' },
];

const FALLBACK_HISTORY = [
  { month: 'Jun', score: 68 }, { month: 'Jul', score: 71 }, { month: 'Aug', score: 74 },
  { month: 'Sep', score: 76 }, { month: 'Oct', score: 79 }, { month: 'Nov', score: 82 },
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
  const [lastCalculatedTime, setLastCalculatedTime] = useState('Just now');
  const [profile, setProfile] = useState(null);

  // What-If Sandbox State
  const [simExpenses, setSimExpenses] = useState(35000);
  const [simCash, setSimCash] = useState(150000);
  const [applyingSim, setApplyingSim] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Fetch health data from /api/health ──
  const fetchHealth = useCallback(async (isRecalc = false) => {
    if (isRecalc) setRecalculating(true);
    try {
      const [res, profRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/profile').then(r => r.json()).catch(() => null),
      ]);

      if (res.ok) {
        const data = await res.json();
        setHealthScore(data.healthScore || 0);
        setMetrics(data.metrics || FALLBACK_METRICS);
        setScoreHistory(data.scoreHistory || FALLBACK_HISTORY);
      }

      if (profRes?.profile) {
        setProfile(profRes.profile);
        setSimExpenses(profRes.profile.monthlyExpenses || 35000);
        setSimCash(profRes.profile.cashBalance ?? 150000);
      }

      const now = new Date();
      setLastCalculatedTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      if (isRecalc) showToast('Financial wellness recalculated from live ledger');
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

  // ── What-If Simulator Calculation ──
  const simulatedScore = useMemo(() => {
    const inc = profile?.monthlyIncome || 75000;
    const exp = Number(simExpenses) || 35000;
    const cash = Number(simCash) || 150000;
    const sav = Math.max(0, inc - exp);
    const savRate = inc > 0 ? (sav / inc) * 100 : 0;
    const outflow = inc > 0 ? (exp / inc) * 100 : 100;

    // Emergency score
    const months = exp > 0 ? cash / exp : 0;
    let emScore = months >= 6 ? 100 : months >= 3 ? 50 + ((months - 3) / 3) * 50 : (months / 3) * 50;
    emScore = Math.max(0, Math.min(100, Math.round(emScore)));

    // Outflow score
    let expScore;
    if (outflow <= 35) expScore = 100;
    else if (outflow <= 50) expScore = 60 + Math.round(((50 - outflow) / 15) * 40);
    else if (outflow <= 75) expScore = 30 + Math.round(((75 - outflow) / 25) * 30);
    else expScore = Math.max(0, Math.round((1 - outflow / 100) * 30));

    // Savings score
    let savScore;
    if (savRate >= 30) savScore = 100;
    else if (savRate >= 20) savScore = 70 + Math.round(((savRate - 20) / 10) * 30);
    else if (savRate >= 10) savScore = 40 + Math.round(((savRate - 10) / 10) * 30);
    else savScore = Math.max(0, Math.round((savRate / 10) * 40));

    // Diversification score from existing metric
    const divScore = metrics.find(m => m.label === 'Diversification')?.score || 60;

    const composite = Math.round(emScore * 0.25 + expScore * 0.25 + savScore * 0.30 + divScore * 0.20);
    return Math.max(10, Math.min(100, composite));
  }, [profile, simExpenses, simCash, metrics]);

  const scoreDelta = simulatedScore - healthScore;

  const handleApplySimulation = async () => {
    setApplyingSim(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updates: {
            monthlyExpenses: Number(simExpenses),
            cashBalance: Number(simCash),
          },
        }),
      });
      const data = await res.json();
      if (data.profile) {
        showToast('Applied simulation changes to your permanent profile!');
        await fetchHealth(true);
      } else {
        showToast('Failed to apply changes', 'error');
      }
    } catch {
      showToast('Error applying profile update', 'error');
    } finally {
      setApplyingSim(false);
    }
  };

  const handleResetSimulation = () => {
    if (profile) {
      setSimExpenses(profile.monthlyExpenses || 35000);
      setSimCash(profile.cashBalance ?? 150000);
      showToast('Simulation reset to active profile', 'info');
    }
  };

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>

      {/* ─── Header ─── */}
      <div className="health-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <div style={{
            width: 40, height: 40, borderRadius: 'var(--radius-sm)',
            background: 'rgba(62, 222, 178, 0.12)',
            border: '1px solid rgba(62, 222, 178, 0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--secondary)',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>favorite</span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
              <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em', margin: 0 }}>Financial Wellness</h1>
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
                BETA PREVIEW • LIVE DATA
              </span>
            </div>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', margin: '4px 0 0' }}>
              Unified 4-pillar stress-testing and prescriptive action plans backed by live balance-sheet ledgers
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--secondary)', display: 'inline-block', boxShadow: '0 0 8px var(--secondary)' }} />
            <span className="text-body-sm" style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>Last verified {lastCalculatedTime}</span>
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
              style={{ fontSize: 16, transition: 'transform 0.3s', transform: recalculating ? 'rotate(360deg)' : 'none' }}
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
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12 }}>
              <span className="text-label-sm" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-tertiary)', fontWeight: 600 }}>SSOT Wellness Engine</span>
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
              {healthScore >= 80
                ? 'High liquidity and low debt service ratio provide excellent shock insulation.'
                : healthScore >= 60
                ? 'Your financial health is above average. Liquid bank cash balances minor protection gaps.'
                : 'Consider augmenting liquid emergency savings to reach 6-month resilience.'}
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

          {/* Key AI Recommendation Banner */}
          {(() => {
            const weakMetric = (metrics && metrics.length > 0)
              ? (metrics.find(m => m.status === 'warning' || m.status === 'critical') || metrics.find(m => m.score < 80) || metrics[0])
              : null;
            const potentialPts = weakMetric?.status === 'critical' ? '+15 pts' : weakMetric?.status === 'warning' ? '+10 pts' : '+8 pts';
            const actionAdvice = !weakMetric
              ? 'Maintain your regular savings and balanced asset allocation to keep your portfolio on track.'
              : weakMetric.label === 'Emergency Fund'
              ? 'Augment liquid savings to 6 months of baseline expenses for maximum financial resilience.'
              : weakMetric.label === 'Expense Ratio'
              ? 'Streamline non-discretionary living costs to bring outflow ratio below the 35% safety threshold.'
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
                    href={`/dashboard/workspace?query=${encodeURIComponent(`How can I optimize my ${weakMetric?.label || 'Emergency Fund'} to increase my financial wellness score?`)}`}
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

        {/* ── Right Column: Health Metrics (2x2 Grid) + What-If Sandbox + 6-Month Trajectory ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          
          {/* Header Row: HEALTH METRICS */}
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

          {/* ─── Interactive What-If Health Sandbox Card ─── */}
          <div className="card" style={{ padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--secondary)' }}>tune</span>
                <div>
                  <h3 className="text-label-md" style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                    Interactive What-If Health Sandbox
                  </h3>
                  <span className="text-body-sm" style={{ color: 'var(--text-tertiary)', fontSize: 11 }}>
                    Simulate how expense pruning and cash buffers boost your score in real time
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  padding: '3px 10px', borderRadius: 'var(--radius-xs)',
                  background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                  fontFamily: 'var(--font-heading)', fontSize: 12, fontWeight: 600,
                  color: getScoreColor(simulatedScore),
                }}>
                  Simulated: {simulatedScore}/100
                </span>
                {scoreDelta !== 0 && (
                  <span style={{
                    fontSize: 11, fontWeight: 600,
                    color: scoreDelta > 0 ? 'var(--secondary)' : 'var(--danger)',
                  }}>
                    {scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta} pts
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              {/* Slider 1: Expenses */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Monthly Expenses</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>₹{Number(simExpenses).toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={15000}
                  max={100000}
                  step={2000}
                  value={simExpenses}
                  onChange={e => setSimExpenses(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--primary)' }}
                />
                <span style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Baseline: ₹{(profile?.monthlyExpenses || 35000).toLocaleString('en-IN')}/mo</span>
              </div>

              {/* Slider 2: Cash Buffer */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Liquid Cash Reserve</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>₹{Number(simCash).toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={25000}
                  max={500000}
                  step={10000}
                  value={simCash}
                  onChange={e => setSimCash(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--secondary)' }}
                />
                <span style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Current Balance: ₹{(profile?.cashBalance ?? 150000).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleResetSimulation}
                className="btn-ghost"
                style={{ padding: '6px 12px', fontSize: 12 }}
              >
                Reset
              </button>
              <button
                type="button"
                onClick={handleApplySimulation}
                disabled={applyingSim}
                className="btn-primary"
                style={{ padding: '6px 14px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}
              >
                {applyingSim ? 'Applying...' : 'Apply Numbers to Profile'}
              </button>
            </div>
          </div>

          {/* ─── 6-Month Score Trajectory ─── */}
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
