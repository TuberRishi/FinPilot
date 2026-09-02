'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, Zap, PanelRightOpen, PanelRightClose, CheckCircle2, Loader2, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import InteractiveUI from '../../../components/workspace/InteractiveUI';

const workflowSuggestions = [
  "How should I invest a 5L bonus for 5 years?",
  "Calculate EMI for a 50L home loan at 8.5%",
  "Which tax regime saves me more on 15L salary?",
  "Help me assess my risk tolerance",
];

export default function Workspace() {
  const [messages, setMessages] = useState([
    {
      role: 'system',
      text: `Hey! 👋 I'm **FinPilot**, your AI financial advisor.\n\nAsk me anything about **taxes, loans, investments, or goals** — I'll analyze it using real financial tools and give you a structured report.\n\nTry one of the suggestions below to get started!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showTimeline, setShowTimeline] = useState(true);
  const [activeTimeline, setActiveTimeline] = useState([]);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  // Read query params for AI pre-fill
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const q = urlParams.get('q');
      if (q) {
        // Remove the query param from URL without reloading the page
        window.history.replaceState({}, '', '/dashboard/workspace');
        
        // We use a small timeout to allow initial render to finish
        setTimeout(() => {
          handleSend(q);
        }, 100);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = async (text) => {
    const query = text || input.trim();
    if (!query || isProcessing) return;

    const userMessage = { role: 'user', text: query };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsProcessing(true);
    setActiveTimeline([{ label: 'Analyzing query...', status: 'running' }]);

    try {
      const history = [...messages, userMessage]
        .filter(m => m.role === 'user' || m.role === 'system')
        .slice(-10)
        .map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', text: m.text }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: query, conversationHistory: history }),
      });
      const result = await res.json();
      handleAgentResult(result);
    } catch (e) {
      setIsProcessing(false);
      setActiveTimeline([]);
      setMessages(prev => [...prev, { role: 'system', text: '⚠️ Error connecting to the AI engine. Please try again.' }]);
    }
  };

  const handleAgentResult = (result) => {
    if (result.response?.toolsUsed?.length > 0) {
      setActiveTimeline(result.response.toolsUsed.map(tc => ({
        label: tc.tool.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        detail: `${Object.keys(tc.args || {}).length} params`,
        status: 'done',
      })));
    } else {
      setActiveTimeline([{ label: 'Direct Response', status: 'done' }]);
    }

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

  /**
   * Handle interactive form submission.
   * Sends the form data back to the AI as a structured user message.
   */
  const handleInteractiveSubmit = async (formData) => {
    // Build a readable summary of what the user submitted
    const entries = Object.entries(formData)
      .map(([key, value]) => {
        const label = key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        const displayValue = Array.isArray(value) ? value.join(', ') : value;
        return `${label}: ${displayValue}`;
      })
      .join('\n');

    const formMessage = `Here are my details:\n${entries}`;
    
    // Send it as a regular user message
    await handleSend(formMessage);
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - var(--topbar-height) - 48px)', gap: '16px' }}>
      {/* Main Chat */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden',
        background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-subtle)',
      }}>
        {/* Header */}
        <div style={{
          padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '8px',
              background: 'var(--primary-soft)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', color: 'var(--primary)',
            }}>
              <Bot size={16} />
            </div>
            <h2 style={{ fontSize: '0.95rem', margin: 0, fontWeight: 600 }}>FinPilot AI</h2>
            <span style={{
              fontSize: '0.7rem', padding: '2px 8px', borderRadius: 'var(--radius-full)',
              background: 'var(--success-soft)', color: 'var(--success)', fontWeight: 500,
            }}>Online</span>
          </div>
          <button
            onClick={() => setShowTimeline(!showTimeline)}
            style={{ color: 'var(--text-tertiary)', padding: '6px', borderRadius: '6px', transition: 'all var(--transition-fast)' }}
            title={showTimeline ? 'Hide timeline' : 'Show timeline'}
          >
            {showTimeline ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
          </button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: 'flex', gap: '12px',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
              animation: 'fadeInUp 0.3s var(--ease-out) forwards',
            }}>
              {/* Avatar */}
              <div style={{
                width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0,
                background: msg.role === 'user'
                  ? 'linear-gradient(135deg, var(--primary), hsl(280, 70%, 60%))'
                  : 'var(--primary-soft)',
                border: msg.role === 'user' ? 'none' : '1px solid var(--border-subtle)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: msg.role === 'user' ? 'white' : 'var(--primary)',
                fontSize: '0.75rem', fontWeight: 700,
              }}>
                {msg.role === 'user' ? <User size={14} /> : <Zap size={14} />}
              </div>

              {/* Message Bubble */}
              <div style={{ maxWidth: '80%' }}>
                <div style={{
                  background: msg.role === 'user' ? 'var(--primary)' : 'var(--bg-elevated)',
                  color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                  padding: msg.role === 'user' ? '12px 18px' : '16px 20px',
                  borderRadius: '16px',
                  borderTopRightRadius: msg.role === 'user' ? '4px' : '16px',
                  borderTopLeftRadius: msg.role === 'user' ? '16px' : '4px',
                  border: msg.role === 'user' ? 'none' : '1px solid var(--border-subtle)',
                  lineHeight: 1.6,
                }}>
                  {msg.role === 'user' ? (
                    <span style={{ fontSize: '0.93rem' }}>{msg.text}</span>
                  ) : (
                    <div className="prose">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                    </div>
                  )}
                </div>

                {/* Interactive UI Component (rendered below the message bubble) */}
                {msg.uiComponent && (
                  <InteractiveUI
                    component={msg.uiComponent}
                    onSubmit={handleInteractiveSubmit}
                    submitted={false}
                  />
                )}
              </div>
            </div>
          ))}

          {/* Processing Indicator */}
          {isProcessing && (
            <div style={{ display: 'flex', gap: '12px', animation: 'fadeIn 0.3s ease forwards' }}>
              <div style={{
                width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0,
                background: 'var(--primary-soft)', border: '1px solid var(--border-subtle)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)',
              }}>
                <Loader2 size={14} className="animate-spin" />
              </div>
              <div style={{
                background: 'var(--bg-elevated)', padding: '14px 20px',
                borderRadius: '16px', borderTopLeftRadius: '4px',
                border: '1px solid var(--border-subtle)',
                display: 'flex', alignItems: 'center', gap: '8px',
                color: 'var(--text-secondary)', fontSize: '0.9rem',
              }}>
                <div className="animate-shimmer" style={{
                  width: '120px', height: '12px', borderRadius: '6px',
                  background: 'var(--bg-hover)',
                }} />
                Thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-subtle)' }}>
          {/* Suggestions */}
          {messages.length <= 1 && (
            <div style={{
              display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px',
              scrollbarWidth: 'none', msOverflowStyle: 'none',
            }}>
              {workflowSuggestions.map((s, i) => (
                <button key={i} onClick={() => handleSend(s)} style={{
                  padding: '8px 16px', background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-full)',
                  whiteSpace: 'nowrap', fontSize: '0.82rem', color: 'var(--text-secondary)',
                  transition: 'all var(--transition-fast)', cursor: 'pointer',
                  animation: `fadeInUp 0.4s var(--ease-out) ${i * 0.05}s forwards`,
                  opacity: 0,
                }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask a financial question..."
              style={{
                flex: 1, background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                padding: '14px 20px', borderRadius: 'var(--radius-full)',
                color: 'var(--text-primary)', fontSize: '0.93rem', outline: 'none',
                transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'var(--primary)';
                e.target.style.boxShadow = '0 0 0 3px var(--primary-soft)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'var(--border-subtle)';
                e.target.style.boxShadow = 'none';
              }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isProcessing}
              style={{
                width: '48px', height: '48px', borderRadius: '50%',
                background: (!input.trim() || isProcessing) ? 'var(--bg-elevated)' : 'var(--primary)',
                color: (!input.trim() || isProcessing) ? 'var(--text-tertiary)' : 'var(--bg-base)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: (!input.trim() || isProcessing) ? 'none' : 'var(--shadow-glow-primary)',
                transition: 'all var(--transition-fast)',
                cursor: (!input.trim() || isProcessing) ? 'not-allowed' : 'pointer',
                flexShrink: 0,
              }}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Timeline Panel */}
      {showTimeline && (
        <div style={{
          width: '280px', flexShrink: 0,
          background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)', padding: '20px',
          display: 'flex', flexDirection: 'column',
          animation: 'slideInRight 0.3s var(--ease-out) forwards',
        }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '20px' }}>
            Execution Timeline
          </h3>
          
          {activeTimeline.length === 0 ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '0.85rem', padding: '20px' }}>
              <p>Ask a question to see the AI&apos;s execution steps here.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              {activeTimeline.map((step, i) => (
                <div key={i} style={{
                  display: 'flex', gap: '12px', alignItems: 'flex-start',
                  padding: '12px 0',
                  animation: `fadeInUp 0.3s var(--ease-out) ${i * 0.1}s forwards`,
                  opacity: 0,
                }}>
                  {/* Dot + Line */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0' }}>
                    <div style={{
                      width: '24px', height: '24px', borderRadius: '50%', flexShrink: 0,
                      background: step.status === 'done' ? 'var(--success-soft)' : 'var(--primary-soft)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: step.status === 'done' ? 'var(--success)' : 'var(--primary)',
                      border: `1px solid ${step.status === 'done' ? 'var(--success)' : 'var(--primary)'}25`,
                    }}>
                      {step.status === 'done' ? <CheckCircle2 size={12} /> : <Loader2 size={12} className="animate-spin" />}
                    </div>
                    {i < activeTimeline.length - 1 && (
                      <div style={{ width: '2px', height: '24px', background: 'var(--border-subtle)' }} />
                    )}
                  </div>
                  {/* Text */}
                  <div style={{ paddingTop: '2px' }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: 500, marginBottom: '2px' }}>{step.label}</p>
                    {step.detail && <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{step.detail}</p>}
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
