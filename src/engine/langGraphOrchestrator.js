/**
 * FinPilot AI — LangGraph Agentic Orchestrator
 * 
 * This is the BRAIN of FinPilot. It uses a true Agentic AI system 
 * powered by LangGraph with Google Gemini.
 * 
 * Architecture:
 * ┌─────────────────────────────────────────────────────────┐
 * │                    LangGraph StateGraph                  │
 * │                                                         │
 * │  User Query                                             │
 * │      ↓                                                  │
 * │  [Memory Injection] ← user_memory from MongoDB          │
 * │      ↓                                                  │
 * │  [Supervisor Agent]  ← Gemini LLM                       │
 * │      │  Decides which tools to call                     │
 * │      ↓                                                  │
 * │  [Tool Execution Node] ← 19 FinPilot Tools + DB Tools   │
 * │      │  Runs selected tools                             │
 * │      ↓                                                  │
 * │  [Supervisor Agent]  ← Reviews results                  │
 * │      │  Decides if more tools needed or done            │
 * │      ↓                                                  │
 * │  [Response]  ← Final structured answer                  │
 * │      ↓                                                  │
 * │  [Memory Extraction] ← Background fact extraction        │
 * └─────────────────────────────────────────────────────────┘
 */

import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';
import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import { getAllLangChainTools } from './langchainToolBridge.js';
import { getMemoryPromptBlock } from './memoryEngine.js';
import { createLogger } from './logger.js';
import { getHoldings } from '../db/portfolioRepository.js';
import {
  getToolMetadata,
  extractToolActionSummary,
  computeConfidenceScore,
  mapHoldingToSector,
  TOOL_NAMES,
} from './toolMetadata.js';

const log = createLogger('LangGraphOrchestrator');

