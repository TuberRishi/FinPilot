import { Link } from 'react-router-dom';

/**
 * GoalCard — Shows goal progress with probability and monthly target
 */
export default function GoalCard({ goal, onClick }) {
  const statusColors = {
    good: 'var(--success)',
    warning: 'var(--warning)',
    danger: 'var(--danger)',
  };
  const status = goal.progressPct >= 70 ? 'good' : goal.progressPct >= 40 ? 'warning' : 'danger';
  const color = statusColors[status];

  return (
    <div className="goal-card" onClick={onClick} role="button" tabIndex={0}>
      <div className="goal-card-top">
        <span className="goal-card-icon">{goal.icon}</span>
        <div className="goal-card-info">
          <h4 className="goal-card-name">{goal.name}</h4>
          <span className="goal-card-deadline">Target: {goal.deadline}</span>
        </div>
        <div className="goal-card-pct" style={{ color }}>
          {goal.progressPct}%
        </div>
      </div>

      <div className="goal-card-bar">
        <div
          className="goal-card-bar-fill"
          style={{ width: `${Math.min(100, goal.progressPct)}%`, background: color }}
        />
      </div>

      <div className="goal-card-bottom">
        <div className="goal-card-stat">
          <span className="goal-card-stat-label">Monthly</span>
          <span className="goal-card-stat-value">₹{(goal.monthlyTarget || 0).toLocaleString('en-IN')}</span>
        </div>
        <div className="goal-card-stat">
          <span className="goal-card-stat-label">Status</span>
          <span className="goal-card-stat-value" style={{ color }}>{goal.estimatedCompletion || 'On track'}</span>
        </div>
      </div>
    </div>
  );
}
