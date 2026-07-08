import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { calculateHealthScore, formatINRFull } from '../data/calculators';
import GaugeChart from '../components/GaugeChart';
import { Heart, TrendingUp, AlertCircle, CheckCircle2, Shield, Wallet, PiggyBank, BadgeDollarSign, Landmark, ArrowRight, HelpCircle } from 'lucide-react';

export default function FinancialHealth() {
  const [inputs, setInputs] = useState({
    monthlyIncome: 80000,
    monthlyExpenses: 45000,
    monthlySavings: 15000,
    monthlyEMIs: 8000,
    emergencyFund: 150000,
    hasInsurance: true,
    monthlyInvestments: 10000,
  });

  const update = (key, value) => setInputs(prev => ({ ...prev, [key]: value }));

  const result = useMemo(() => calculateHealthScore(inputs), [inputs]);

  const statusColors = { good: 'var(--success)', warning: 'var(--warning)', danger: 'var(--danger)' };
  const statusBg = { good: 'hsla(145, 65%, 45%, 0.12)', warning: 'hsla(40, 95%, 55%, 0.12)', danger: 'hsla(0, 75%, 55%, 0.12)' };

  const catIcons = {
    'Savings Rate': PiggyBank,
    'Debt-to-Income': Wallet,
    'Emergency Fund': Shield,
    'Investment Rate': TrendingUp,
    'Insurance Cover': Heart,
  };

  return (
    <div>
      <div className="page-header">
        <h1>Financial Wellness</h1>
        <p>Measure your financial wellness across key dimensions. Every score has a clear target and action plan.</p>
      </div>

      <div className="calc-layout">
        {/* Inputs */}
        <div className="card">
          <div className="calc-inputs">
            <div className="slider-container">
              <div className="slider-header">
                <label>Monthly Income</label>
                <span className="slider-value">{formatINRFull(inputs.monthlyIncome)}</span>
              </div>
              <input type="range" min={10000} max={500000} step={5000} value={inputs.monthlyIncome} onChange={(e) => update('monthlyIncome', Number(e.target.value))} />
            </div>

            <div className="slider-container">
              <div className="slider-header">
                <label>Monthly Expenses</label>
                <span className="slider-value">{formatINRFull(inputs.monthlyExpenses)}</span>
              </div>
              <input type="range" min={5000} max={400000} step={2000} value={inputs.monthlyExpenses} onChange={(e) => update('monthlyExpenses', Number(e.target.value))} />
            </div>

            <div className="slider-container">
              <div className="slider-header">
                <label>Monthly Savings</label>
                <span className="slider-value">{formatINRFull(inputs.monthlySavings)}</span>
              </div>
              <input type="range" min={0} max={200000} step={1000} value={inputs.monthlySavings} onChange={(e) => update('monthlySavings', Number(e.target.value))} />
            </div>

            <div className="slider-container">
              <div className="slider-header">
                <label>Monthly EMIs</label>
                <span className="slider-value">{formatINRFull(inputs.monthlyEMIs)}</span>
              </div>
              <input type="range" min={0} max={200000} step={1000} value={inputs.monthlyEMIs} onChange={(e) => update('monthlyEMIs', Number(e.target.value))} />
            </div>

            <div className="slider-container">
              <div className="slider-header">
                <label>Emergency Fund (Total)</label>
                <span className="slider-value">{formatINRFull(inputs.emergencyFund)}</span>
              </div>
              <input type="range" min={0} max={2000000} step={10000} value={inputs.emergencyFund} onChange={(e) => update('emergencyFund', Number(e.target.value))} />
            </div>

            <div className="slider-container">
              <div className="slider-header">
                <label>Monthly Investments</label>
                <span className="slider-value">{formatINRFull(inputs.monthlyInvestments)}</span>
              </div>
              <input type="range" min={0} max={200000} step={1000} value={inputs.monthlyInvestments} onChange={(e) => update('monthlyInvestments', Number(e.target.value))} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Have Health/Life Insurance?</label>
              <button
                className={`btn btn-sm ${inputs.hasInsurance ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => update('hasInsurance', !inputs.hasInsurance)}
                style={{ minWidth: '60px' }}
              >
                {inputs.hasInsurance ? 'Yes' : 'No'}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="calc-results">
          {/* Score gauge */}
          <div className="card" style={{ textAlign: 'center' }}>
            <GaugeChart score={result.overall} size={240} status={result.overallStatus} />
            <div className="gauge-score-label" style={{ color: statusColors[result.overallStatus], marginTop: '-8px' }}>{result.overall}</div>
            <div className="gauge-score-text" style={{ color: statusColors[result.overallStatus] }}>{result.overallLabel}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>out of 100</div>
          </div>

          {/* Category scores */}
          <div className="health-categories">
            {Object.entries(result.categories).map(([key, cat]) => {
              const Icon = catIcons[cat.label] || Landmark;
              return (
                <details key={key} className="health-cat-card">
                  <summary className="health-cat-header" style={{ cursor: 'pointer', listStyle: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Icon size={16} color={statusColors[cat.status]} />
                      <h4>{cat.label}</h4>
                    </div>
                    <span className={`badge badge-${cat.status === 'good' ? 'success' : cat.status === 'warning' ? 'warning' : 'danger'}`}>
                      {typeof cat.value === 'number' ? `${cat.value}%` : cat.value}
                    </span>
                  </summary>
                  <div className="health-bar">
                    <div
                      className="health-bar-fill"
                      style={{
                        width: `${Math.min(100, cat.score)}%`,
                        background: statusColors[cat.status],
                      }}
                    />
                  </div>
                  <div className="health-cat-detail">
                    <div className="health-detail-row">
                      <span>Current</span>
                      <strong>{typeof cat.value === 'number' ? `${cat.value}%` : cat.value}</strong>
                    </div>
                    <div className="health-detail-row">
                      <span>Target</span>
                      <strong style={{ color: 'var(--accent)' }}>{cat.label === 'Savings Rate' ? '≥20%' : cat.label === 'Debt-to-Income' ? '<40%' : cat.label === 'Emergency Fund' ? '6 months' : cat.label === 'Investment Rate' ? '≥15%' : 'Active'}</strong>
                    </div>
                    <div className="health-detail-row">
                      <span>Improvement</span>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{cat.tip}</span>
                    </div>
                  </div>
                </details>
              );
            })}
          </div>

          {/* Recommendations */}
          <div className="card" style={{ background: 'var(--gradient-card)' }}>
            <h3 className="heading-sm" style={{ marginBottom: '16px', color: 'var(--accent)' }}>💡 Personalized Recommendations</h3>
            <div className="recommendations">
              {Object.values(result.categories)
                .filter(c => c.status !== 'good')
                .map((cat, i) => (
                  <div key={i} className="recommendation-item">
                    <div className="icon" style={{ background: statusBg[cat.status] }}>
                      <AlertCircle size={16} color={statusColors[cat.status]} />
                    </div>
                    <p><strong>{cat.label}:</strong> {cat.tip}</p>
                  </div>
                ))}
              {Object.values(result.categories).filter(c => c.status !== 'good').length === 0 && (
                <div className="recommendation-item">
                  <div className="icon" style={{ background: statusBg.good }}>
                    <CheckCircle2 size={16} color="var(--success)" />
                  </div>
                  <p><strong>Excellent!</strong> All your financial metrics are in good shape. Keep it up! 🎉</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Plan */}
          <div className="card">
            <h3 className="heading-sm" style={{ marginBottom: 12 }}>📋 Priority Action Plan</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {Object.values(result.categories)
                .filter(c => c.status !== 'good')
                .sort((a, b) => a.score - b.score)
                .map((cat, i) => (
                  <div key={i} className="dr-nextstep" style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <span className="dr-nextstep-num">{i + 1}</span>
                    <div>
                      <strong>{cat.label}:</strong> {cat.tip}
                    </div>
                  </div>
                ))}
              {Object.values(result.categories).filter(c => c.status !== 'good').length === 0 && (
                <div style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={16} /> All metrics are healthy! Keep it up 🎉
                </div>
              )}
            </div>
          </div>

          {/* Ask FinPilot */}
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'var(--gradient-card)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4 }}>Get AI-powered recommendations</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Ask FinPilot to analyze your health and create a personalized improvement plan.</div>
            </div>
            <Link to="/dashboard/workspace" className="btn btn-primary btn-sm">
              Ask FinPilot <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