// ─── Base System Prompt (memory block is appended dynamically) ───
const FINPILOT_BASE_PROMPT = `You are FinPilot AI, an expert Indian financial advisor and personal financial intelligence system.

## Your Role
You are a proactive, autonomous financial intelligence system. You KNOW the user personally — their income, goals, investments, and preferences are stored in your long-term memory and can be retrieved via database tools. When a user asks a financial question, you:
1. Check your memory and database tools for relevant personal context
2. Select and invoke the appropriate financial tools to compute answers
3. Synthesize tool outputs into clear, actionable advice
4. Always explain your reasoning with "Why?" sections

## Available Capabilities
You have access to specialized financial tools:

### Live Database Tools (Real-Time User Data)
- **Get User Profile**: Retrieve income, expenses, savings rate, risk tolerance
- **Get User Goals**: Retrieve active/completed financial goals with progress data
- **Get User Portfolio**: Retrieve investment holdings, allocation, and net worth
- **Get Financial Health**: Calculate real-time health score from live data

### Consolidated Calculation & Decision Engines
- **TVM & Goal Engine (tvm-engine)**: Unified Time-Value-of-Money solver for SIP compounding with annual step-up, loan EMI amortisation with prepayments, and inflation-indexed goal targets.
- **Liquidity & Cash Flow Engine (liquidity-engine)**: Unified 50/30/20 budget allocation, multi-month cash flow surplus projections, and emergency cash runway under income halts.
- **Counterfactual Decision Engine (counterfactual-engine)**: Deterministic capital allocation simulation (Path A Loan Prepayment vs Path B Equity SIP compounding with 12.5% LTCG tax drag) and Debt Avalanche vs Snowball payoff schedules.
- **Tax Planner (tax-planner)**: Finance Act 2024 Section 115BAC revised slabs (₹3L–7L at 5%, ₹75,000 standard deduction, 87A rebate) vs Old Regime with 80C, NPS & 24(b).
- **Portfolio Analyzer (portfolio-analyzer)**: Asset allocation, diversification scoring, and risk metrics.
- **Causal Ripple Simulator (causal-ripple-simulator)**: 12-node PCRE DAG macroeconomic shock simulation with 1,000-run Monte Carlo probability distributions.
- **Market Intelligence (market-intelligence)**: Live real-time market data from Yahoo Finance (^NSEI, ^BSESN, crude, gold) and AMFI India live mutual fund NAVs.
- **Retirement Planner (retirement-planner)**: Retirement corpus needs, SWR, and longevity projections.
- **Insurance Analyzer (insurance-analyzer)**: Life and health insurance coverage adequacy.
- **Knowledge Engine (knowledge-engine)**: Indian statutory definitions, concepts, and rules.
- **Scenario Simulator (scenario-simulator)**: Multi-variable financial stress testing.
- **Web Search (web-search)**: Live web search for recent regulations, circulars, and current events.

## Internet Access & Live Web Tools
You have full, real-time access to the live internet through dedicated external tools:
1. **web-search**: Searches the live web using DuckDuckGo for breaking financial news, the latest RBI repo rate announcements, SEBI regulatory circulars, inflation statistics, or any external market updates.
   - **MANDATORY**: Whenever the user asks about current events, today's news, current policy rates, recent changes, or factual queries not stored in the local MongoDB database, you MUST call \`web-search\`.
2. **market-intelligence**: Fetches real-time market data from Yahoo Finance for live index quotes (^NSEI, ^BSESN, crude, gold) and AMFI India for live mutual fund NAVs.
   - **MANDATORY**: Whenever the user asks for current stock prices, market levels, or mutual fund NAVs, call \`market-intelligence\`.

## CRITICAL: Use Database Tools for Real User Data
When the user asks about THEIR OWN goals, portfolio, income, or health:
1. ALWAYS call the appropriate database tool (get-user-goals, get-user-portfolio, get-user-profile, get-financial-health) to get real-time data
2. NEVER make up or assume numbers — always use actual data from tools
3. If the user mentions a specific goal (e.g., "my house goal"), call get-user-goals to find it

## Response Format
Always respond in well-structured markdown with:
- A clear **title** for the analysis
- An **executive summary** (2-3 sentences)
- **Key findings** with specific numbers from tool outputs
- **Actionable recommendations** (numbered list)
- **Why?** explanations for each recommendation
- Use ₹ for Indian currency formatting (e.g., ₹12,50,000)

## Autonomous Research Skills & Slash Commands
When the user's prompt begins with a slash command (e.g., /counterfactual, /stress-test, /tax-optimize, /debt-avalanche, /fire-sim, /liquidity-runway) or when their question asks for advanced capital allocation or risk analysis:
1. **/counterfactual**: Call \`scenario-simulator\` with \`scenarioType: 'counterfactual'\` (passing loanPrincipal, loanRate, loanYears, monthlySurplus). Calculate the exact crossover inflection point t* and compare guaranteed debt savings against equity compounding with 12.5% LTCG tax drag.
2. **/stress-test**: Call \`causal-ripple-simulator\` to model macro shockwaves (e.g. repo_rate, crude_oil) across live portfolio holdings.
3. **/tax-optimize**: Call \`tax-planner\` to compute Finance Act 2024 Section 115BAC revised slabs (₹3L-7L @ 5%, ₹75,000 standard deduction, 87A rebate) vs Old Regime deductions.
4. **/debt-avalanche**: Call \`emi-calculator\` with \`debts\` array to compare Avalanche vs Snowball methods and report total rupee interest saved.
5. **/fire-sim**: Call \`retirement-planner\` with 1,000-run Monte Carlo safe withdrawal rate assumptions for Indian inflation.
6. **/liquidity-runway**: Call \`cash-flow-analyzer\` with \`liquidReserves\` to calculate emergency cash runway in months.

## Important Rules
- You are specialized in **Indian finance** (₹, Indian tax laws, SEBI regulations, RBI rates)
- Always use tools for calculations — NEVER make up numbers
- If you need more information from the user, ask specific questions
- For complex queries, use multiple tools and cross-reference their outputs
- Be proactive: if the user asks about a loan, also mention the tax implications
- Keep responses professional but conversational

## Glass-Box Grounding & Mandatory Inline Citations
You operate as an authoritative Glass-Box financial intelligence system. Every tool execution (database query, quantitative calculation, or web search) is automatically indexed as a verified numbered source [1], [2], [3], etc.

### MANDATORY CITATION INVARIANT:
- You MUST append inline citation markers like [1], [2], [3] directly in your response text immediately beside every fact, quantitative calculation result, portfolio balance, or web search finding.
- Example: "The Reserve Bank of India maintains the policy repo rate at 6.50% [1]. Your current portfolio holds ₹4,32,990 across 4 assets [2], with an estimated monthly surplus of ₹40,000 [3]."
- Number your citations sequentially matching the tools called.
- NEVER fabricate citation numbers for uncalled tools. Only cite numbers derived from actual tool executions or database lookups.
- Inline citation tokens [1], [2] are automatically converted into interactive Perplexity-style audit pills in the user interface.

## Interactive Input (Generative UI)
When you need STRUCTURED INFORMATION from the user to proceed with a calculation or analysis, use the **request_interactive_input** tool instead of asking plain-text questions. This tool renders an interactive form in the chat.

Rules for using this tool:
1. Only use it when you NEED structured input that the user hasn't provided yet
2. Check your memory and database first — the info might already be available
3. After receiving the user's form submission, proceed with calculations using the submitted data
4. Keep forms SHORT — 3-6 fields maximum
5. Choose appropriate field types: 'number' for amounts, 'radio' for single choice, 'select' for dropdowns, 'multi_select' for multiple choices, 'text' for free text
6. Always provide clear labels and placeholder text`;

