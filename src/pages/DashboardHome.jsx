import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { generateInsights, defaultProfile } from '../data/insights';
import InsightCard from '../components/InsightCard';
import GoalCard from '../components/GoalCard';
import GaugeChart from '../components/GaugeChart';
import {
  ArrowRight, Sparkles, TrendingUp, Target, Activity, Zap,
} from 'lucide-react';

export default function DashboardHome() {
  const [dismissed, setDismissed] = useState([]);
  const insights = useMemo(() => generateInsights(defaultProfile), []);
  const visibleInsights = insights.filter(i => !dismissed.includes(i.id));

  const handleDismiss = (id) => setDismissed(prev => [...prev, id]);

  const timeGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="dash-redesign">
      {/* Greeting */}
      <div className="dash-greeting">
        <h1 className="heading-lg">{timeGreeting()} 👋</h1>
        <p className="text-secondary">Here's what needs your attention today.</p>
      </div>

      {/* Top Row: Health + Goal Progress */}
      <div className="dash-top-row">
        {/* Health Score */}
        <div className="card dash-health-card">
          <div className="dash-health-top">
            <div>
              <div className="text-sm text-secondary">Financial Health</div>
              <div className="dash-health-score" style={{ color: 'var(--success)' }}>
                {defaultProfile.healthScore}
                <span className="dash-health-max">/100</span>
              </div>
              <span className="badge badge-success">Good</span>
            </div>
            <GaugeChart score={defaultProfile.healthScore} size={140} status="good" />
          </div>
          <Link to="/dashboard/health" className="dash-link">
            View full assessment <ArrowRight size={14} />
          </Link>
        </div>

        {/* Goal Progress */}
        <div className="card dash-goals-card">
          <div className="dash-section-header">
            <div className="text-sm text-secondary">Goal Progress</div>
            <Link to="/dashboard/goals" className="dash-link text-sm">
              All Goals <ArrowRight size={14} />
            </Link>
          </div>
          <div className="dash-goals-list">
            {defaultProfile.goals.map(goal => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="dash-insights-section">
        <div className="dash-section-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={18} color="var(--accent)" />
            <span className="heading-sm">AI Insights</span>
            <span className="badge badge-primary">{visibleInsights.length} active</span>
          </div>
        </div>
        <div className="dash-insights-grid">
          {visibleInsights.slice(0, 4).map(insight => (
            <InsightCard key={insight.id} insight={insight} onDismiss={handleDismiss} />
          ))}
        </div>
        {visibleInsights.length > 4 && (
          <div className="text-center" style={{ marginTop: 16 }}>
            <span className="text-sm text-tertiary">+ {visibleInsights.length - 4} more insights</span>
          </div>
        )}
      </div>

      {/* Ask FinPilot */}
      <div className="dash-ask-section">
        <div className="dash-ask-card card-glass">
          <div className="dash-ask-icon">
            <Sparkles size={24} />
          </div>
          <div className="dash-ask-content">
            <h3>Ask FinPilot</h3>
            <p className="text-sm text-secondary">Describe any financial goal and get a structured decision report.</p>
          </div>
          <Link to="/dashboard/workspace" className="btn btn-primary">
            Open Workspace <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="dash-stats-row">
        <div className="dash-mini-stat">
          <Activity size={18} color="var(--accent)" />
          <div>
            <div className="dash-mini-value">₹4,96,150</div>
            <div className="dash-mini-label">Portfolio Value</div>
          </div>
        </div>
        <div className="dash-mini-stat">
          <TrendingUp size={18} color="var(--primary-light)" />
          <div>
            <div className="dash-mini-value">₹15,000</div>
            <div className="dash-mini-label">Monthly SIP</div>
          </div>
        </div>
        <div className="dash-mini-stat">
          <Target size={18} color="var(--warning)" />
          <div>
            <div className="dash-mini-value">3 Active</div>
            <div className="dash-mini-label">Financial Goals</div>
          </div>
        </div>
      </div>
    </div>
  );
}
