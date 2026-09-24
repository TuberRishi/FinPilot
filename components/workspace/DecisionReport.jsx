'use client';

import { useState } from 'react';
// Icons: Material Symbols Outlined (Stitch design system)

export default function DecisionReport({ report }) {
  const [expanded, setExpanded] = useState(false);

  if (!report) return null;

  const typeColors = {
    simulation: 'var(--accent)',
    affordability: 'var(--warning)',
    'goal-planning': 'var(--primary)',
    portfolio: 'hsl(200, 80%, 55%)',
    health: 'hsl(340, 75%, 55%)',
  };
  const color = typeColors[report.type] || 'var(--primary)';
  const title = report.reportTitle || report.title || "Analysis Report";
  const summary = report.reportSummary || report.summary || "";

  return (
    <div style={{ background: 'var(--bg-base)', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginTop: '16px' }}>
      
      {/* Header */}
      <div style={{ padding: '20px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-elevated)' }}>
        <div style={{ display: 'inline-flex', fontSize: '0.75rem', fontWeight: 600, color: color, background: `${color}20`, padding: '4px 10px', borderRadius: 'var(--radius-full)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {report.type?.replace('-', ' ')}
        </div>
        <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>{title}</h3>
      </div>

      {/* Summary Content */}
      <div style={{ padding: '24px', fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: summary }} />

      {/* Goal Feasibility (Specific to Goal Planner) */}
      {report.type === 'goal-planning' && report.feasibility && (
        <div style={{ margin: '0 24px 24px', padding: '16px', background: `${report.feasibility.color}15`, border: `1px solid ${report.feasibility.color}40`, borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: report.feasibility.color, color: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>track_changes</span>
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>Feasibility Assessment</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: report.feasibility.color }}>{report.feasibility.level}</div>
          </div>
          {report.probability && (
            <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{report.probability}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Success Prob.</div>
            </div>
          )}
        </div>
      )}

      {/* Actionable Recommendations */}
      {report.recommendations && report.recommendations.length > 0 && (
        <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <button 
            onClick={() => setExpanded(!expanded)} 
            style={{ width: '100%', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'transparent', border: 'none', color: 'var(--text-primary)', fontWeight: 600, cursor: 'pointer' }}
          >
            Actionable Recommendations
            {expanded ? <span className="material-symbols-outlined" style={{ fontSize: 20 }}>expand_less</span> : <span className="material-symbols-outlined" style={{ fontSize: 20 }}>expand_more</span>}
          </button>
          
          {expanded && (
            <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {report.recommendations.map((rec, i) => (
                <div key={i} style={{ display: 'flex', gap: '12px', background: 'var(--bg-elevated)', padding: '16px', borderRadius: 'var(--radius-sm)', borderLeft: `3px solid ${color}` }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 20, color: color, flexShrink: 0 }}>lightbulb</span>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>{rec.action || rec.title}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{rec.explanation || rec.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