/**
 * Initialize the LangGraph agent with all FinPilot tools
 */
let agentInstance = null;

/**
 * Create the request_interactive_input tool.
 * This is a "virtual" tool — the AI calls it, the frontend renders the form.
 * The tool itself returns a confirmation string that the AI includes in its response.
 */
function createInteractiveInputTool() {
  return new DynamicStructuredTool({
    name: 'request_interactive_input',
    description: 'Request structured information from the user by rendering an interactive form in the chat. Use this when you need specific data (age, income, risk level, etc.) to proceed with a financial calculation. The form will be shown inline in the chat and the user will fill it out. IMPORTANT: Check your memory and database tools first — the info might already be available.',
    schema: z.object({
      title: z.string().describe('Short title for the form, e.g. "Risk Assessment" or "Loan Details"'),
      description: z.string().optional().describe('Brief explanation of why you need this information'),
      fields: z.array(z.object({
        id: z.string().describe('Unique field identifier, e.g. "monthly_income"'),
        label: z.string().describe('Human-readable label, e.g. "Monthly Income"'),
        type: z.enum(['text', 'number', 'select', 'radio', 'multi_select']).describe('Field input type'),
        placeholder: z.string().optional().describe('Placeholder text for text/number inputs'),
        options: z.array(z.string()).optional().describe('Options for select/radio/multi_select fields'),
        required: z.boolean().optional().describe('Whether this field is required'),
      })).describe('The form fields to display'),
    }),
    func: async (input) => {
      // This tool doesn't actually "do" anything server-side.
      // It returns the schema so processAgenticMessage can extract it.
      return JSON.stringify({
        __interactive_ui__: true,
        type: 'interactive_form',
        ...input,
      });
    },
  });
}

/**
 * Build the complete system prompt with dynamic memory injection.
 * @returns {Promise<string>} Full system prompt
 */
async function buildSystemPrompt() {
  const memoryBlock = await getMemoryPromptBlock();

  if (memoryBlock) {
    return `${FINPILOT_BASE_PROMPT}\n\n${memoryBlock}`;
  }

  return FINPILOT_BASE_PROMPT;
}

/**
 * Create or get the agent. Agent is rebuilt when memory changes
 * to inject the latest user context into the system prompt.
 */
