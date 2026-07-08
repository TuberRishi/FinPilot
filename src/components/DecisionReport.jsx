import { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, AlertCircle, HelpCircle, Lightbulb, ArrowRight, Zap, Target } from 'lucide-react';

/**
 * DecisionReport — Structured output of every FinPilot workflow.
 * Supports progressive disclosure: summary → details → formulas → sources
 */
export default function DecisionReport({ report }) {
  const [expandedRec, setExpandedRec] = useState(null);
  const [expandedExpl, setExpandedExpl] = useState(null);
  const [showAssumptions, setShowAssumptions] = useState(false);
  const [showAlternatives, setShowAlternatives] = useState(false);

  if (!report) return null;

  const typeColors = {
    simulation: 'var(--accent)',
    affordability: 'var(--warning)',
    planning: 'var(--primary-light)',
    'goal-planning': 'var(--primary-light)',
    portfolio: 'hsl(200, 80%, 55%)',
    health: 'hsl(340, 75%, 55%)',
    knowledge: 'var(--accent)',
    general: 'var(--text-secondary)',
  };
  const accentColor = typeColors[report.type] || 'var(--accent)';

  // Support both legacy reports and new FIE Decision Objects
  const title = report.reportTitle || report.title;
  const summary = report.reportSummary || report.summary;

  return (
    <div className="decision-report">
      {/* Title */}
      <div className="dr-header">
        <div className="dr-type-badge" style={{ background: `${accentColor}20`, color: accentColor }}>
          {report.type?.replace(/^\w/, c => c.toUpperCase()).replace('-', ' ')} Report
        </div>
        <h3 className="dr-title">{title}</h3>
      </div>

      {/* Executive Summary */}
      <div className="dr-section">
        <div className="dr-summary" dangerouslySetInnerHTML={{ __html: formatMd(summary) }} />
      </div>

      {/* WDS-01 Goal Feasibility Badge */}
      {report.type === 'goal-planning' && report.feasibility && (
        <div className="dr-section">
          <div className="dr-feasibility-card" style={{ borderColor: report.feasibility.color }}>
            <div className="dr-feasibility-icon" style={{ backgroundColor: report.feasibility.color + '20' }}>
              {report.feasibility.icon}
            </div>
            <div className="dr-feasibility-content">
              <div className="dr-feasibility-title">Feasibility Assessment</div>
              <div className="dr-feasibility-status" style={{ color: report.feasibility.color }}>
                {report.feasibility.level}
              </div>
            </div>
            {report.probability && (
              <div className="dr-feasibility-prob">
                <div className="dr-prob-val">{report.probability}</div>
                <div className="dr-prob-label">Success Prob.</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* WDS-02 Scenario Comparison */}
      {report.type === 'simulation' && report.comparison && (
        <div className="dr-section">
          <div className="dr-section-label">Scenario Comparison</div>
          <div className="dr-comparison-table">
            <div className="dr-comp-row dr-comp-header">
              <div className="dr-comp-cell">Metric</div>
              <div className="dr-comp-cell">{report.baseline.label}</div>
              <div className="dr-comp-cell highlight-header">{report.alternative.label}</div>
            </div>
            <div className="dr-comp-row">
              <div className="dr-comp-cell label-cell">Monthly Investment</div>
              <div className="dr-comp-cell">₹{report.baseline.monthlyAmount?.toLocaleString('en-IN')}</div>
              <div className="dr-comp-cell highlight-cell">₹{report.alternative.monthlyAmount?.toLocaleString('en-IN')}</div>
            </div>
            <div className="dr-comp-row">
              <div className="dr-comp-cell label-cell">Investment Period</div>
              <div className="dr-comp-cell">{report.baseline.years} years</div>
              <div className="dr-comp-cell highlight-cell">{report.alternative.years} years</div>
            </div>
            <div className="dr-comp-row">
              <div className="dr-comp-cell label-cell">Total Invested</div>
              <div className="dr-comp-cell">₹{report.baseline.totalInvested?.toLocaleString('en-IN')}</div>
              <div className="dr-comp-cell highlight-cell">₹{report.alternative.totalInvested?.toLocaleString('en-IN')}</div>
            </div>
            <div className="dr-comp-row dr-comp-total">
              <div className="dr-comp-cell label-cell">Expected Corpus</div>
              <div className="dr-comp-cell">₹{report.baseline.futureValue?.toLocaleString('en-IN')}</div>
              <div className="dr-comp-cell highlight-cell text-accent">₹{report.alternative.futureValue?.toLocaleString('en-IN')}</div>
            </div>
          </div>
          
          <div className="dr-comp-summary">
            Difference: <span className={report.comparison.difference > 0 ? "text-accent font-medium" : "text-warning font-medium"}>
              {report.comparison.difference > 0 ? '+' : ''}₹{report.comparison.difference?.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      )}

      {/* Business Rule Warnings / Goal Conflicts */}
      {report.warnings && report.warnings.length > 0 && (
        <div className="dr-section">
          <div className="dr-warnings-container">
            {report.warnings.map((w, i) => (
              <div key={i} className={`dr-warning-card ${w.severity}`}>
                <AlertCircle size={16} />
                <div className="dr-warning-text">{w.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {report.conflicts && report.conflicts.length > 0 && (
        <div className="dr-section">
          <div className="dr-warnings-container">
            {report.conflicts.map((c, i) => (
              <div key={i} className="dr-warning-card critical">
                <Target size={16} />
                <div className="dr-warning-content">
                  <div className="dr-warning-text">{c.message}</div>
                  <div className="dr-warning-sub">{c.suggestion}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Situation / Current State (Legacy) */}
      {report.situation && report.situation.items.length > 0 && (
        <div className="dr-section">
          <div className="dr-section-label">{report.situation.label}</div>
          <div className="dr-kv-grid">
            {report.situation.items.map((item, i) => (
              <div key={i} className="dr-kv-item">
                <span className="dr-kv-label">{item.label}</span>
                <span className="dr-kv-value">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calculations (Legacy) */}
      {report.calculations && report.calculations.length > 0 && (
        <div className="dr-section">
          <div className="dr-section-label">Key Calculations</div>
          <div className="dr-calc-grid">
            {report.calculations.map((calc, i) => (
              <div key={i} className={`dr-calc-item ${calc.highlight ? 'highlight' : ''}`}>
                <span className="dr-calc-value" style={calc.highlight ? { color: accentColor } : {}}>{calc.value}</span>
                <span className="dr-calc-label">{calc.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FIE Recommendations */}
      {report.recommendations && report.recommendations.length > 0 && (
        <div className="dr-section">
          <div className="dr-section-label">
            <Lightbulb size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} />
            Recommendations
          </div>
          <div className="dr-recs">
            {report.recommendations.map((rec, i) => (
              <div key={i} className={`dr-rec-item priority-${rec.priority?.toLowerCase() || 'medium'}`}>
                <div className="dr-rec-main">
                  {rec.priority === 'High' ? (
                    <Zap size={16} color="var(--warning)" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <CheckCircle2 size={16} color={accentColor} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span>{rec.text}</span>
                  {rec.why && rec.why.length > 0 && (
                    <button
                      className="dr-why-btn"
                      onClick={() => setExpandedRec(expandedRec === i ? null : i)}
                      title="Why this recommendation?"
                    >
                      <HelpCircle size={14} />
                      Why?
                    </button>
                  )}
                </div>
                {expandedRec === i && rec.why && (
                  <div className="dr-why-panel">
                    <div className="dr-why-title">Why this recommendation</div>
                    {rec.why.map((reason, j) => (
                      <div key={j} className="dr-why-reason">
                        <ArrowRight size={12} style={{ flexShrink: 0, marginTop: 3 }} />
                        {reason}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FIE Explanations */}
      {report.explanations && report.explanations.length > 0 && (
        <div className="dr-section dr-explanations">
          <div className="dr-section-label">Engine Reasoning</div>
          {report.explanations.map((expl, i) => (
            <div key={i} className="dr-expl-item">
              <button className="dr-expl-header" onClick={() => setExpandedExpl(expandedExpl === i ? null : i)}>
                <div className="dr-expl-title">
                  <span className="dr-expl-icon">{expl.icon}</span>
                  {expl.title}
                </div>
                {expandedExpl === i ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {expandedExpl === i && (
                <div className="dr-expl-content">
                  <ul className="dr-expl-list">
                    {expl.points.map((point, j) => (
                      <li key={j}>{point}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Assumptions — Legacy */}
      {report.assumptions && report.assumptions.length > 0 && (
        <div className="dr-section">
          <button className="dr-disclosure-btn" onClick={() => setShowAssumptions(!showAssumptions)}>
            <AlertCircle size={14} />
            Assumptions & Methodology
            {showAssumptions ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {showAssumptions && (
            <div className="dr-disclosure-content">
              {report.assumptions.map((a, i) => (
                <div key={i} className="dr-assumption">• {a}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Alternative Scenarios — Legacy */}
      {report.alternatives && report.alternatives.length > 0 && (
        <div className="dr-section">
          <button className="dr-disclosure-btn" onClick={() => setShowAlternatives(!showAlternatives)}>
            <HelpCircle size={14} />
            Alternative Scenarios
            {showAlternatives ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {showAlternatives && (
            <div className="dr-alternatives">
              {report.alternatives.map((alt, i) => (
                <div key={i} className="dr-alt-item">
                  <span className="dr-alt-scenario">{alt.scenario}</span>
                  <span className="dr-alt-value">{alt.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Next Steps — Legacy */}
      {report.nextSteps && report.nextSteps.length > 0 && (
        <div className="dr-section dr-nextsteps">
          <div className="dr-section-label">Next Steps</div>
          {report.nextSteps.map((step, i) => (
            <div key={i} className="dr-nextstep">
              <span className="dr-nextstep-num">{i + 1}</span>
              {step}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatMd(text) {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^• (.*$)/gm, '<div style="padding-left:4px;margin:2px 0">• $1</div>')
    .replace(/^\d+\. (.*$)/gm, '<div style="padding-left:4px;margin:2px 0">$&</div>')
    .replace(/\n/g, '<br/>');
}
