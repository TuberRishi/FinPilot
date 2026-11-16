'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import InteractiveUI from '../../../components/workspace/InteractiveUI';
import SessionDrawer from '../../../components/workspace/SessionDrawer';
import CitationPill from '../../../components/workspace/CitationPill';
import TrustTrace from '../../../components/workspace/TrustTrace';
import LiveExecutionStepper from '../../../components/workspace/LiveExecutionStepper';
import ArtifactPanel from '../../../components/workspace/ArtifactPanel';
import { RESEARCH_SKILLS, searchSkills, getSkill } from '../../../src/engine/researchSkillsRegistry';

const WELCOME_MESSAGE = {
  role: 'system',
  text: `Hey! 👋 I'm **FinPilot**, your Glass-Box AI financial intelligence advisor.\n\nAsk me anything about **taxes, loans, investments, or macroeconomic shocks** — I'll analyze it using real quantitative tools, run Monte Carlo causal simulations, and provide full source provenance.\n\nTry one of the suggestions below to get started!`,
};

// Helper to replace [N] citation tokens with interactive CitationPill components
function renderWithCitations(children, sources = []) {
  if (!children) return children;
  if (typeof children === 'string') {
    const parts = children.split(/(\[\d+\])/g);
    if (parts.length === 1) return children;
    return parts.map((part, index) => {
      const match = part.match(/^\[(\d+)\]$/);
      if (match) {
        const id = parseInt(match[1], 10);
        const source = (sources || []).find(s => s.id === id);
        return <CitationPill key={index} id={id} source={source} />;
      }
      return part;
    });
  }
  if (Array.isArray(children)) {
    return children.map((child, i) => (
      <span key={i}>{renderWithCitations(child, sources)}</span>
    ));
  }
  if (children.props && children.props.children) {
    return {
      ...children,
      props: {
        ...children.props,
        children: renderWithCitations(children.props.children, sources),
      },
    };
  }
  return children;
}

const workflowSuggestions = [
  "Prepay ₹45L home loan vs invest in Nifty 50: Which yields higher net worth?",
  "Simulate a 50 bps RBI rate hike & 15% crude oil shock on my portfolio",
  "Optimize tax under Finance Act 2024: Compare New vs Old Regime with 80C & NPS",
  "Stress-test my retirement for a ₹1.5L/mo lifestyle with 6.5% inflation",
  "Analyze emergency cash runway & liquidity health score if income halts for 6 months",
];