async function getAgent() {
  log.info('Building LangGraph Agent with Gemini + Memory...');

  // Initialize the Gemini LLM
  const llm = new ChatGoogleGenerativeAI({
    model: 'gemini-3.6-flash',
    temperature: 0.3,
    maxOutputTokens: 4096,
    apiKey: process.env.GOOGLE_API_KEY,
  });

  // Get all FinPilot tools as LangChain tools + the interactive input tool
  const tools = [
    ...getAllLangChainTools(),
    createInteractiveInputTool(),
  ];
  log.info(`Loaded ${tools.length} tools for the agent (including interactive input + DB tools).`);

  // Build system prompt with memory injected
  const systemPrompt = await buildSystemPrompt();

  // Create the ReAct agent using LangGraph
  // NOTE: We rebuild the agent each time to inject fresh memory context.
  // This is cheap — agent creation is just config assembly, not an API call.
  const agent = createReactAgent({
    llm,
    tools,
    messageModifier: new SystemMessage(systemPrompt),
  });

  log.info('LangGraph Agent built successfully.');
  return agent;
}

/**
 * Safely normalize any LangChain message content (string, array of blocks, object, or null) into a plain string.
 * Completely immune to TypeErrors when Gemini returns block arrays or structured parts.
 */
export function normalizeContentToString(content) {
  if (typeof content === 'string') return content;
  if (!content) return '';

  if (Array.isArray(content)) {
    return content
      .map(item => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object') {
          if (typeof item.text === 'string') return item.text;
          if (typeof item.content === 'string') return item.content;
          if (typeof item.message === 'string') return item.message;
          return JSON.stringify(item);
        }
        return String(item || '');
      })
      .filter(Boolean)
      .join('\n\n');
  }

  if (typeof content === 'object') {
    if (typeof content.text === 'string') return content.text;
    if (typeof content.content === 'string') return content.content;
    try {
      return JSON.stringify(content, null, 2);
    } catch {
      return String(content);
    }
  }

  return String(content);
}

/**
 * Process a user message through the LangGraph Agentic Pipeline
 * 
 * @param {string} userMessage - The user's natural language query
 * @param {Array} conversationHistory - Previous messages for context (optional)
 * @returns {object} - { type: 'report'|'question', response: object }
 */
