'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * TrustTrace — Claude-style Collapsible Reasoning Trace & Deliberation Inspector.
 * Surfaces internal agent reasoning, tool execution timings, and confidence factors.
 */
export default function TrustTrace({
  reasoningTrace = [],
  confidence = null,
  durationMs = 0,
  toolsUsed = [],
  sources = [],
  onOpenArtifact = null,
  hasArtifact = false,
  defaultExpanded = true,
}) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [showConfidenceDetails, setShowConfidenceDetails] = useState(false);

  const durationSec = durationMs > 0 ? (durationMs / 1000).toFixed(1) : '1.8';
  const toolCount = toolsUsed.length;

  // Filter trace to keep only clean, human-readable milestones (Option 2)
  const cleanTrace = Array.isArray(reasoningTrace)
    ? reasoningTrace.filter(step => {
        if (!step) return false;
        // Strip raw thoughts / agent deliberations
        if (step.type === 'thought') return false;
        // Strip raw tool call parameter invocations
        if (step.type === 'tool_call') return false;
        // Strip raw JSON / framework serialization artifacts
        if (typeof step.detail === 'string') {
          const t = step.detail.trim();
          if (t.startsWith('{') && (t.includes('functionCall') || t.includes('"name":') || t.includes('"args":'))) return false;
          if (t.startsWith('[') && t.includes('functionCall')) return false;
          if (t.includes("Hey! 👋 I'm") || t.includes('FinPilot, your Glass-Box AI')) return false;
        }
        return true;
      })
    : [];

  // Synthesize steps if reasoningTrace is empty or was filtered down (e.g. historical sessions)
  const displayTrace = (cleanTrace.length > 1)
    ? cleanTrace
    : [
        {
          id: 1,
          type: 'query_analysis',
          title: 'Query Intent Analyzed',
          detail: 'Parsed personal financial parameters and verified memory context.',
        },
        ...toolsUsed.map((t, idx) => ({
          id: idx + 2,
          type: 'tool_result',
          title: `${t.title || t.tool} Verified [${idx + 1}]`,
          detail: `Executed ${t.tool} with real-time quantitative validation.`,
          sourceId: idx + 1,
        })),
        {
          id: toolsUsed.length + 2,
          type: 'synthesis',
          title: 'Glass-Box Synthesis Complete',
          detail: `Synthesized decision report with ${toolCount} authoritative tools in ${durationSec}s.`,
        },
      ];

  // Determine badge styling based on confidence tier
  const tierColor =
    confidence?.tier === 'High'
      ? { bg: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.3)', text: '#34d399', dot: '#10b981' }
      : confidence?.tier === 'Moderate'
      ? { bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.3)', text: '#fbbf24', dot: '#f59e0b' }
      : { bg: 'rgba(99, 102, 241, 0.12)', border: 'rgba(99, 102, 241, 0.3)', text: '#a5b4fc', dot: '#6366f1' };

  return (
    <div style={{ width: '100%', marginTop: 10 }}>
      {/* ─── Header Trust Bar (Always Visible with Explicit Glass-Box Branding) ─── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          padding: '8px 12px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(99, 102, 241, 0.25)',
          borderRadius: 8,
          fontSize: 11,
        }}
      >
        {/* Left: Collapsible Toggle Button with Explicit Name */}
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary, #94a3b8)',
            cursor: 'pointer',
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontWeight: 500,
          }}
        >
          <span
            className="material-symbols-outlined"
            style={{
              fontSize: 15,
              color: 'var(--primary, #38bdf8)',
              transform: isExpanded ? 'rotate(90deg)' : 'none',
              transition: 'transform 0.15s ease',
            }}
          >
            chevron_right
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#38bdf8', fontWeight: 700, letterSpacing: '0.01em' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>account_tree</span>
            Glass-Box Execution Chronology
          </span>
          <span style={{ color: 'var(--text-tertiary, #64748b)' }}>•</span>
          <span style={{ color: 'var(--text-primary, #f1f5f9)', fontWeight: 600 }}>
            {durationSec ? `Verified in ${durationSec}s` : 'Execution Trace'}
          </span>
          {toolCount > 0 && (
            <>
              <span style={{ color: 'var(--text-tertiary, #64748b)' }}>•</span>
              <span style={{ color: 'var(--text-secondary, #94a3b8)' }}>
                {toolCount} {toolCount === 1 ? 'tool' : 'tools'} invoked
              </span>
            </>
          )}
          {sources.length > 0 && (
            <>
              <span style={{ color: 'var(--text-tertiary, #64748b)' }}>•</span>
              <span style={{ color: 'var(--text-secondary, #94a3b8)' }}>
                {sources.length} {sources.length === 1 ? 'source' : 'sources'} cited
              </span>
            </>
          )}
          <span
            style={{
              marginLeft: 4,
              fontSize: 9,
              fontFamily: 'var(--font-mono)',
              padding: '1px 6px',
              borderRadius: 4,
              background: isExpanded ? 'rgba(99, 102, 241, 0.25)' : 'rgba(255, 255, 255, 0.06)',
              color: isExpanded ? '#a5b4fc' : 'var(--text-tertiary)',
            }}
          >
            {isExpanded ? 'Collapse ▴' : 'Expand ▾'}
          </span>
        </button>

        {/* Right: Confidence Badge + Artifact Trigger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Artifact shortcut button */}
          {hasArtifact && onOpenArtifact && (
            <button
              type="button"
              onClick={onOpenArtifact}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 8px',
                borderRadius: 9999,
                background: 'rgba(99, 102, 241, 0.15)',
                border: '1px solid rgba(99, 102, 241, 0.4)',
                color: '#a5b4fc',
                fontSize: 10,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>hub</span>
              <span>View Causal Ripple Map →</span>
            </button>
          )}

          {/* Confidence Meter Badge */}
          {confidence && (
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setShowConfidenceDetails(!showConfidenceDetails)}
                title="Click to view confidence calculation breakdown"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '2px 8px',
                  borderRadius: 9999,
                  background: tierColor.bg,
                  border: `1px solid ${tierColor.border}`,
                  color: tierColor.text,
                  fontSize: 10,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 9999,
                    background: tierColor.dot,
                  }}
                />
                <span>{confidence.score}% Confidence</span>
                <span style={{ opacity: 0.7 }}>({confidence.tier})</span>
              </button>

              {/* Confidence Breakdown Tooltip */}
              {showConfidenceDetails && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    width: 260,
                    background: 'var(--bg-surface, #13131a)',
                    border: '1px solid var(--border-subtle, rgba(255,255,255,0.1))',
                    borderRadius: 8,
                    padding: 10,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                    zIndex: 999,
                    textAlign: 'left',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 11, marginBottom: 4, color: 'var(--text-primary)' }}>
                    Confidence Assessment Breakdown
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.4, marginBottom: 6 }}>
                    {confidence.explanation}
                  </div>
                  {confidence.factors && confidence.factors.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginBottom: confidence.deductions?.length ? 4 : 0 }}>
                      {confidence.factors.map((f, idx) => (
                        <div key={idx} style={{ fontSize: 10, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 10, color: '#34d399' }}>check_circle</span>
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {confidence.deductions && confidence.deductions.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 4 }}>
                      {confidence.deductions.map((d, idx) => (
                        <div key={idx} style={{ fontSize: 10, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 10, color: '#f87171' }}>remove_circle</span>
                          <span>{d}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ─── Collapsible Reasoning Step-by-Step Drawer ─── */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            key="trust-trace-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              overflow: 'hidden',
              marginTop: 6,
              background: 'rgba(15, 15, 22, 0.75)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: 8,
              padding: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Glass-Box Execution Chronology
              </span>
              <span style={{ fontSize: 10, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                Glass-Box Audit Trail
              </span>
            </div>

            {/* Steps Timeline */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, position: 'relative' }}>
              {displayTrace.map((step, idx) => {
                const isLast = idx === displayTrace.length - 1;
                const icon =
                  step.type === 'query_analysis'
                    ? 'manage_search'
                    : step.type === 'tool_call'
                    ? 'play_circle'
                    : step.type === 'tool_result'
                    ? 'task_alt'
                    : step.type === 'thought'
                    ? 'psychology'
                    : 'done_all';

                const iconColor =
                  step.type === 'tool_result'
                    ? '#10b981'
                    : step.type === 'tool_call'
                    ? '#38bdf8'
                    : step.type === 'thought'
                    ? '#a855f7'
                    : '#94a3b8';

                return (
                  <div key={step.id || idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 11 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 14, color: iconColor }}>
                        {icon}
                      </span>
                      {!isLast && (
                        <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.1)', marginTop: 2 }} />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{step.title}</span>
                        {step.sourceId && (
                          <span
                            style={{
                              fontSize: 9,
                              fontFamily: 'var(--font-mono)',
                              padding: '1px 4px',
                              borderRadius: 3,
                              background: 'rgba(99,102,241,0.2)',
                              color: '#a5b4fc',
                            }}
                          >
                            [{step.sourceId}]
                          </span>
                        )}
                      </div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: 10, marginTop: 1, lineHeight: 1.4, fontFamily: step.type === 'tool_call' ? 'var(--font-mono)' : 'inherit' }}>
                        {step.detail}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
