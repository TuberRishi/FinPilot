import { Check, Loader2, Circle } from 'lucide-react';

/**
 * WorkflowTimeline — Shows the execution pipeline for transparency.
 * Each step: Intent → Tools → Decision → Explanation
 */
export default function WorkflowTimeline({ steps, visible }) {
  if (!visible || !steps || steps.length === 0) return null;

  return (
    <div className="wf-timeline">
      <div className="wf-timeline-header">
        <span className="wf-timeline-title">Workflow Execution</span>
        <span className="wf-timeline-badge">{steps.filter(s => s.status === 'done').length}/{steps.length} complete</span>
      </div>
      <div className="wf-timeline-steps">
        {steps.map((step, i) => (
          <div key={i} className={`wf-step wf-step-${step.status}`}>
            <div className="wf-step-icon">
              {step.status === 'done' && <Check size={12} />}
              {step.status === 'running' && <Loader2 size={12} className="wf-spin" />}
              {step.status === 'pending' && <Circle size={8} />}
            </div>
            {i < steps.length - 1 && <div className="wf-step-line" />}
            <div className="wf-step-content">
              <div className="wf-step-label">{step.label}</div>
              <div className="wf-step-detail">{step.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
