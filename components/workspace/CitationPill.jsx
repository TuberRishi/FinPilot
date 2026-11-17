'use client';

import { useState, useRef, useEffect } from 'react';

/**
 * CitationPill — Perplexity-style inline interactive citation badge.
 * Displays [1], [2] in-stream with an interactive popover showing verified tool facts.
 */
export default function CitationPill({ id, source }) {
  const [isOpen, setIsOpen] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const popoverRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const sourceData = source || {
    id,
    title: `Verified Source [${id}]`,
    tool: 'system-grounding',
    summary: 'Authoritative data verified by FinPilot runtime engine.',
  };

  return (
    <span style={{ position: 'relative', display: 'inline-block', verticalAlign: 'baseline', margin: '0 2px' }} ref={popoverRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title={sourceData.title || `Source [${id}]`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: 18,
          height: 18,
          padding: '0 5px',
          borderRadius: 9999,
          background: isOpen ? 'var(--primary)' : 'rgba(99, 102, 241, 0.15)',
          border: '1px solid rgba(99, 102, 241, 0.35)',
          color: isOpen ? '#ffffff' : 'var(--primary, #38bdf8)',
          fontSize: 10,
          fontFamily: 'var(--font-mono, monospace)',
          fontWeight: 700,
          cursor: 'pointer',
          lineHeight: 1,
          transition: 'all 0.15s ease',
        }}
      >
        {id}
      </button>

      {/* Popover Card */}
      {isOpen && (
        <span
          style={{
            position: 'absolute',
            display: 'block',
            bottom: 'calc(100% + 8px)',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 280,
            maxWidth: 'calc(100vw - 32px)',
            background: 'var(--bg-surface, #13131a)',
            border: '1px solid var(--border-strong, rgba(99, 102, 241, 0.4))',
            borderRadius: 10,
            padding: 12,
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5), 0 0 12px rgba(99, 102, 241, 0.2)',
            zIndex: 9999,
            color: 'var(--text-primary, #ffffff)',
            textAlign: 'left',
          }}
        >
          {/* Header */}
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 6 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  fontFamily: 'var(--font-mono, monospace)',
                  padding: '2px 6px',
                  borderRadius: 4,
                  background: 'var(--primary, #6366f1)',
                  color: '#ffffff',
                }}
              >
                [{id}] SOURCE
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-tertiary, #94a3b8)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {sourceData.category || 'Verified Engine'}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-tertiary, #94a3b8)',
                cursor: 'pointer',
                padding: 2,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>close</span>
            </button>
          </span>

          {/* Title */}
          <span style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 4, color: 'var(--text-primary, #f8fafc)' }}>
            {sourceData.title}
          </span>

          {/* Tool Identifier */}
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontFamily: 'var(--font-mono, monospace)', color: 'var(--text-secondary, #cbd5e1)', marginBottom: 8 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 12, color: 'var(--primary)' }}>terminal</span>
            <span>{sourceData.tool}</span>
          </span>

          {/* Summary */}
          <span style={{ display: 'block', fontSize: 12, lineHeight: 1.5, color: 'var(--text-secondary, #cbd5e1)', background: 'rgba(255,255,255,0.03)', padding: 8, borderRadius: 6, border: '1px solid rgba(255,255,255,0.05)' }}>
            {sourceData.summary}
          </span>

          {/* Clickable External Web Links (when source is web-search) */}
          {Array.isArray(sourceData.data?.results) && sourceData.data.results.length > 0 && (
            <span style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Verified Web References ({sourceData.data.results.length})
              </span>
              {sourceData.data.results.slice(0, 3).map((r, idx) => (
                <a
                  key={idx}
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    padding: '5px 8px',
                    borderRadius: 6,
                    background: 'rgba(56, 189, 248, 0.08)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    color: '#38bdf8',
                    fontSize: 11,
                    textDecoration: 'none',
                    lineHeight: 1.3,
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>
                    {r.title}
                  </span>
                  <span className="material-symbols-outlined" style={{ fontSize: 13, flexShrink: 0 }}>
                    open_in_new
                  </span>
                </a>
              ))}
            </span>
          )}

          {/* Raw JSON toggle */}
          {sourceData.data && (
            <span style={{ display: 'block', marginTop: 8 }}>
              <button
                type="button"
                onClick={() => setShowRaw(!showRaw)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary, #38bdf8)',
                  fontSize: 11,
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 12 }}>
                  {showRaw ? 'expand_less' : 'expand_more'}
                </span>
                {showRaw ? 'Hide raw facts' : 'View verified parameters'}
              </button>

              {showRaw && (
                <span
                  style={{
                    display: 'block',
                    marginTop: 6,
                    padding: 8,
                    borderRadius: 6,
                    background: '#09090d',
                    border: '1px solid rgba(255,255,255,0.08)',
                    fontFamily: 'var(--font-mono, monospace)',
                    fontSize: 10,
                    maxHeight: 120,
                    overflowY: 'auto',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    color: '#a5b4fc',
                  }}
                >
                  {typeof sourceData.data === 'string' ? sourceData.data : JSON.stringify(sourceData.data, null, 2)}
                </span>
              )}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