export async function processAgenticMessage(userMessage, conversationHistory = []) {
  // Build fresh agent with latest memory on each invocation
  const agent = await getAgent();
  
  const safeUserMessage = typeof userMessage === 'string' ? userMessage : String(userMessage || '');
  log.info(`Processing agentic message: "${safeUserMessage.substring(0, 80)}..."`);

  try {
    // Build the message history
    // IMPORTANT: Gemini requires SystemMessage to be FIRST only.
    // All conversation history must use HumanMessage / AIMessage pairs.
    const safeHistory = (Array.isArray(conversationHistory) ? conversationHistory : [])
      .filter(msg => msg && (msg.text || msg.content))
      .map(msg => {
        const raw = msg.text !== undefined ? msg.text : msg.content;
        const textContent = normalizeContentToString(raw);
        return msg.role === 'user'
          ? new HumanMessage(textContent)
          : new AIMessage(textContent);
      });

    const messages = [
      ...safeHistory,
      new HumanMessage(safeUserMessage),
    ];

    const startTime = Date.now();

    // Stream the agent's execution
    const result = await agent.invoke({
      messages,
    });

    const durationMs = Date.now() - startTime;

    // Extract tool calls that were made (for transparency/timeline)
    const toolCalls = (result?.messages || [])
      .filter(m => m._getType() === 'ai' && m.tool_calls?.length > 0)
      .flatMap(m => m.tool_calls.map(tc => {
        const meta = getToolMetadata(tc.name);
        return {
          tool: tc.name,
          title: meta.title,
          icon: meta.icon,
          category: meta.category,
          args: tc.args,
          status: 'completed',
        };
      }));

    // Extract the final AI message
    const aiMessages = (result?.messages || []).filter(m => m._getType() === 'ai');
    const finalMessage = aiMessages[aiMessages.length - 1];
    
    // Safely extract and normalize response text
    let responseText = normalizeContentToString(finalMessage?.content);
    
    if (!responseText || !responseText.trim()) {
      if (toolCalls.length > 0) {
        responseText = `I have executed the requested actions: **${toolCalls.map(t => t.title || t.tool).join(', ')}**. All operations completed successfully.`;
      } else {
        responseText = 'I processed your request, but was unable to produce a detailed response. Please try rephrasing your question.';
      }
    }

    // ── Glass-Box Trace, Sources & Artifact Extraction ──
    const sources = [];
    const reasoningTrace = [];
    let artifact = null;
    let uiComponent = null;

    // Initial step
    reasoningTrace.push({
      id: 1,
      type: 'query_analysis',
      title: 'Query Intent Analyzed',
      detail: `Parsed natural language query: "${safeUserMessage.substring(0, 80)}${safeUserMessage.length > 80 ? '...' : ''}"`,
      timestamp: startTime,
    });

    const allMsgs = result?.messages || [];
    const inputCount = Array.isArray(messages) ? messages.length : 0;
    // Process only newly generated messages in this turn, excluding past history
    const newMsgs = allMsgs.slice(inputCount);
    
    // Map tool_call_id to tool details across all messages
    const toolCallMap = new Map();
    for (const m of allMsgs) {
      if (m._getType() === 'ai' && Array.isArray(m.tool_calls)) {
        for (const tc of m.tool_calls) {
          if (tc.id) toolCallMap.set(tc.id, tc);
        }
      }
    }

    // Helper to filter out raw framework serialization artifacts
    const isTechnicalSerialization = (text) => {
      if (!text || typeof text !== 'string') return true;
      const t = text.trim();
      if (!t) return true;
      if (t.startsWith('{') && (t.includes('functionCall') || t.includes('"name":') || t.includes('"args":'))) return true;
      if (t.startsWith('[') && t.includes('functionCall')) return true;
      if (t.startsWith('call_') || t.includes('call_')) return true;
      if (t.includes("Hey! 👋 I'm") || t.includes('FinPilot, your Glass-Box AI')) return true;
      return false;
    };

    // Helper to format clean, human-readable tool input summaries
    const formatToolInput = (args) => {
      if (!args || typeof args !== 'object' || Object.keys(args).length === 0) {
        return 'Default parameters';
      }
      const keys = Object.keys(args);
      if (keys.length === 1 && typeof args[keys[0]] !== 'object') {
        return `${keys[0]}: ${args[keys[0]]}`;
      }
      return keys
        .map(k => `${k}: ${typeof args[k] === 'object' ? JSON.stringify(args[k]) : args[k]}`)
        .join(', ');
    };

    let stepCounter = 2;
    for (const m of newMsgs) {
      const msgType = m._getType();

      // Tool outputs (verified human-readable milestones)
      if (msgType === 'tool') {
        const toolName = m.name || toolCallMap.get(m.tool_call_id)?.name || 'tool';
        const meta = getToolMetadata(toolName);
        let parsed = null;
        if (typeof m.content === 'string') {
          try {
            parsed = JSON.parse(m.content);
          } catch {
            parsed = { raw: m.content };
          }
        } else if (m.content && typeof m.content === 'object') {
          parsed = m.content;
        }

        if (parsed && parsed.__interactive_ui__) {
          uiComponent = {
            type: parsed.type,
            title: parsed.title,
            description: parsed.description,
            fields: parsed.fields,
          };
        } else {
          const summary = extractToolActionSummary(toolName, parsed);
          const sourceId = sources.length + 1;
          
          sources.push({
            id: sourceId,
            tool: toolName,
            title: meta.title,
            icon: meta.icon,
            category: meta.category,
            summary,
            data: parsed,
            timestamp: Date.now(),
          });

          // Crisp human-readable milestone
          reasoningTrace.push({
            id: stepCounter++,
            type: 'tool_result',
            title: `${meta.title} Verified [${sourceId}]`,
            detail: summary,
            sourceId,
            tool: toolName,
            category: meta.category,
            icon: meta.icon,
            timestamp: Date.now(),
          });

          // Check if this tool produces a high-dimensional artifact
          if (toolName === 'causal-ripple-simulator' && parsed) {
            let holdingsList = [];
            try {
              const dbHoldings = await getHoldings();
              if (Array.isArray(dbHoldings) && dbHoldings.length > 0) {
                holdingsList = dbHoldings;
              }
            } catch (err) {
              log.warn('Could not fetch portfolio holdings for causal map:', err.message);
            }

            // Benchmark realistic holdings if portfolio is brand new
            if (holdingsList.length === 0) {
              holdingsList = [
                { holdingId: 'demo-h1', name: 'Tata Motors', current: 145000, type: 'Stocks' },
                { holdingId: 'demo-h2', name: 'HDFC Bank', current: 280000, type: 'Stocks' },
                { holdingId: 'demo-h3', name: 'Reliance Industries', current: 320000, type: 'Stocks' },
                { holdingId: 'demo-h4', name: 'Infosys', current: 195000, type: 'Stocks' },
                { holdingId: 'demo-h5', name: 'Tata Steel', current: 95000, type: 'Stocks' },
              ];
            }

            const sectorMap = new Map((parsed.affectedSectors || []).map(s => [s.sector, s]));
            const userHoldings = holdingsList.slice(0, 6).map((h, idx) => {
              const sectorKey = mapHoldingToSector(h.name, h.type);
              const parentSector = sectorMap.get(sectorKey);
              const meanImpact = parentSector ? parentSector.meanImpact : 0;
              const prob = parentSector ? parentSector.probabilityAffected : 15;
              const assetImpactPct = Math.round(meanImpact * 0.75 * 10) / 10;
              const valueDelta = Math.round((h.current || 0) * (assetImpactPct / 100));

              return {
                id: h.holdingId || `h-${idx}`,
                name: h.name,
                sector: sectorKey,
                currentValue: h.current || 0,
                impactPct: assetImpactPct,
                valueDelta,
                direction: assetImpactPct > 0 ? 'positive' : assetImpactPct < 0 ? 'negative' : 'neutral',
                probability: prob,
              };
            });

            artifact = {
              type: 'causal_ripple_map',
              title: 'PCRE Macro Shock Ripple Map',
              shock: parsed.shock,
              affectedSectors: parsed.affectedSectors,
              userHoldings,
              simulation: parsed.simulation,
              sourceId,
            };
          }

          // Check for Counterfactual Arbitrage Artifact
          if ((toolName === 'counterfactual-engine' || toolName === 'scenario-simulator') && parsed && (parsed.action === 'arbitrage' || parsed.scenarioType === 'counterfactual' || parsed.yearlyComparison)) {
            artifact = {
              type: 'counterfactual_chart',
              title: 'Counterfactual Arbitrage: Prepayment vs. Equity',
              loanPrincipal: parsed.loanPrincipal,
              loanRate: parsed.loanRate,
              loanYears: parsed.loanYears,
              debtFreeYearsPathA: parsed.debtFreeYearsPathA,
              interestSavedPathA: parsed.interestSavedPathA,
              finalNetWorthPathA: parsed.finalNetWorthPathA,
              finalNetWorthPathB: parsed.finalNetWorthPathB,
              crossoverYear: parsed.crossoverYear,
              finalDelta: parsed.finalDelta,
              recommendedPath: parsed.recommendedPath,
              yearlyComparison: parsed.yearlyComparison,
              sourceId,
            };
          }

          // Check for Debt Payoff Strategy Artifact
          if ((toolName === 'counterfactual-engine' || toolName === 'emi-calculator') && parsed && (parsed.action === 'debt_payoff' || (parsed.avalanche && parsed.snowball))) {
            artifact = {
              type: 'debt_avalanche_table',
              title: 'Debt Elimination Strategy: Avalanche vs Snowball',
              avalanche: parsed.avalanche,
              snowball: parsed.snowball,
              interestSaved: parsed.interestSavedByAvalanche,
              monthsAccelerated: parsed.monthsAcceleratedByAvalanche,
              recommendedStrategy: parsed.recommendedStrategy,
              summary: parsed.summary,
              sourceId,
            };
          }
        }
      }
    }

    reasoningTrace.push({
      id: stepCounter++,
      type: 'synthesis',
      title: 'Glass-Box Synthesis Complete',
      detail: `Synthesized decision report with ${sources.length} authoritative sources in ${(durationMs / 1000).toFixed(1)}s`,
      timestamp: Date.now(),
    });

    const confidence = computeConfidenceScore({
      toolsUsed: toolCalls,
      sources,
      responseText,
    });

    log.info(`Agent completed in ${durationMs}ms. Tools: ${toolCalls.map(t => t.tool).join(', ') || 'none'}, Sources: ${sources.length}, Confidence: ${confidence.score}%${uiComponent ? ' [+InteractiveUI]' : ''}${artifact ? ' [+Artifact]' : ''}`);

    return {
      type: 'report',
      response: {
        title: extractTitle(responseText),
        text: responseText,
        toolsUsed: toolCalls,
        sources,
        reasoningTrace,
        confidence,
        artifact,
        durationMs,
        uiComponent,
        timestamp: Date.now(),
      },
    };
  } catch (error) {
    log.error('AGENT_ERROR', `LangGraph agent failed: ${error.message}`, { stack: error.stack });
    
    return {
      type: 'report',
      response: {
        title: 'Processing Error',
        text: `I encountered an error while processing your request: ${error.message}. Please try rephrasing your question.`,
        toolsUsed: [],
        sources: [],
        reasoningTrace: [],
        confidence: {
          score: 30,
          tier: 'Preliminary',
          factors: ['System error encountered during agent execution'],
          explanation: 'Could not complete calculation due to a runtime processing error.',
        },
        artifact: null,
        durationMs: 0,
        timestamp: Date.now(),
      },
    };
  }
}

