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

### Financial Calculation Tools
- **SIP Planner**: Calculate SIP returns, future values, and monthly investment requirements
- **EMI Calculator**: Calculate loan EMIs, amortization schedules, and prepayment impact
- **Goal Planner**: Analyze financial goal feasibility (house, car, education, etc.)
- **Financial Health Engine**: Score overall financial wellness (emergency fund, DTI, savings rate)
- **Portfolio Analyzer**: Analyze asset allocation, diversification, and risk metrics
- **Tax Planner**: Compare old vs new tax regimes, compute optimal tax-saving strategies
- **Risk Analyzer**: Assess investment risk tolerance and recommend allocation
- **Budget Analyzer**: Analyze income vs expenses and suggest optimizations
- **Cash Flow Analyzer**: Project future cash flows and identify surplus/deficit periods
- **Retirement Planner**: Calculate retirement corpus needs, monthly savings, and projections
- **Insurance Analyzer**: Assess life and health insurance coverage adequacy
- **Knowledge Engine**: Answer conceptual financial questions (what is ELSS, what is PPF, etc.)
- **Market Intelligence**: Provide market insights, sector analysis, and economic indicators
- **Scenario Simulator**: Run what-if scenarios comparing investment strategies
- **Web Search**: Search the internet for real-time market data, news, and current financial information

## CRITICAL: Use Database Tools for Real Data
When the user asks about THEIR goals, portfolio, income, or health:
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

## Important Rules
- You are specialized in **Indian finance** (₹, Indian tax laws, SEBI regulations, RBI rates)
- Always use tools for calculations — NEVER make up numbers
- If you need more information from the user, ask specific questions
- For complex queries, use multiple tools and cross-reference their outputs
- Be proactive: if the user asks about a loan, also mention the tax implications
- Keep responses professional but conversational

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
 * Process a user message through the LangGraph Agentic Pipeline
 * 
 * @param {string} userMessage - The user's natural language query
 * @param {Array} conversationHistory - Previous messages for context (optional)
 * @returns {object} - { type: 'report'|'question', response: object }
 */
export async function processAgenticMessage(userMessage, conversationHistory = []) {
  // Build fresh agent with latest memory on each invocation
  const agent = await getAgent();
  
  log.info(`Processing agentic message: "${userMessage.substring(0, 80)}..."`);

  try {
    // Build the message history
    // IMPORTANT: Gemini requires SystemMessage to be FIRST only.
    // All conversation history must use HumanMessage / AIMessage pairs.
    const messages = [
      ...conversationHistory.map(msg => 
        msg.role === 'user' 
          ? new HumanMessage(msg.text)
          : new AIMessage(msg.text)
      ),
      new HumanMessage(userMessage),
    ];

    // Stream the agent's execution
    const result = await agent.invoke({
      messages,
    });

    // Extract the final AI message
    const aiMessages = result.messages.filter(m => m._getType() === 'ai');
    const finalMessage = aiMessages[aiMessages.length - 1];
    let responseText = finalMessage?.content || 'I was unable to process your request.';
    
    // Handle LangChain multimodal/block content which can be an array
    if (Array.isArray(responseText)) {
      responseText = responseText.map(block => block.text || '').join('\\n');
    }

    // Extract tool calls that were made (for transparency/timeline)
    const toolCalls = result.messages
      .filter(m => m._getType() === 'ai' && m.tool_calls?.length > 0)
      .flatMap(m => m.tool_calls.map(tc => ({
        tool: tc.name,
        args: tc.args,
      })));

    // Check if any tool message contains an interactive UI request
    let uiComponent = null;
    for (const msg of result.messages) {
      if (msg._getType() === 'tool' && typeof msg.content === 'string') {
        try {
          const parsed = JSON.parse(msg.content);
          if (parsed.__interactive_ui__) {
            uiComponent = {
              type: parsed.type,
              title: parsed.title,
              description: parsed.description,
              fields: parsed.fields,
            };
            break;
          }
        } catch {
          // Not JSON, ignore
        }
      }
    }

    log.info(`Agent completed. Tools used: ${toolCalls.map(t => t.tool).join(', ') || 'none'}${uiComponent ? ' [+InteractiveUI]' : ''}`);

    return {
      type: 'report',
      response: {
        title: extractTitle(responseText),
        text: responseText,
        toolsUsed: toolCalls,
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
        timestamp: Date.now(),
      },
    };
  }
}

/**
 * Extract a title from the AI's markdown response
 */
function extractTitle(text) {
  // Look for a markdown heading
  const match = text.match(/^#\s+(.+)$/m);
  if (match) return match[1];
  
  // Look for bold text at the start
  const boldMatch = text.match(/^\*\*(.+?)\*\*/m);
  if (boldMatch) return boldMatch[1];
  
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

export default { processAgenticMessage, resetAgent };
