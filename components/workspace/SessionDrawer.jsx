'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * SessionDrawer — ChatGPT-style left sidebar for chat history.
 * 
 * Props:
 * - isOpen: boolean (controls visibility)
 * - onClose: () => void
 * - onSelectSession: (sessionId: string) => void
 * - onNewChat: () => void
 * - activeSessionId: string | null
 */
export default function SessionDrawer({ isOpen, onClose, onSelectSession, onNewChat, activeSessionId }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // ── Fetch sessions from API ──
  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/sessions');
      if (!res.ok) throw new Error('Failed to fetch sessions');
      const data = await res.json();
      setSessions(data.sessions || []);
    } catch (err) {
      console.error('[SessionDrawer] Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on open
  useEffect(() => {
    if (isOpen) fetchSessions();
  }, [isOpen, fetchSessions]);

  // ── Delete a session ──
  const handleDelete = async (e, sessionId) => {
    e.stopPropagation();
    setDeletingId(sessionId);
    try {
      await fetch(`/api/sessions?sessionId=${sessionId}`, { method: 'DELETE' });
      setSessions(prev => prev.filter(s => s.sessionId !== sessionId));
    } catch (err) {
      console.error('[SessionDrawer] Delete error:', err);
    }
    setDeletingId(null);
  };

  // ── Time grouping helpers ──
  const groupSessions = (sessions) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today); weekAgo.setDate(weekAgo.getDate() - 7);

    const groups = { 'Today': [], 'Yesterday': [], 'This Week': [], 'Earlier': [] };
    sessions.forEach(s => {
      const d = new Date(s.updatedAt || s.createdAt);
      if (d >= today) groups['Today'].push(s);
      else if (d >= yesterday) groups['Yesterday'].push(s);
      else if (d >= weekAgo) groups['This Week'].push(s);
      else groups['Earlier'].push(s);
    });
    return groups;
  };

  const grouped = groupSessions(sessions);

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, zIndex: 998,
            background: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(2px)',
            transition: 'opacity 0.2s ease',
          }}
        />
      )}

      {/* Drawer */}
      <div className="session-drawer" style={{
        position: 'fixed', top: 0, left: 0, bottom: 0, width: 320, zIndex: 999,
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border-subtle)',
        transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex', flexDirection: 'column',
        boxShadow: isOpen ? '8px 0 24px rgba(0, 0, 0, 0.3)' : 'none',
      }}>

        {/* ─── Header ─── */}
        <div style={{
          padding: '16px', borderBottom: '1px solid var(--border-subtle)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--text-secondary)' }}>forum</span>
            <span className="text-headline-sm" style={{ fontWeight: 600, letterSpacing: '-0.01em' }}>Chat History</span>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 28, height: 28, borderRadius: 'var(--radius-xs)',
              background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-tertiary)', cursor: 'pointer',
              transition: 'all var(--transition-fast)',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
          </button>
        </div>

        {/* ─── New Chat Button ─── */}
        <div style={{ padding: '12px 16px', flexShrink: 0 }}>
          <button
            onClick={() => { onNewChat(); onClose(); }}
            style={{
              width: '100%', padding: '10px 12px',
              borderRadius: 'var(--radius-xs)',
              background: 'var(--primary-container)',
              color: 'var(--on-primary-container)',
              fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 600,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              cursor: 'pointer', transition: 'all var(--transition-fast)',
              border: 'none',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
            New Chat
          </button>
        </div>

        {/* ─── Sessions List ─── */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px 16px' }}>
          {loading ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-tertiary)' }}>
              <span className="material-symbols-outlined animate-spin" style={{ fontSize: 20, display: 'block', margin: '0 auto 8px' }}>progress_activity</span>
              <span className="text-body-sm">Loading sessions...</span>
            </div>
          ) : sessions.length === 0 ? (
            <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 32, display: 'block', margin: '0 auto 12px', opacity: 0.3 }}>chat_bubble</span>
              <p className="text-body-sm" style={{ margin: 0 }}>No conversations yet</p>
              <p className="text-body-sm" style={{ margin: '4px 0 0', color: 'var(--text-tertiary)' }}>Start a new chat to begin</p>
            </div>
          ) : (
            Object.entries(grouped).map(([label, items]) => {
              if (items.length === 0) return null;
              return (
                <div key={label} style={{ marginBottom: 8 }}>
                  <p className="text-label-sm" style={{
                    color: 'var(--text-tertiary)', textTransform: 'uppercase',
                    letterSpacing: '0.05em', padding: '8px 8px 4px',
                    margin: 0,
                  }}>{label}</p>
                  {items.map(session => (
                    <button
                      key={session.sessionId}
                      onClick={() => { onSelectSession(session.sessionId); onClose(); }}
                      style={{
                        width: '100%', textAlign: 'left',
                        padding: '10px 8px', borderRadius: 'var(--radius-xs)',
                        background: activeSessionId === session.sessionId ? 'var(--bg-elevated)' : 'transparent',
                        border: activeSessionId === session.sessionId ? '1px solid var(--border-subtle)' : '1px solid transparent',
                        color: activeSessionId === session.sessionId ? 'var(--text-primary)' : 'var(--text-secondary)',
                        display: 'flex', alignItems: 'center', gap: 8,
                        cursor: 'pointer', transition: 'all var(--transition-fast)',
                        fontFamily: 'var(--font-body)',
                      }}
                    >
                      <span className="material-symbols-outlined" style={{
                        fontSize: 14, flexShrink: 0,
                        color: activeSessionId === session.sessionId ? 'var(--primary)' : 'var(--text-tertiary)',
                      }}>chat_bubble_outline</span>
                      <span className="text-body-sm" style={{
                        flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        fontWeight: activeSessionId === session.sessionId ? 500 : 400,
                        fontSize: 13,
                      }}>
                        {session.title || session.originalQuery || 'Untitled Chat'}
                      </span>
                      <button
                        onClick={(e) => handleDelete(e, session.sessionId)}
                        disabled={deletingId === session.sessionId}
                        style={{
                          width: 24, height: 24, borderRadius: 'var(--radius-xs)',
                          background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'var(--text-tertiary)', cursor: 'pointer', flexShrink: 0,
                          opacity: deletingId === session.sessionId ? 0.3 : 0.5,
                          transition: 'all var(--transition-fast)',
                          border: 'none',
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                          {deletingId === session.sessionId ? 'progress_activity' : 'delete'}
                        </span>
                      </button>
                    </button>
                  ))}
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
