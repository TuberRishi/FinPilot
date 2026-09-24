'use client';

// Icons: Material Symbols Outlined (Stitch design system)

export default function WorkflowTimeline({ steps, visible = true }) {
  if (!visible || !steps || steps.length === 0) return null;

  return (
    <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4 style={{ margin: 0, fontSize: '0.95rem' }}>Workflow Execution</h4>
        <span style={{ fontSize: '0.75rem', color: 'var(--primary)', background: 'var(--primary-glow)', padding: '2px 8px', borderRadius: '12px' }}>
          {steps.filter(s => s.status === 'done').length}/{steps.length} complete
        </span>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
        {steps.map((step, i) => (
          <div key={i} style={{ display: 'flex', gap: '12px', opacity: step.status === 'pending' ? 0.5 : 1 }}>
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{
                width: '24px', height: '24px', borderRadius: '50%',
                background: step.status === 'done' ? 'var(--success)' : step.status === 'running' ? 'var(--primary-glow)' : 'transparent',
                border: `1px solid ${step.status === 'done' ? 'var(--success)' : step.status === 'running' ? 'var(--primary)' : 'var(--border-strong)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: step.status === 'done' ? 'white' : 'var(--primary)'
              }}>
                {step.status === 'done' && <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check</span>}
                {step.status === 'running' && <span className="material-symbols-outlined animate-spin" style={{ fontSize: 14 }}>progress_activity</span>}
                {step.status === 'pending' && <span className="material-symbols-outlined" style={{ fontSize: 10 }}>circle</span>}
              </div>
              {i < steps.length - 1 && (
                <div style={{ width: '2px', height: '100%', background: step.status === 'done' ? 'var(--success)' : 'var(--border-strong)', flex: 1, margin: '4px 0' }} />
              )}
            </div>
            <div style={{ paddingBottom: '16px' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{step.label}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{step.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
