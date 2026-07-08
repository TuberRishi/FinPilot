import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, Zap, PanelRightOpen, PanelRightClose } from 'lucide-react';
import { processMessage, workflowSuggestions } from '../data/workflowEngine';
import DecisionReport from '../components/DecisionReport';
import WorkflowTimeline from '../components/WorkflowTimeline';
import DataCollectionForm from '../components/DataCollectionForm';

export default function Workspace() {
  const [messages, setMessages] = useState([
    {
      role: 'system',
      text: `Welcome to your **Financial Workspace**.

This is not a chatbot — it's your intelligent financial operating environment.

**Describe any financial goal or question**, and I'll:
1. Detect your intent
2. Select the right workflow
3. Run financial analysis engines
4. Produce a structured Decision Report with full transparency

Every recommendation comes with **"Why?"** — you'll always understand the reasoning.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showTimeline, setShowTimeline] = useState(true);
  
  // State for the multi-turn conversational FIE
  const [workflowState, setWorkflowState] = useState(null);
  const [activeTimeline, setActiveTimeline] = useState([]);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing, workflowState]);

  // Handle a new text query from the user
  const handleSend = async (text) => {
    const query = text || input.trim();
    if (!query || isProcessing) return;

    // Add user message
    setMessages(prev => [...prev, { role: 'user', text: query }]);
    setInput('');
    setIsProcessing(true);

    // If there is no active workflow, or the user is overriding an existing one, pass null state
    const result = processMessage(query, null);
    
    // Process the FIE result
    handleFieResult(result);
  };

  // Handle an answer submitted from an inline DataCollectionForm
  const handleFormSubmit = (field, value) => {
    if (!workflowState) return;
    
    // We don't add the answer as a visual chat bubble here since the form changes to "submitted" state,
    // but you could add a user bubble if desired.
    setIsProcessing(true);
    
    const result = processMessage({ field, value }, workflowState);
    handleFieResult(result);
  };

  // Process the result returned from the FIE processMessage
  const handleFieResult = (result) => {
    setWorkflowState(result.state);
    
    // Update timeline if available
    if (result.state && result.state.executionPlan) {
      setActiveTimeline(result.state.executionPlan);
    }
    
    setTimeout(() => {
      if (result.type === 'question') {
        // FIE needs more data
        setMessages(prev => [
          ...prev, 
          { 
            role: 'system', 
            text: `To give you the most accurate analysis, I need a bit more information.`,
            formQuestion: result.response.question,
          }
        ]);
        setIsProcessing(false);
      } 
      else if (result.type === 'report') {
        // FIE generated a final report
        
        // Progress timeline to done
        if (result.state && result.state.executionPlan) {
          setActiveTimeline(result.state.executionPlan.map(s => ({ ...s, status: 'done' })));
        }
        
        setMessages(prev => [
          ...prev, 
          { 
            role: 'ai', 
            report: result.response, 
            intent: result.state.workflowId 
          }
        ]);
        setIsProcessing(false);
      }
      else if (result.type === 'error') {
        // FIE encountered an error
        setMessages(prev => [
          ...prev, 
          { 
            role: 'system', 
            text: `**Error processing workflow:** ${result.response.message}`
          }
        ]);
        setIsProcessing(false);
      }
    }, 500); // Small artificial delay to show "processing" state
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="workspace-container">
      {/* Main conversation area */}
      <div className="workspace-main">
        <div className="workspace-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`ws-message ws-${msg.role}`}>
              {msg.role === 'user' && (
                <div className="ws-user-msg">
                  <div className="ws-avatar ws-avatar-user"><User size={16} /></div>
                  <div className="ws-user-bubble">{msg.text}</div>
                </div>
              )}

              {msg.role === 'system' && (
                <div className="ws-system-msg">
                  <div className="ws-avatar ws-avatar-ai"><Sparkles size={16} /></div>
                  <div className="ws-system-bubble">
                    <div dangerouslySetInnerHTML={{ __html: formatMd(msg.text) }} />
                    {msg.formQuestion && (
                      <DataCollectionForm 
                        question={msg.formQuestion} 
                        onSubmit={handleFormSubmit} 
                      />
                    )}
                  </div>
                </div>
              )}

              {msg.role === 'ai' && msg.report && (
                <div className="ws-ai-msg">
                  <div className="ws-avatar ws-avatar-ai"><Sparkles size={16} /></div>
                  <div className="ws-ai-content">
                    {msg.intent && (
                      <div className="ws-intent-badge">
                        <Zap size={12} />
                        {msg.intent.replace(/^\w/, c => c.toUpperCase())} Workflow
                      </div>
                    )}
                    <DecisionReport report={msg.report} />
                  </div>
                </div>
              )}
            </div>
          ))}

          {isProcessing && (
            <div className="ws-message ws-ai">
              <div className="ws-ai-msg">
                <div className="ws-avatar ws-avatar-ai"><Sparkles size={16} /></div>
                <div className="ws-processing">
                  <div className="ws-processing-text">
                    <Zap size={14} className="wf-spin" />
                    Financial Intelligence Engine processing...
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="ws-suggestions">
            <div className="ws-suggestions-label">Try asking:</div>
            <div className="ws-suggestions-grid">
              {workflowSuggestions.map((q, i) => (
                <button key={i} className="ws-suggestion-chip" onClick={() => handleSend(q)}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="ws-input-area">
          <div className="ws-input-wrapper">
            <input
              type="text"
              placeholder="Describe your financial goal or question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isProcessing}
            />
            <button onClick={() => handleSend()} disabled={isProcessing || !input.trim()}>
              <Send size={18} />
            </button>
          </div>
          <div className="ws-input-hint">
            FinPilot uses deterministic calculations + trusted knowledge. AI explains, it doesn't decide.
          </div>
        </div>
      </div>

      {/* Workflow Timeline Panel */}
      <div className={`workspace-panel ${showTimeline ? 'open' : 'closed'}`}>
        <button className="ws-panel-toggle" onClick={() => setShowTimeline(!showTimeline)} title={showTimeline ? 'Hide panel' : 'Show workflow'}>
          {showTimeline ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
        </button>
        {showTimeline && (
          <div className="ws-panel-content">
            <WorkflowTimeline steps={activeTimeline} visible={activeTimeline.length > 0} />
            
            {/* Show data collection progress in timeline */}
            {workflowState && workflowState.status === 'collecting' && (
              <div className="ws-collection-progress">
                <div className="ws-cp-header">
                  <span>Data Collection</span>
                  <span>{workflowState.questionQueue.filter(q => q.answered).length} / {workflowState.questionQueue.length}</span>
                </div>
                <div className="ws-cp-bar">
                  <div 
                    className="ws-cp-fill" 
                    style={{ width: `${(workflowState.questionQueue.filter(q => q.answered).length / workflowState.questionQueue.length) * 100}%` }}
                  ></div>
                </div>
                <div className="ws-cp-text text-xs text-tertiary mt-2">
                  Waiting for user input...
                </div>
              </div>
            )}

            {activeTimeline.length === 0 && (!workflowState || workflowState.status !== 'collecting') && (
              <div className="ws-panel-empty">
                <Zap size={24} color="var(--text-tertiary)" />
                <p>Workflow execution will appear here when you ask a question.</p>
                <p className="text-xs text-tertiary">See exactly which financial engines run and how decisions are made.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function formatMd(text) {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^\d+\. (.*$)/gm, '<div style="padding-left:4px;margin:3px 0">$&</div>')
    .replace(/\n/g, '<br/>');
}
