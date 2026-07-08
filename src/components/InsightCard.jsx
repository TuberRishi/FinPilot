import { useState } from 'react';
import { ChevronDown, ChevronUp, X, ArrowRight } from 'lucide-react';
import { priorityColors } from '../data/insights';

/**
 * InsightCard — Proactive financial insight with priority and explainability
 */
export default function InsightCard({ insight, compact = false, onDismiss }) {
  const [expanded, setExpanded] = useState(false);
  const colors = priorityColors[insight.priority] || priorityColors.Medium;

  if (compact) {
    return (
      <div className="insight-compact" style={{ borderLeftColor: colors.text }}>
        <span className="insight-icon">{insight.icon}</span>
        <span className="insight-compact-text">{insight.title}</span>
        <span className="insight-priority-dot" style={{ background: colors.text }} />
      </div>
    );
  }

  return (
    <div className="insight-card" style={{ borderColor: colors.border }}>
      <div className="insight-top">
        <div className="insight-left">
          <span className="insight-icon-lg">{insight.icon}</span>
          <div>
            <div className="insight-title">{insight.title}</div>
            <span className="insight-priority-badge" style={{ background: colors.bg, color: colors.text }}>
              {insight.priority}
            </span>
            <span className="insight-category-badge">{insight.category}</span>
          </div>
        </div>
        {onDismiss && (
          <button className="insight-dismiss" onClick={() => onDismiss(insight.id)} title="Dismiss">
            <X size={14} />
          </button>
        )}
      </div>

      <p className="insight-desc">{insight.description}</p>

      {insight.action && (
        <div className="insight-action">
          <ArrowRight size={14} />
          <span>{insight.action}</span>
        </div>
      )}

      {insight.why && insight.why.length > 0 && (
        <>
          <button className="insight-why-toggle" onClick={() => setExpanded(!expanded)}>
            Why am I seeing this?
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {expanded && (
            <div className="insight-why-panel">
              {insight.why.map((reason, i) => (
                <div key={i} className="insight-why-reason">• {reason}</div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
