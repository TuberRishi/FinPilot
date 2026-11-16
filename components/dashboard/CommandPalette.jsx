'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
// Icons: Material Symbols Outlined (Stitch design system)

const routes = [
  { label: 'Dashboard', path: '/dashboard', icon: 'dashboard', keywords: ['home', 'overview'] },
  { label: 'AI Workspace', path: '/dashboard/workspace', icon: 'explore', keywords: ['chat', 'finpilot', 'ai', 'agent'] },
  { label: 'Financial Goals', path: '/dashboard/goals', icon: 'track_changes', keywords: ['goals', 'sip', 'target', 'savings'] },
  { label: 'Portfolio Intelligence', path: '/dashboard/portfolio', icon: 'pie_chart', keywords: ['portfolio', 'investments', 'stocks', 'allocation'] },
  { label: 'Financial Wellness', path: '/dashboard/health', icon: 'favorite', keywords: ['health', 'score', 'wellness'] },
  { label: 'Decision Reports', path: '/dashboard/reports', icon: 'description', keywords: ['reports', 'analysis', 'decisions'] },
  { label: 'Settings', path: '/dashboard/settings', icon: 'settings', keywords: ['settings', 'profile', 'account', 'preferences'] },
];

const quickActions = [
  { label: 'Ask FinPilot a question', path: '/dashboard/workspace', icon: 'explore', keywords: ['ask', 'question'] },
  { label: 'Add a new goal', path: '/dashboard/goals', icon: 'track_changes', keywords: ['add', 'new', 'goal', 'create'] },
  { label: 'Check my health score', path: '/dashboard/health', icon: 'favorite', keywords: ['check', 'health'] },
];

export default function CommandPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const router = useRouter();

  // Filter items based on query
  const filteredItems = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return [...routes, ...quickActions];

    return [...routes, ...quickActions].filter(item =>
      item.label.toLowerCase().includes(q) ||
      item.keywords.some(kw => kw.includes(q))
    );
  }, [query]);

  // Reset on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, filteredItems.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          navigate(filteredItems[selectedIndex].path);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredItems, onClose]);

  const navigate = (path) => {
    onClose();
    router.push(path);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="command-palette-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            style={{
              position: 'fixed', inset: 0, zIndex: 9998,
              background: 'hsla(0, 0%, 0%, 0.5)',
              backdropFilter: 'blur(4px)',
            }}
          />

          {/* Palette */}
          <motion.div
            key="command-palette-modal"
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed', top: '14%', left: 12, right: 12, margin: '0 auto',
              width: '100%', maxWidth: '520px', zIndex: 9999,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-strong)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 24px 80px hsla(0, 0%, 0%, 0.5), 0 0 0 1px hsla(250, 80%, 65%, 0.08)',
              overflow: 'hidden',
            }}
          >
            {/* Search Input */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--text-tertiary)', flexShrink: 0 }}>search</span>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => { setQuery(e.target.value); setSelectedIndex(0); }}
                placeholder="Search pages, actions..."
                style={{
                  flex: 1, background: 'transparent', border: 'none', outline: 'none',
                  color: 'var(--text-primary)', fontSize: '0.95rem',
                }}
              />
              <kbd style={{
                background: 'var(--bg-elevated)', padding: '2px 8px', borderRadius: '4px',
                fontSize: '0.7rem', border: '1px solid var(--border-subtle)',
                color: 'var(--text-tertiary)',
              }}>
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div style={{ maxHeight: '340px', overflowY: 'auto', padding: '8px' }}>
              {filteredItems.length === 0 ? (
                <div style={{
                  padding: '32px 20px', textAlign: 'center',
                  color: 'var(--text-tertiary)', fontSize: '0.88rem',
                }}>
                  No results for &ldquo;{query}&rdquo;
                </div>
              ) : (
                filteredItems.map((item, i) => {
                  const Icon = item.icon;
                  const isSelected = i === selectedIndex;
                  return (
                    <button
                      key={item.label + item.path}
                      onClick={() => navigate(item.path)}
                      onMouseEnter={() => setSelectedIndex(i)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '12px',
                        width: '100%', padding: '12px 14px',
                        borderRadius: 'var(--radius-md)',
                        background: isSelected ? 'var(--primary-soft)' : 'transparent',
                        color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                        fontSize: '0.88rem', fontWeight: isSelected ? 600 : 500,
                        transition: 'background 80ms ease',
                        cursor: 'pointer', textAlign: 'left',
                      }}
                    >
                      <span className="material-symbols-outlined" style={{
                        fontSize: 16,
                        color: isSelected ? 'var(--primary)' : 'var(--text-tertiary)',
                        flexShrink: 0,
                      }}>{item.icon}</span>
                      <span style={{ flex: 1 }}>{item.label}</span>
                      {isSelected && <span className="material-symbols-outlined" style={{ fontSize: 14, color: 'var(--text-tertiary)' }}>arrow_forward</span>}
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer hint */}
            <div style={{
              padding: '10px 20px', borderTop: '1px solid var(--border-subtle)',
              display: 'flex', alignItems: 'center', gap: '16px',
              color: 'var(--text-tertiary)', fontSize: '0.72rem',
            }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <kbd style={kbdMini}>↑</kbd><kbd style={kbdMini}>↓</kbd> Navigate
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <kbd style={kbdMini}>↵</kbd> Open
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <kbd style={kbdMini}>ESC</kbd> Close
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

const kbdMini = {
  background: 'var(--bg-elevated)',
  padding: '1px 5px',
  borderRadius: '3px',
  border: '1px solid var(--border-subtle)',
  fontSize: '0.65rem',
  lineHeight: '1.5',
};