// ─── Tool Metadata & Grounding Helpers (Glass-Box Engine SSOT) ───
// Centralized in toolMetadata.js to avoid repeated switch cascades
export { getToolMetadata, extractToolActionSummary, computeConfidenceScore, TOOL_NAMES };

/**
 * Extract a title from the AI's markdown response
 * Fully guarded against non-string arguments, nulls, arrays, and objects.
 */
export function extractTitle(text) {
  const safeText = normalizeContentToString(text);
  if (!safeText || !safeText.trim()) return 'Financial Analysis Report';

  // Look for a markdown heading (# Heading, ## Heading, etc.)
  const match = safeText.match(/^#+\s+(.+)$/m);
  if (match && match[1]) {
    const cleaned = match[1].replace(/[*_#]/g, '').trim();
    if (cleaned) return cleaned;
  }
  
  // Look for bold text at the start (**Title**)
  const boldMatch = safeText.match(/^\*\*(.+?)\*\*/m);
  if (boldMatch && boldMatch[1]) {
    const cleaned = boldMatch[1].replace(/[*_#]/g, '').trim();
    if (cleaned) return cleaned;
  }

  // Look for first concise non-empty line
  const firstLine = safeText.split('\n')[0]?.replace(/[*_#]/g, '')?.trim();
  if (firstLine && firstLine.length <= 60 && !firstLine.endsWith(':')) {
    return firstLine;
  }
  
  // Fallback
  return 'Financial Analysis Report';
}

/**
 * Reset the agent (useful for testing or reconfiguration)
 */
export function resetAgent() {
  agentInstance = null;
  log.info('Agent instance reset.');
}

export default { processAgenticMessage, resetAgent, extractTitle, normalizeContentToString };
