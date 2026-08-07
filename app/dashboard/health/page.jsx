'use client';

import { Heart, ShieldCheck, Wallet, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';

const healthScore = 72;

const metrics = [
  {
    label: 'Emergency Fund',
    current: '6 months',
    recommended: '6 months',
    score: 100,
    status: 'excellent',
    icon: ShieldCheck,
    detail: 'You have ₹3L saved — covering 6 months of expenses.',
  },
  {
    label: 'Debt-to-Income',
    current: '22%',
    recommended: '< 35%',
    score: 78,
    status: 'good',
    icon: Wallet,
    detail: 'Your EMIs are ₹27,500/mo against ₹1.25L income.',
  },
  {
    label: 'Savings Rate',
    current: '28%',
    recommended: '> 20%',
    score: 85,
    status: 'good',
    icon: TrendingUp,
    detail: 'You save ₹35K/mo out of ₹1.25L. Above average!',
  },
  {
    label: 'Insurance Coverage',
    current: '15x income',
    recommended: '20x income',
    score: 45,
    status: 'warning',
    icon: AlertTriangle,
    detail: 'Your life cover is ₹1.87Cr. Recommended: ₹2.5Cr.',
  },
];

function getStatusColor(status) {
  switch (status) {
    case 'excellent': return 'var(--success)';
    case 'good': return 'var(--accent)';
    case 'warning': return 'var(--warning)';
    case 'critical': return 'var(--danger)';
    default: return 'var(--text-secondary)';
  }
}

function getStatusBg(status) {
  switch (status) {
    case 'excellent': return 'var(--success-soft)';
    case 'good': return 'var(--accent-soft)';
    case 'warning': return 'var(--warning-soft)';
    case 'critical': return 'var(--danger-soft)';
    default: return 'var(--bg-elevated)';
  }
}

function getScoreLabel(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Needs Work';
  return 'Critical';
}

function getScoreColor(score) {
  if (score >= 80) return 'var(--success)';
  if (score >= 60) return 'var(--accent)';
  if (score >= 40) return 'var(--warning)';
  return 'var(--danger)';
}

export default function HealthPage() {
  const [mounted, setMounted] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    setMounted(true);
    // Animate the score counter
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
  }, []);

  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '12px',
          background: 'var(--accent-soft)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', color: 'var(--accent)',
        }}>
          <Heart size={20} />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Financial Wellness</h2>
          <p style={{ margin: 0, color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>Your overall financial health assessment</p>
        </div>
      </div>

      {/* Score Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px', marginBottom: '24px' }}>
        {/* Circular Score */}
        <div className="glass-panel" style={{
          padding: '32px', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          opacity: mounted ? 1 : 0,
          animation: mounted ? 'scaleIn 0.5s var(--ease-spring) forwards' : 'none',
        }}>
          <div style={{ position: 'relative', width: '160px', height: '160px' }}>
            <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
              {/* Background circle */}
              <circle cx="80" cy="80" r="70" fill="none" stroke="var(--bg-elevated)" strokeWidth="10" />
              {/* Score circle */}
              <circle
                cx="80" cy="80" r="70" fill="none"
                stroke={getScoreColor(animatedScore)}
                strokeWidth="10" strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.05s linear, stroke 0.3s ease' }}
              />
            </svg>
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'var(--font-display)', lineHeight: 1, color: getScoreColor(animatedScore) }}>
                {animatedScore}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>out of 100</span>
            </div>
          </div>
          <p style={{
            marginTop: '16px', fontSize: '1rem', fontWeight: 600,
            color: getScoreColor(healthScore),
          }}>
            {getScoreLabel(healthScore)}
          </p>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.82rem', textAlign: 'center', marginTop: '4px' }}>
            Your financial health is above average
          </p>
        </div>

        {/* Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {metrics.map((metric, i) => (
            <div key={metric.label} className="stat-card" style={{
              opacity: mounted ? 1 : 0,
              animation: mounted ? `fadeInUp 0.4s var(--ease-out) ${(i + 1) * 0.1}s forwards` : 'none',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: getStatusBg(metric.status), display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  color: getStatusColor(metric.status),
                }}>
                  <metric.icon size={18} />
                </div>
                <span style={{
                  fontSize: '0.72rem', fontWeight: 600, padding: '3px 10px',
                  borderRadius: 'var(--radius-full)', textTransform: 'capitalize',
                  background: getStatusBg(metric.status),
                  color: getStatusColor(metric.status),
                }}>
                  {metric.status}
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginBottom: '4px', fontWeight: 500 }}>{metric.label}</p>
              <p style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '8px' }}>{metric.current}</p>
              
              {/* Mini progress */}
              <div className="progress-track" style={{ height: '4px', marginBottom: '8px' }}>
                <div className="progress-fill" style={{
                  width: mounted ? `${metric.score}%` : '0%',
                  background: getStatusColor(metric.status),
                  transition: 'width 1s var(--ease-out)',
                }} />
              </div>
              
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', lineHeight: 1.4 }}>{metric.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
