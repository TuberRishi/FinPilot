'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import InteractiveUI from '../../../components/workspace/InteractiveUI';
import SessionDrawer from '../../../components/workspace/SessionDrawer';

const WELCOME_MESSAGE = {
  role: 'system',
  text: `Hey! 👋 I'm **FinPilot**, your AI financial advisor.\n\nAsk me anything about **taxes, loans, investments, or goals** — I'll analyze it using real financial tools and give you a structured report.\n\nTry one of the suggestions below to get started!`,
};

const workflowSuggestions = [
  "Calculate EMI for a 50L home loan",
  "Which tax regime saves me more?",
  "Assess my risk tolerance",
  "Plan my retirement",
];

export default function Workspace() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // ── Session state ──
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const q = urlParams.get('q');
      if (q) {
        window.history.replaceState({}, '', '/dashboard/workspace');
        setTimeout(() => { handleSend(q); }, 100);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Send a message (session-aware) ──
  const handleSend = async (text) => {
    const query = text || input.trim();
    if (!query || isProcessing) return;

    const userMessage = { role: 'user', text: query };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsProcessing(true);

    try {
      const history = [...messages, userMessage]
        .filter(m => m.role === 'user' || m.role === 'system')
        .slice(-10)
        .map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', text: m.text }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: query,
          sessionId: activeSessionId,
          conversationHistory: history,
        }),
      });
      const result = await res.json();

      // Track the session ID returned from the API
      if (result.sessionId && !activeSessionId) {
        setActiveSessionId(result.sessionId);
      }

      handleAgentResult(result);
    } catch (e) {
      setIsProcessing(false);
      setMessages(prev => [...prev, { role: 'system', text: '⚠️ Error connecting to the AI engine. Please try again.' }]);
    }
  };

  const handleAgentResult = (result) => {
    setMessages(prev => [
      ...prev,
      {
        role: 'system',
        text: result.response?.text || 'Processed successfully.',
        toolsUsed: result.response?.toolsUsed || [],
        uiComponent: result.response?.uiComponent || null,
      }
    ]);
    setIsProcessing(false);
  };

  const handleInteractiveSubmit = async (formData) => {
    const entries = Object.entries(formData)
      .map(([key, value]) => {
        const label = key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        const displayValue = Array.isArray(value) ? value.join(', ') : value;
        return `${label}: ${displayValue}`;
      })
      .join('\n');
    await handleSend(`Here are my details:\n${entries}`);
  };

  // ── Load a historical session ──
  const loadSession = useCallback(async (sessionId) => {
    try {
      const res = await fetch(`/api/sessions?sessionId=${sessionId}`);
      if (!res.ok) throw new Error('Session not found');
      const data = await res.json();
      const session = data.session;

      if (session && session.messages) {
        setActiveSessionId(sessionId);
        setMessages([
          WELCOME_MESSAGE,
          ...session.messages.map(m => ({
            role: m.role,
            text: m.text,
            toolsUsed: m.toolsUsed || [],
          })),
        ]);
      }
    } catch (err) {
      console.error('[Workspace] Failed to load session:', err);
    }
  }, []);

  // ── Start a new chat ──
  const startNewChat = useCallback(() => {
    setActiveSessionId(null);
    setMessages([WELCOME_MESSAGE]);
    setInput('');
    setIsProcessing(false);
  }, []);

  const getTimestamp = () => {
    return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase();
  };

  return (
    /* ═══ Stitch Exact: Full-height single-column focused stream ═══ */
    <div className="ws-container" style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', overflow: 'hidden' }}>

      {/* ─── Session Drawer ─── */}
      <SessionDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSelectSession={loadSession}
        onNewChat={startNewChat}
        activeSessionId={activeSessionId}
      />

      {/* ─── Fixed Context Strip (ChatGPT style: far-left buttons, centered status, far-right tools) ─── */}
      <div className="ws-context-strip" style={{
        height: 48,
        width: '100%',
        padding: '0 20px',
        borderBottom: '1px solid var(--border-subtle)',
        background: 'rgba(17, 17, 23, 0.75)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
        zIndex: 20,
      }}>
        {/* Left: Far-left top hamburger menu + New Chat (exact ChatGPT positioning) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            onClick={() => setIsDrawerOpen(true)}
            title="Chat History"
            aria-label="Open Chat History"
            style={{
              width: 32, height: 32, borderRadius: 'var(--radius-xs)',
              background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-secondary)', cursor: 'pointer',
              transition: 'all var(--transition-fast)', flexShrink: 0,
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>menu</span>
          </button>
          
          <button
            onClick={startNewChat}
            title="New Chat"
            aria-label="Start New Chat"
            style={{
              width: 32, height: 32, borderRadius: 'var(--radius-xs)',
              background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-secondary)', cursor: 'pointer',
              transition: 'all var(--transition-fast)', flexShrink: 0,
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>edit_square</span>
          </button>
        </div>

        {/* Center: Model / AI Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 22, height: 22, borderRadius: 9999, background: 'var(--primary-container)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 14, color: 'var(--on-primary)' }}>bolt</span>
          </div>
          <span className="text-headline-sm" style={{ fontWeight: 600, fontSize: 14 }}>FinPilot AI</span>
          <span style={{ color: 'var(--text-tertiary)', margin: '0 2px' }}>•</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '2px 8px', borderRadius: 9999, background: 'rgba(62, 222, 178, 0.1)', border: '1px solid rgba(62, 222, 178, 0.2)' }}>
            <span style={{ width: 6, height: 6, borderRadius: 9999, background: 'var(--secondary)', display: 'inline-block' }} className="animate-pulse" />
            <span className="text-label-sm" style={{ color: 'var(--secondary)', fontWeight: 500, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Online</span>
          </div>
        </div>

        {/* Right: Active analytical tools */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="text-label-sm ws-tools-label" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--text-tertiary)' }}>tune</span>
            20 analytical tools active
          </span>
        </div>
      </div>

      {/* ─── Messages Scrollable Stream (Stitch exact: centered 800px) ─── */}
      <div className="ws-messages" style={{ flex: 1, overflowY: 'auto', padding: '24px 24px', display: 'flex', justifyContent: 'center' }}>
        <div style={{ maxWidth: 800, width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'flex-start', gap: 8,
              maxWidth: msg.role === 'user' ? '80%' : '85%',
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
            }}>
              {/* Avatar */}
              <div style={{
                width: 28, height: 28, borderRadius: 9999, flexShrink: 0, marginTop: 2,
                background: msg.role === 'user' ? 'var(--bg-container-highest)' : 'var(--primary-container)',
                border: msg.role === 'user' ? '1px solid var(--border-subtle)' : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: msg.role === 'user' ? 'var(--text-primary)' : 'var(--on-primary)',
                fontWeight: 600, fontSize: 12,
              }}>
                {msg.role === 'user' ? 'R' : (
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>bolt</span>
                )}
              </div>

              {/* Bubble */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', minWidth: 0 }}>
                {/* Name + Time */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                  {msg.role === 'user' ? (
                    <>
                      <span className="text-label-sm" style={{ color: 'var(--text-tertiary)' }}>{getTimestamp()}</span>
                      <span className="text-label-md" style={{ fontWeight: 600 }}>Rishi</span>
                    </>
                  ) : (
                    <>
                      <span className="text-label-md" style={{ fontWeight: 600 }}>FinPilot</span>
                      <span className="text-label-sm" style={{ color: 'var(--text-tertiary)' }}>{getTimestamp()}</span>
                    </>
                  )}
                </div>

                {/* Message content */}
                <div style={{
                  background: msg.role === 'user' ? 'var(--primary-container)' : 'var(--bg-card)',
                  color: msg.role === 'user' ? 'var(--on-primary)' : 'var(--text-primary)',
                  padding: 16,
                  borderRadius: 12,
                  borderBottomRightRadius: msg.role === 'user' ? 0 : 12,
                  borderBottomLeftRadius: msg.role === 'user' ? 12 : 0,
                  border: msg.role === 'user' ? 'none' : '1px solid var(--border-subtle)',
                  lineHeight: 1.6, width: '100%',
                }}>
                  {msg.role === 'user' ? (
                    <span className="text-body-md" style={{ fontWeight: 500 }}>{msg.text}</span>
                  ) : (
                    <div className="prose">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                    </div>
                  )}
                </div>

                {/* Tool badges (Stitch exact) */}
                {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 8, borderTop: '1px solid rgba(31,31,42,0.8)', flexWrap: 'wrap', width: '100%' }}>
                    <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 14 }}>terminal</span>
                      Tools Used:
                    </span>
                    {msg.toolsUsed.map((tc, j) => (
                      <span key={j} style={{
                        padding: '2px 8px', borderRadius: 4,
                        background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                        fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--primary)',
                      }}>
                        {tc.tool}
                      </span>
                    ))}
                  </div>
                )}

                {/* Interactive UI component */}
                {msg.uiComponent && (
                  <InteractiveUI component={msg.uiComponent} onSubmit={handleInteractiveSubmit} submitted={false} />
                )}
              </div>
            </div>
          ))}

          {/* Processing indicator (Stitch style) */}
          {isProcessing && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, maxWidth: '85%' }}>
              <div style={{
                width: 28, height: 28, borderRadius: 9999, flexShrink: 0, marginTop: 2,
                background: 'var(--primary-container)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span className="material-symbols-outlined animate-spin" style={{ fontSize: 16, color: 'var(--on-primary)' }}>progress_activity</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                  <span className="text-label-md" style={{ fontWeight: 600 }}>FinPilot</span>
                  <span className="text-label-sm" style={{ color: 'var(--text-tertiary)' }}>now</span>
                </div>
                <div style={{
                  background: 'var(--bg-card)', padding: 16, borderRadius: 12, borderBottomLeftRadius: 0,
                  border: '1px solid var(--border-subtle)',
                  display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)',
                }}>
                  <div className="animate-shimmer" style={{ width: 80, height: 10, borderRadius: 4, background: 'var(--bg-container-high)' }} />
                  <span className="text-body-sm">Thinking...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* ─── Fixed Bottom Input Bar (Stitch exact: pill, chips, compliance) ─── */}
      <div className="ws-input-bar" style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-card)', padding: '12px 24px', flexShrink: 0 }}>
        <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Suggestion Chips */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
            {workflowSuggestions.map((s, i) => (
              <button key={i} onClick={() => handleSend(s)} className="chip-btn">
                {s}
              </button>
            ))}
          </div>

          {/* Pill Search Input (Stitch exact: rounded-full, arrow_upward button) */}
          <form onSubmit={e => { e.preventDefault(); handleSend(); }} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask a financial question..."
              style={{
                width: '100%', height: 48,
                background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                borderRadius: 9999, padding: '0 56px 0 16px',
                fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-primary)',
                outline: 'none', transition: 'border-color var(--transition-fast)',
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isProcessing}
              style={{
                position: 'absolute', right: 4, width: 40, height: 40,
                borderRadius: 9999, background: 'var(--primary-container)',
                color: 'var(--on-primary-container)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: (!input.trim() || isProcessing) ? 'not-allowed' : 'pointer',
                opacity: (!input.trim() || isProcessing) ? 0.4 : 1,
                transition: 'opacity var(--transition-fast)',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>arrow_upward</span>
            </button>
          </form>

          {/* Compliance footer */}
          <div className="ws-compliance" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px' }}>
            <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', fontSize: 11 }}>FinPilot calculates models with SEBI & Income Tax Act 2024 compliance assumptions</span>
            <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', fontSize: 11, fontFamily: 'var(--font-mono)' }}>v2.4.0-finCore</span>
          </div>
        </div>
      </div>
    </div>
  );
}