export default function Workspace() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // ── Session state ──
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // ── Glass-Box Artifact State ──
  const [activeArtifact, setActiveArtifact] = useState(null);
  const [isArtifactOpen, setIsArtifactOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // ── Slash Command Skills Palette State ──
  const [isSlashOpen, setIsSlashOpen] = useState(false);
  const [slashIndex, setSlashIndex] = useState(0);
  const [hoveredSkillId, setHoveredSkillId] = useState(null);
  const slashMenuRef = useRef(null);

  // Compute filtered research skills based on input after '/'
  const slashFilter = useMemo(() => {
    if (!input.startsWith('/')) return '';
    return input.slice(1).trim().toLowerCase();
  }, [input]);

  const filteredSkills = useMemo(() => {
    if (!input.startsWith('/')) return [];
    return searchSkills(slashFilter);
  }, [input, slashFilter]);

  // Keep slashIndex within bounds of filtered list
  useEffect(() => {
    if (slashIndex >= filteredSkills.length) {
      setSlashIndex(0);
    }
  }, [filteredSkills.length, slashIndex]);

  // Active skill for hover / preview card
  const activeSkill = useMemo(() => {
    if (hoveredSkillId) {
      const found = filteredSkills.find(s => s.id === hoveredSkillId);
      if (found) return found;
    }
    return filteredSkills[slashIndex] || filteredSkills[0] || null;
  }, [filteredSkills, hoveredSkillId, slashIndex]);

  // Dismiss slash palette when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (
        slashMenuRef.current &&
        !slashMenuRef.current.contains(e.target) &&
        !inputRef.current?.contains(e.target)
      ) {
        setIsSlashOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectSkill = (skill) => {
    if (!skill) return;
    setInput(skill.promptTemplate);
    setIsSlashOpen(false);
    setHoveredSkillId(null);
    inputRef.current?.focus();
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInput(val);
    if (val.startsWith('/')) {
      setIsSlashOpen(true);
    } else {
      setIsSlashOpen(false);
    }
  };

  const handleInputKeyDown = (e) => {
    if (!isSlashOpen || filteredSkills.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSlashIndex(prev => (prev + 1) % filteredSkills.length);
      setHoveredSkillId(null);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSlashIndex(prev => (prev - 1 + filteredSkills.length) % filteredSkills.length);
      setHoveredSkillId(null);
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      const chosen = activeSkill || filteredSkills[0];
      if (chosen) {
        handleSelectSkill(chosen);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsSlashOpen(false);
    }
  };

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
    setIsSlashOpen(false);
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
    } catch {
      setIsProcessing(false);
      setMessages(prev => [...prev, { role: 'system', text: 'Error connecting to the AI engine. Please verify the connection and try again.' }]);
    }
  };

  const handleAgentResult = (result) => {
    const resp = result?.response || {};
    const rawText = resp.text
      || resp.message
      || result?.error
      || (typeof result?.message === 'string' ? result.message : null)
      || 'Processed successfully.';

    const safeText = typeof rawText === 'string'
      ? rawText
      : Array.isArray(rawText)
        ? rawText.map(b => (typeof b === 'string' ? b : b?.text || JSON.stringify(b))).join('\n')
        : JSON.stringify(rawText);

    const artifact = resp.artifact || null;
    if (artifact) {
      setActiveArtifact(artifact);
      setIsArtifactOpen(true);
    }

    setMessages(prev => [
      ...prev,
      {
        role: 'system',
        text: safeText,
        title: resp.title || 'Financial Analysis',
        toolsUsed: Array.isArray(resp.toolsUsed) ? resp.toolsUsed : [],
        sources: Array.isArray(resp.sources) ? resp.sources : [],
        reasoningTrace: Array.isArray(resp.reasoningTrace) ? resp.reasoningTrace : [],
        confidence: resp.confidence || null,
        artifact,
        durationMs: resp.durationMs || 0,
        uiComponent: resp.uiComponent || null,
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
            title: m.title,
            toolsUsed: m.toolsUsed || [],
            sources: m.sources || [],
            reasoningTrace: m.reasoningTrace || [],
            confidence: m.confidence || null,
            artifact: m.artifact || null,
            durationMs: m.durationMs || 0,
            uiComponent: m.uiComponent || null,
          })),
        ]);

        const lastWithArtifact = [...session.messages].reverse().find(m => m.artifact);
        if (lastWithArtifact) {
          setActiveArtifact(lastWithArtifact.artifact);
        }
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

      {/* ─── Main Workspace Body (Full-width Centered Stream or 50/50 Desktop Split) ─── */}
      <div className={isArtifactOpen ? 'ws-split-layout' : 'ws-chat-column'} style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {/* Left Column: Conversational Stream & Action Dock */}
        <div className="ws-chat-column">
          {/* ─── Messages Scrollable Stream (Stitch exact: centered 800px or full column in split) ─── */}
          <div className="ws-messages" style={{ flex: 1, overflowY: 'auto', padding: isArtifactOpen ? '20px 16px' : '24px 24px', display: 'flex', justifyContent: 'center' }}>
            <div style={{ maxWidth: isArtifactOpen ? '100%' : 800, width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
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
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              p: ({ children }) => <div className="paragraph-block" style={{ margin: '0.6em 0', lineHeight: 1.6 }}>{renderWithCitations(children, msg.sources)}</div>,
                              li: ({ children }) => <li>{renderWithCitations(children, msg.sources)}</li>,
                              strong: ({ children }) => <strong>{renderWithCitations(children, msg.sources)}</strong>,
                            }}
                          >
                            {String(msg.text || '')}
                          </ReactMarkdown>
                        </div>
                      )}
                    </div>

                    {/* Glass-Box Trust Layer (Claude-style Deliberation, Citations & Confidence) */}
                    {msg.role !== 'user' && (msg.reasoningTrace?.length > 0 || msg.toolsUsed?.length > 0) && (
                      <TrustTrace
                        reasoningTrace={msg.reasoningTrace || []}
                        confidence={msg.confidence}
                        durationMs={msg.durationMs}
                        toolsUsed={msg.toolsUsed || []}
                        sources={msg.sources || []}
                        hasArtifact={!!msg.artifact}
                        onOpenArtifact={() => {
                          if (msg.artifact) {
                            setActiveArtifact(msg.artifact);
                            setIsArtifactOpen(true);
                          }
                        }}
                      />
                    )}

                    {/* Interactive UI component */}
                    {msg.uiComponent && (
                      <InteractiveUI component={msg.uiComponent} onSubmit={handleInteractiveSubmit} submitted={false} />
                    )}
                  </div>
                </div>
              ))}

              {/* Cursor-style Live Execution Stepper */}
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
                    <LiveExecutionStepper />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* ─── Fixed Bottom Input Bar (Stitch exact: pill, chips, compliance) ─── */}
          <div className="ws-input-bar" style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-card)', padding: '12px 24px', flexShrink: 0 }}>
            <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 10, position: 'relative' }}>
              {/* Floating Slash Command Skills Palette with Antigravity-Style Hover Card */}
              {isSlashOpen && filteredSkills.length > 0 && (
                <div
                  ref={slashMenuRef}
                  className="ws-slash-palette"
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 12px)',
                    left: 0,
                    right: 0,
                    zIndex: 60,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    background: 'rgba(19, 18, 27, 0.96)',
                    backdropFilter: 'blur(24px)',
                    WebkitBackdropFilter: 'blur(24px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: 12,
                    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.8)',
                    padding: 10,
                    maxHeight: 340,
                  }}
                >
                  {/* Left Column: Command List */}
                  <div
                    style={{
                      flex: '1 1 320px',
                      minWidth: 280,
                      maxHeight: 310,
                      overflowY: 'auto',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                      paddingRight: 4,
                    }}
                  >
                    <div style={{ padding: '4px 8px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-tertiary)' }}>
                        Research Skills ({filteredSkills.length})
                      </span>
                      <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>
                        / to filter
                      </span>
                    </div>

                    {filteredSkills.map((skill, idx) => {
                      const isSelected = (activeSkill && activeSkill.id === skill.id) || (!activeSkill && idx === slashIndex);
                      return (
                        <div
                          key={skill.id}
                          onClick={() => handleSelectSkill(skill)}
                          onMouseEnter={() => {
                            setSlashIndex(idx);
                            setHoveredSkillId(skill.id);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: '8px 10px',
                            borderRadius: 8,
                            cursor: 'pointer',
                            background: isSelected ? 'rgba(108, 99, 255, 0.2)' : 'transparent',
                            border: isSelected ? '1px solid rgba(135, 129, 255, 0.4)' : '1px solid transparent',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <div
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 6,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: isSelected ? 'rgba(108, 99, 255, 0.35)' : 'rgba(255, 255, 255, 0.05)',
                              color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                              flexShrink: 0,
                            }}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                              {skill.icon}
                            </span>
                          </div>
                          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                                {skill.command}
                              </span>
                              <span style={{ fontSize: 11, color: 'var(--text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {skill.name}
                              </span>
                            </div>
                            <span style={{ fontSize: 11, color: 'var(--text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {skill.summary}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Column: Antigravity-Style Floating Preview Card */}
                  {activeSkill && (
                    <div
                      className="ws-slash-card"
                      style={{
                        flex: '1 1 360px',
                        minWidth: 280,
                        maxHeight: 310,
                        background: 'rgba(10, 10, 15, 0.85)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: 8,
                        padding: 12,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        overflowY: 'auto',
                      }}
                    >
                      {/* Header */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 6,
                              background: 'rgba(108, 99, 255, 0.25)',
                              border: '1px solid rgba(135, 129, 255, 0.4)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'var(--primary)',
                              flexShrink: 0,
                            }}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                              {activeSkill.icon}
                            </span>
                          </div>
                          <div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                              {activeSkill.command}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                              {activeSkill.name}
                            </div>
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 600,
                            padding: '2px 8px',
                            borderRadius: 9999,
                            background: 'rgba(108, 99, 255, 0.15)',
                            border: '1px solid rgba(108, 99, 255, 0.3)',
                            color: 'var(--primary)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {activeSkill.category}
                        </span>
                      </div>

                      {/* Description */}
                      <div style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
                        {activeSkill.description}
                      </div>

                      {/* Prompt Template Preview */}
                      <div
                        style={{
                          marginTop: 'auto',
                          background: 'rgba(0, 0, 0, 0.5)',
                          border: '1px solid rgba(255, 255, 255, 0.06)',
                          borderRadius: 6,
                          padding: '8px 10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 4,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-tertiary)' }}>
                            Prompt Template Preview
                          </span>
                          <span style={{ fontSize: 9.5, color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>
                            Tab or Enter ↵
                          </span>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-primary)', fontStyle: 'italic', lineHeight: 1.35 }}>
                          &ldquo;{activeSkill.promptTemplate}&rdquo;
                        </div>
                      </div>

                      {/* Navigation Keys Helper */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-tertiary)', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: 6 }}>
                        <span>↑↓ to navigate</span>
                        <span>↵ / Tab to select</span>
                        <span>Esc to dismiss</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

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
                  onChange={handleInputChange}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Ask a financial question or type / for research skills..."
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

        {/* Right Column (Desktop >=1024px) / Sheet (Mobile <1024px) */}
        {isArtifactOpen && (
          <div className="ws-artifact-column">
            <ArtifactPanel
              isOpen={isArtifactOpen}
              onClose={() => setIsArtifactOpen(false)}
              artifact={activeArtifact}
            />
          </div>
        )}
      </div>
    </div>
  );
}

