# FinPilot AI — Full Application Codebase Documentation

---

## 1. Project Overview & Scope

### 1.1 Why FinPilot AI Was Created
In India's rapidly developing financial landscape, retail investor participation has exploded. Over 100 million unique demat accounts exist, and mutual fund systematic investment plans (SIPs) see inflows exceeding ₹25,000 crore monthly. However, this demographic surge is crippled by a catastrophic advisory deficit:
1. **The SEBI RIA Vacuum**: There are fewer than 1,300 SEBI-Registered Investment Advisors (RIAs) to serve 1.4 billion people. High-net-worth individuals have private wealth management, but young salaried professionals and retail investors are left entirely unassisted.
2. **The "Finfluencer" & F&O Menace**: A landmark 2023 study by SEBI revealed that **over 93% of retail traders in the Futures & Options (F&O) segment incurred net financial losses**, losing over ₹1.8 lakh crore across three fiscal years. Retail investors are systematically preyed upon by unregulated social media "finfluencers" and promotional noise.
3. **The Failure of Conventional Generative AI**: While Large Language Models (LLMs) like vanilla ChatGPT, Claude, or Gemini are linguistically fluent, they are fundamentally unreliable for personal finance:
   - **Numerical Hallucinations**: Transformers struggle with multi-year compound interest ($A = P(1 + r/n)^{nt}$), loan amortization schedules, and tax slab calculations.
   - **Correlation vs. Causation**: When macroeconomic shocks occur (e.g., an unexpected RBI repo rate hike or crude oil price spike), standard LLMs cite observational correlations rather than structural cause-and-effect.
   - **Black-Box Opacity**: Traditional chatbots output text without verifiable source grounding, leaving users unable to audit calculations.
   - **Disconnected Silos**: Existing financial tools isolate calculators (SIP calculators, EMI calculators, tax calculators) from real user data, failing to recognize that money is fungible and decisions create budget collisions.

### 1.2 What FinPilot AI Is For
**FinPilot AI** is an autonomous, **Glass-Box, Neuro-Symbolic Financial Decision Intelligence Platform** built specifically for Indian retail investors. 
- It bridges conversational AI fluency with exact, deterministic financial mathematics.
- It anchors AI advice in real-time user balance sheets (income, expenses, cash balances, goals, and portfolio holdings) stored securely in MongoDB.
- It provides live market intelligence via keyless Yahoo Finance feeds and AMFI mutual fund daily NAVs.
- It integrates an academic breakthrough: the **Predictive Causal Reasoning Engine (PCRE)**, which models macroeconomic shock propagation using Pearl's causal DAGs and Monte Carlo uncertainty quantification.

### 1.3 What We Are Accomplishing
- **100% Deterministic Arithmetic**: The LLM never computes math directly. Instead, it acts as an agentic supervisor invoking audited mathematical engines (`tvmEngine`, `liquidityEngine`, `counterfactualEngine`, `taxPlanner`).
- **Glass-Box Explainability**: Every numerical claim is backed by inline provenance citations (`[1]`, `[2]`), a collapsible execution chronology trace, dual-metric calibrated confidence scores, and visual SVG DAG diagrams.
- **Unified Double-Entry Cash Realism**: Introduces a virtual bank account (`cashBalance`) and balance conservation laws where portfolio trades and goal deposits debit/credit real funds.
- **Counterfactual Arbitrage**: Enables users to compare mutually exclusive paths (e.g., "Aggressively prepay a ₹45L home loan at 8.75% vs. invest monthly surplus into a Nifty 50 index fund factoring 12.5% LTCG tax drag under Finance Act 2024").

---

## 2. Core Architectural Principles

```mermaid
flowchart TD
    User([User Natural Language / Dashboard Action]) --> API[Next.js App Router API Routes]
    API --> LangGraph[LangGraph Agentic ReAct Engine]
    
    subgraph "Agentic Brain (src/engine)"
        LangGraph --> Gemini[Google Gemini 2.5 Flash]
        Gemini --> Bridge[LangChain Dynamic Tool Bridge]
        Bridge --> ToolReg[Tool Registry - 22 Tools]
    end
    
    subgraph "Symbolic Domain Engines (src/lib/finance)"
        ToolReg --> TVM[TVM Engine: SIP, EMI, Goals]
        ToolReg --> Liquidity[Liquidity Engine: 50/30/20, Cash Flow]
        ToolReg --> Counterfactual[Counterfactual Engine: Debt vs Equity]
        ToolReg --> Health[Health Score SSOT: 4 Pillars]
        ToolReg --> Market[Live Market Client: Yahoo + AMFI]
    end
    
    subgraph "Causal Intelligence (src/lib/pcre)"
        ToolReg --> PCRE[12-Node Causal DAG + 1,000 Monte Carlo Runs]
    end
    
    subgraph "Persistence Layer (src/db)"
        ToolReg --> DB[(MongoDB: finpilot)]
        DB --> Users[userRepository: cashBalance, profile]
        DB --> Goals[goalRepository: SIP runs, history]
        DB --> Port[portfolioRepository: trades, rebalance]
        DB --> Memory[memoryRepository: dual-tier facts]
        DB --> Sess[sessionRepository: full trace history]
    end
    
    LangGraph --> Response[Structured Decision Report + Provenance Citations + Interactive UI Artifact]
```

1. **Neuro-Symbolic Agent Loop**: The LangGraph ReAct agent loops through *Thought $\rightarrow$ Action $\rightarrow$ Observation $\rightarrow$ Synthesis*.
2. **Single Source of Truth (SSOT)**: Pure calculation engines in `src/lib/finance/` are shared identically between REST endpoints and LLM tools.
3. **Single-User Master Architecture**: Eliminates multi-tenant friction for local institutional demoing, anchoring operations to `master_user`.
4. **Viewport-Locked Conversational Layouts**: `/dashboard/workspace` locks the window viewport to 100vh (`overflow: hidden`), dedicating scrolling to messages and pinning the input dock.

---

## 3. Comprehensive File-by-File Codebase Directory

### 3.1 Root Configuration & Infrastructure Files

#### `package.json`
- **Purpose**: Defines dependencies, build scripts, test suites, and project metadata.
- **Key Modules**: Next.js 15, React 19, `@langchain/langgraph`, `@langchain/google-genai`, `mongodb`, `zod`, `recharts`, `framer-motion`, `jose`, `bcrypt`.
- **Scripts**:
  - `npm run dev`: Starts the Next.js development server.
  - `npm run build`: Compiles all 38 Next.js production routes.
  - `npm test`: Runs the 143-assertion type-safety and tool resilience suite (`scripts/test-type-safety.js`).
  - `npm run test:arch`: Validates repository architecture and MongoDB live tool injection.
  - `npm run test:clean`: Tests milestone cleanliness and Glass-Box trace filtering.

#### `next.config.mjs`
- **Purpose**: Configuration file for the Next.js runtime.
- **Implementation**: Configures React Strict Mode, Next.js build options, and suppresses experimental dev indicators to ensure clean server startup.

#### `middleware.js`
- **Purpose**: Edge middleware protecting dashboard and API routes.
- **Implementation**: Inspects incoming HTTP requests for valid session authentication cookies; redirects unauthenticated visitors to `/login` while permitting public assets and API health checks.

#### `tsconfig.json` & `next-env.d.ts`
- **Purpose**: TypeScript configuration and type declarations providing autocompletion and IDE type resolution across JSX and JS files.

#### `.env.local` / `.env.local.example`
- **Purpose**: Environment secret variables required for runtime execution.
- **Variables**: `GOOGLE_API_KEY`, `MONGODB_URI` (`mongodb://localhost:27017/`), `MONGODB_DB_NAME` (`finpilot`), `LANGCHAIN_TRACING_V2`, `LANGCHAIN_API_KEY`, `LANGCHAIN_PROJECT`.

#### `GLOSSARY.md`
- **Purpose**: Domain dictionary standardizing project terminology across Indian financial regulations, algorithmic terms, and agent concepts (e.g., Section 115BAC, 87A rebate, TVM, PCRE, Do-Calculus, Rebalance Drift).

#### `README.md`
- **Purpose**: High-level repository introduction, feature list, installation commands, and system overview.

---

### 3.2 App Router Frontend Pages & Layouts (`app/`)

#### `app/layout.jsx`
- **Purpose**: Root application layout wrapping all pages.
- **Implementation**: Loads Google Fonts (`Outfit` for headings, `Inter` for body text), injects the global stylesheet `globals.css`, and establishes global metadata for SEO and browser tab titles.

#### `app/globals.css`
- **Purpose**: Central design system token sheet and global stylesheet.
- **Implementation**:
  - Contains CSS custom properties for HSL color tokens (`--bg-primary`, `--bg-card`, `--accent-primary`, `--text-main`, etc.).
  - Defines `.glass-panel` backdrop blur effects, neon borders, and glowing accents.
  - Encapsulates `.prose` markdown styling (tables, code blocks, blockquotes, lists) for AI response rendering.
  - Implements desktop 50/50 split-grid rules (`.ws-split-layout`), mobile bottom sheet animations, and `@media print` rules for clean PDF wealth report exporting.

#### `app/page.jsx`
- **Purpose**: Public landing page showcasing FinPilot AI to prospective users.
- **Implementation**: Features hero animation, dynamic telemetry stat counters, 3D feature cards, an interactive simulation preview, and one-click CTA buttons routing into `/dashboard` or `/onboarding`.

#### `app/login/page.jsx`
- **Purpose**: Authentication screen for user sign-in.
- **Implementation**: Responsive glassmorphic card with form validation, handling credentials and issuing session cookies via `/api/auth/login`.

#### `app/onboarding/page.jsx`
- **Purpose**: Multi-step interactive financial onboarding wizard.
- **Implementation**: Built with Framer Motion transitions. Steps collect demographic profile, income, monthly expenses, investment experience, and risk tolerance, saving data to MongoDB via `/api/user/onboarding`.

#### `app/dashboard/layout.jsx`
- **Purpose**: Master shell for authenticated dashboard views.
- **Implementation**:
  - Renders the global top navigation bar (`Topbar.jsx`) and mobile bottom navigation (`BottomNav.jsx`).
  - Implements route-aware layout adjustments: suppresses the desktop footer on conversational workspace routes (`/dashboard/workspace`) to lock the viewport to 100vh.

#### `app/dashboard/page.jsx`
- **Purpose**: Executive Cockpit (Dashboard Home).
- **Implementation**:
  - Queries MongoDB for real-time live telemetry: Net Worth (`cashBalance + totalHoldings`), Monthly Savings, Active Goals, and Debt-to-Income (DTI).
  - Renders recent activity, quick-access prompts for the AI Copilot, portfolio health breakdown, and dynamic goal progress bars.

#### `app/dashboard/workspace/page.jsx`
- **Purpose**: Core conversational financial war room and AI workspace.
- **Implementation**:
  - Viewport-locked (100vh) split-screen workspace interface.
  - Communicates with `/api/chat` via streaming/structured HTTP POST.
  - Features an Antigravity-style Slash Command Palette (`/`) with floating metadata hover cards and preset financial research prompts.
  - Renders Perplexity-style inline citations (`CitationPill.jsx`), Cursor-style live execution steppers (`LiveExecutionStepper.jsx`), and Claude-style collapsible reasoning logs (`TrustTrace.jsx`).
  - Dynamically activates a 50/50 desktop split layout to render interactive visual artifacts (`CausalRippleMap.jsx`, `CounterfactualArtifact.jsx`, `DebtPayoffArtifact.jsx`).

#### `app/dashboard/goals/page.jsx`
- **Purpose**: Dynamic financial goal management dashboard.
- **Implementation**:
  - Connects to `goalRepository.js` via `/api/goals`.
  - Integrates `tvmEngine.js` to compute real-time milestone feasibility: projected target completion date ($t^*$), months remaining, and required monthly shortfall SIP.
  - Features an interactive `+ Add Funds` deposit modal with preset quick chips (+₹1K, +₹5K, +₹10K), `⚡ Process Monthly SIP` batch trigger, budget collision warning banners, and goal transaction history drawers.

#### `app/dashboard/portfolio/page.jsx`
- **Purpose**: Portfolio tracking, live price sync, and asset allocation rebalancer.
- **Implementation**:
  - Connects to `portfolioRepository.js` via `/api/portfolio`.
  - Displays dynamic asset allocation charts (via Recharts), total invested capital, current valuation, and overall P&L.
  - Features `⚡ Sync Live Prices` querying Yahoo Finance and AMFI India in real time.
  - Provides a click-to-trade modal (BUY/SELL with atomic cash ledger debit/credit) and a 1-Click Rebalance modal calculating drift percentages and order deltas.
  - Includes a Macro Sector Exposure card linking user assets directly to PCRE sectors.

#### `app/dashboard/health/page.jsx`
- **Purpose**: Financial Wellness Score and diagnostic dashboard.
- **Implementation**:
  - Connects to `/api/health`, powered by the 4-pillar SSOT engine (`src/lib/finance/healthScore.js`).
  - Displays an animated score ring (0–100), tier grade, and individual pillar scores: Emergency Runway, Savings Ratio, Debt Service Ratio, and Diversification.
  - Features an **Interactive "What-If" Health Sandbox** with real-time sliders for Monthly Expenses and Liquid Cash Buffer to simulate live score improvements (+pts) before updating profile records.

#### `app/dashboard/reports/page.jsx`
- **Purpose**: Monthly wealth statements and automated AI intelligence dossiers.
- **Implementation**:
  - Connects to `/api/reports/monthly`. Auto-synthesizes an instant Baseline Monthly Dossier from active MongoDB balances if no report exists.
  - Renders an Executive KPI Grid (Portfolio Value, Invested Capital, Total Return %, Goals Monitored) and full markdown report text formatted with `.prose` CSS.
  - Supports institutional PDF export via `@media print` print styling.

#### `app/dashboard/settings/page.jsx`
- **Purpose**: User configuration, statutory tax regime selection, and AI memory management.
- **Implementation**:
  - Connects to `/api/profile` and `/api/memory`.
  - Features real-time offline MongoDB diagnostics (amber retry banner if MongoDB is stopped).
  - Manages personal profile fields, statutory Tax Regime (Finance Act 2024 Section 115BAC New vs. Old Regime), and age/career stage.
  - Provides an **Interactive AI Long-Term Memory Dashboard**: view, add, edit, or delete facts remembered by the AI, with a 1-click `⚡ Seed Realistic Sample Profile` button for testing.

---

### 3.3 App Router Backend API Routes (`app/api/`)

#### Authentication Endpoints (`app/api/auth/`)
- `app/api/auth/login/route.js`: Validates user credentials, creates a signed JWT using `jose`, and sets an HTTP-only cookie.
- `app/api/auth/logout/route.js`: Clears the session cookie to log the user out.
- `app/api/auth/me/route.js`: Returns the currently authenticated user's profile and session validity.
- `app/api/auth/register/route.js`: Handles new user registration and initial profile seeding.

#### Conversational AI Endpoint (`app/api/chat/route.js`)
- **Purpose**: Primary backend entry point for FinPilot's Agentic AI pipeline.
- **Implementation**:
  - Ensures master user and memory documents are initialized in MongoDB.
  - Creates or retrieves historical chat sessions via `sessionRepository.js`.
  - Appends user messages, invokes `processAgenticMessage` from `langGraphOrchestrator.js`, and records AI responses.
  - Asynchronously kicks off background memory extraction via `extractAndSaveMemory()`.
  - Returns structured response envelope: title, markdown text, tools used, citations, execution milestones, confidence evaluation, and optional interactive UI components.

#### Financial Goals Endpoints (`app/api/goals/`)
- `app/api/goals/route.js`: `GET` (retrieves active goals), `POST` (creates new goal), `DELETE` (removes goal).
- `app/api/goals/contribute/route.js`: Handles manual deposits into a goal (`recordGoalContribution`), performing atomic `$inc` updates, logging transaction history, and debiting the user's virtual `cashBalance`.
- `app/api/goals/sip-run/route.js`: Batch monthly SIP runner allocating monthly savings into all active goals in a single atomic transaction.

#### Portfolio Endpoints (`app/api/portfolio/`)
- `app/api/portfolio/route.js`: `GET` (returns holdings and net worth), `POST` (adds holding), `DELETE` (removes holding).
- `app/api/portfolio/trade/route.js`: Executes BUY and SELL transactions (`recordTrade`), calculating weighted average buy price on BUYs, calculating realized profit on SELLs, and adjusting user `cashBalance`.
- `app/api/portfolio/sip-run/route.js`: Executes recurring monthly SIP buys across configured portfolio assets.
- `app/api/portfolio/rebalance/route.js`: `POST` endpoint supporting `{ preview: true }` to calculate rebalance orders or `{ preview: false, orders }` to execute portfolio rebalancing.
- `app/api/portfolio/sync-prices/route.js`: Fetches live market quotes from Yahoo Finance and AMFI mutual fund daily NAVs to update current holding valuations in MongoDB.

#### Financial Health & Diagnostics (`app/api/health/route.js`)
- **Purpose**: Computes and returns the 4-pillar financial health score by calling the SSOT domain service `computeFinancialHealth()`.

#### User Profile & Memory Endpoints
- `app/api/profile/route.js`: `GET` (retrieves profile with offline fallback) and `PUT` (updates profile income, expenses, risk tolerance, and tax regime).
- `app/api/memory/route.js`: `GET` (retrieves long-term facts stored in MongoDB) and `PUT`/`DELETE` (adds, modifies, or clears AI memory facts).
- `app/api/user/onboarding/route.js`: Special onboarding handler updating initial profile parameters.

#### Reports & Notifications Endpoints
- `app/api/notifications/route.js`: `GET` (lists in-app notifications with unread counts) and `PUT` (marks notifications as read).
- `app/api/reports/route.js` & `app/api/reports/[id]/route.js`: Legacy report retrieval endpoints forwarding to `monthlyReportRepository.js`.
- `app/api/reports/monthly/route.js`: Fetches historical monthly dossiers, auto-generating a current-month dossier on first access.
- `app/api/sessions/route.js`: `GET` (lists historical chat sessions or fetches full message history for a given `sessionId`) and `DELETE` (deletes a chat session).
- `app/api/tools/route.js`: Returns a JSON catalog of all registered tools and schemas for developer inspection.
- `app/api/market/route.js`: Public endpoint providing live index benchmarks (Nifty 50, Sensex, Gold, Crude).

#### Automated Cron Jobs (`app/api/cron/`)
- `app/api/cron/process-news/route.js`: Automated news ingestion pipeline. Reads financial headlines, uses Gemini to extract macro shock nodes, runs the PCRE Monte Carlo simulation, and creates targeted portfolio alerts.
- `app/api/cron/generate-report/route.js`: Monthly AI dossier generator aggregating portfolio returns, goal progress, and 30-day notifications into a comprehensive markdown report.

---

### 3.4 Reusable UI Components (`components/`)

#### Common Components (`components/common/`)
- `FinPilotLogo.jsx`: Unified SVG vector logo rendering FinPilot's brand mark with gradient glow.
- `GoalIcon.jsx`: Anti-"AI Slop" vector glyph component. Replaces amateur Unicode emojis with theme-consistent Google Material Symbols Outlined rendered inside tinted background containers. Includes backward-compatible string mapping for legacy emoji data.

#### Dashboard Shell Components (`components/dashboard/`)
- `Topbar.jsx`: Fixed top navigation bar. Displays current page title, live user avatar, interactive notification bell with unread badge and dropdown, and trigger button for the Command Palette.
- `BottomNav.jsx`: Mobile-first bottom tab bar rendering 5 primary navigation tabs (Dashboard, AI Chat, Goals, Portfolio, Health) on viewports $\le 768\text{px}$.
- `CommandPalette.jsx`: Spotlight-style modal search bar triggered via `Ctrl+K` or `Cmd+K`. Enables fast fuzzy keyboard navigation across all dashboard pages and actions.
- `Footer.jsx`: Clean bottom footer displaying regulatory disclaimers and system build version. Dynamically suppressed on `/dashboard/workspace`.

#### Conversational Workspace Components (`components/workspace/`)
- `TrustTrace.jsx`: Claude-style collapsible reasoning trace. Renders elapsed deliberation time, data sufficiency factors (+pts), deduction chips (-pts), and chronological execution milestones.
- `CitationPill.jsx`: Perplexity-style interactive inline citation badge (`[1]`, `[2]`). Renders hoverable popovers displaying source name, category, operational summary, and direct external links for web sources.
- `LiveExecutionStepper.jsx`: Windsurf/Cursor-style animated progress stepper displayed while the AI agent is thinking, indicating active lifecycle phases (`analyzing_intent`, `invoking_tools`, `synthesizing_report`).
- `CausalRippleMap.jsx`: Interactive SVG Directed Acyclic Graph (DAG) visualizing the 12-node causal network (4 macro factors + 8 sectors) plus user portfolio holdings. Features animated cubic bezier pulse edges, shock halos, and node inspection drawers.
- `ArtifactPanel.jsx`: Hybrid split-screen container. Opens as a persistent 50/50 split canvas on desktop ($\ge 1024\text{px}$) or a fluid bottom sheet modal on mobile to render complex visual artifacts.
- `CounterfactualArtifact.jsx`: Interactive split-panel simulation comparing Path A (Loan Prepayment) vs. Path B (Equity SIP Compounding) with Recharts trajectory curves and exact crossover year ($t^*$).
- `DebtPayoffArtifact.jsx`: Visual debt elimination comparison chart contrasting Debt Avalanche (highest APR first) vs. Debt Snowball (smallest balance first).
- `InteractiveUI.jsx`: Dynamic Generative UI component rendering forms (text, number, select, radio, multi-select) directly inside AI chat messages when structured user input is requested.
- `SessionDrawer.jsx`: Slide-out ChatGPT-style sidebar managing historical chat sessions grouped by date (Today, Yesterday, Previous 7 Days, Older) with 1-click resumption and deletion.

---

### 3.5 Database Layer & Repositories (`src/db/` & `src/lib/mongodb.js`)

#### `src/lib/mongodb.js`
- **Purpose**: Singleton MongoDB client and connection pool manager.
- **Implementation**: Connects to `mongodb://localhost:27017/` using the official `mongodb` driver. Reuses client instances across hot-reloads to prevent connection exhaustion; sets a 5,000ms server selection timeout for rapid offline detection.

#### `src/db/userRepository.js`
- **Purpose**: Master user profile management and virtual cash ledger.
- **Implementation**:
  - Automatically seeds default profile on initial run (`MASTER_USER_ID = 'master_user'`).
  - Manages `cashBalance` (default ₹1,50,000).
  - Provides atomic `adjustCashBalance(amount, action)` helper enforcing balance conservation on BUY/SELL and goal deposits.
  - Updates profile settings (income, expenses, risk tolerance, tax regime).

#### `src/db/goalRepository.js`
- **Purpose**: Financial goals ledger and milestone tracking.
- **Implementation**:
  - Stores goal target amounts, target dates, current saved amounts, and monthly SIP allocations.
  - `recordGoalContribution()`: Atomically increments goal saved amount, appends to `contributions` array (capped at 50 records), and updates completion status.
  - `executeMonthlySIPRun()`: Processes scheduled monthly contributions across all active goals.

#### `src/db/portfolioRepository.js`
- **Purpose**: Investment portfolio holdings, trading transactions, and rebalancing engine.
- **Implementation**:
  - Tracks holdings (ticker, asset class, sector, quantity, buy price, current price).
  - `recordTrade()`: Executes atomic BUY/SELL trades, updating quantity and weighted average buy price while logging transaction receipts.
  - `calculateRebalancePlan()`: Computes asset drift relative to target allocations and outputs specific buy/sell orders.
  - `executeRebalance()`: Executes batch rebalance orders in sequence.

#### `src/db/memoryRepository.js`
- **Purpose**: Long-term conversational memory repository.
- **Implementation**:
  - Stores extracted factual user statements across structured categories: Profile, Goals, Portfolio, Preferences, and General.
  - Supports incremental upserting, individual fact deletion, and memory clearing.

#### `src/db/sessionRepository.js`
- **Purpose**: Historical conversational session persistence.
- **Implementation**:
  - Stores complete conversation transcripts, including user prompts, AI text, execution traces, tool sources, citations, and confidence scores.
  - Generates human-readable session titles and groups sessions chronologically.

#### `src/db/monthlyReportRepository.js`
- **Purpose**: Persistence layer for monthly wealth dossiers and PDF report data.
- **Implementation**: Saves generated AI monthly summaries, executive KPI metrics, and portfolio snapshots.

#### `src/db/notificationRepository.js`
- **Purpose**: In-app notifications and macroeconomic alert center.
- **Implementation**: Creates, lists, and marks notifications as read, storing alert severity levels (`info`, `warning`, `critical`).

---

### 3.6 Agentic Engine & AI Orchestration Layer (`src/engine/`)

#### `src/engine/langGraphOrchestrator.js`
- **Purpose**: The core reasoning brain of FinPilot AI.
- **Implementation**:
  - Constructs a LangGraph `StateGraph` ReAct agent powered by `ChatGoogleGenerativeAI` (`gemini-2.5-flash`).
  - Injects dynamic long-term memory into `FINPILOT_BASE_PROMPT`.
  - Normalizes multimodal Gemini responses and intercepts intermediate `ToolMessage` outputs.
  - Extracts clean execution milestones, formats Perplexity-style source citations, computes dual-metric confidence scores, and constructs the response envelope.

#### `src/engine/langchainToolBridge.js`
- **Purpose**: Bridge converting FinPilot tools into LangChain `DynamicStructuredTool` instances.
- **Implementation**: Converts `baseTool.js` definitions and Zod schemas into LangChain-compatible tools executable within LangGraph agent nodes.

#### `src/engine/baseTool.js`
- **Purpose**: Abstract base class establishing standardized contracts for all financial calculation tools.
- **Implementation**: Enforces `name`, `description`, `schema`, input validation, execution wrappers, and standardized output formats.

#### `src/engine/toolRegistry.js`
- **Purpose**: Central tool registry and alias forwarding engine.
- **Implementation**: Registers all primary tools and transparently forwards legacy tool names (e.g., `sip-planner` $\rightarrow$ `tvm-engine`) without bloating the prompt seen by Gemini.

#### `src/engine/toolMetadata.js`
- **Purpose**: Single Source of Truth (SSOT) for tool titles, icons, categories, summary formatters, and confidence weights.
- **Implementation**: Exports `TOOL_NAMES`, `TOOL_METADATA_REGISTRY`, `extractToolActionSummary()`, and `computeConfidenceScore()`.

#### `src/engine/researchSkillsRegistry.js`
- **Purpose**: Catalog of pre-configured financial research skills and prompt templates.
- **Implementation**: Powers the Antigravity-style slash command palette (`/`), mapping commands (`/counterfactual`, `/causal-shock`, `/tax-audit`, etc.) to templates and hover card metadata.

#### `src/engine/memoryEngine.js`
- **Purpose**: Dual-Tier memory extraction and prompt formatting engine.
- **Implementation**: Formats active memory facts into a clean markdown block for system prompt injection; uses a separate Gemini call to extract new facts asynchronously from conversations.

#### `src/engine/queryClassifier.js`
- **Purpose**: Lightweight heuristic classifier for fast-path routing and natural-language intent detection.
- **Implementation**: Identifies whether a query requires fast-path factual lookup or multi-step agentic planning.

#### `src/engine/logger.js`
- **Purpose**: Scoped development logger with formatted terminal timestamps and level filtering.

---

### 3.7 Pure Domain Financial Mathematics Engines (`src/lib/finance/`)

#### `src/lib/finance/tvmEngine.js`
- **Purpose**: Universal Time-Value-of-Money (TVM) compounding and amortization engine.
- **Implementation**:
  - `calculateSIP()`: Monthly SIP compounding formula with optional annual step-up percentage ($A = \sum P_m (1 + r)^m$).
  - `calculateLoanEMI()`: Standard reducing-balance EMI formula ($E = P \cdot r \cdot \frac{(1+r)^n}{(1+r)^n - 1}$) with prepayment amortization schedules.
  - `calculateGoalTarget()`: Inflation-adjusted goal target solver ($FV = PV \cdot (1 + i)^n$) and required monthly SIP calculation.

#### `src/lib/finance/liquidityEngine.js`
- **Purpose**: 50/30/20 budgeting, cash flow projection, and emergency runway engine.
- **Implementation**:
  - `analyzeBudget()`: Evaluates income against Needs (50%), Wants (30%), and Savings (20%).
  - `projectCashFlow()`: Multi-month income, expense, and surplus projections.
  - `calculateEmergencyRunway()`: Computes exact survival months under total income loss ($Runway = \frac{Liquid Assets}{Monthly Expenses}$).

#### `src/lib/finance/counterfactualEngine.js`
- **Purpose**: Deterministic capital allocation simulation and debt payoff optimization.
- **Implementation**:
  - `simulateCounterfactualArbitrage()`: Simulates Path A (aggressive debt prepayment, then investing) vs. Path B (paying base EMI and investing surplus in equity). Incorporates Finance Act 2024 12.5% LTCG tax drag and Section 24(b) tax deduction loss to determine the exact crossover year ($t^*$).
  - `simulateDebtPayoff()`: Simulates Debt Avalanche (highest interest first) vs. Debt Snowball (smallest balance first) payoff schedules.

#### `src/lib/finance/healthScore.js`
- **Purpose**: Canonical 4-pillar financial wellness scoring engine (SSOT).
- **Implementation**:
  - Pillar 1: Emergency Buffer (0–25 pts, factoring liquid cash + liquid holdings).
  - Pillar 2: Savings Rate (0–25 pts, benchmarked to 20%+).
  - Pillar 3: Debt-to-Income / DTI (0–25 pts, healthy under 30%).
  - Pillar 4: Portfolio Diversification (0–25 pts across asset classes).
  - Outputs overall score (0–100), letter grade, and actionable diagnostic recommendations.

#### `src/lib/finance/liveMarketClient.js`
- **Purpose**: Keyless, zero-cost live market data adapter.
- **Implementation**:
  - Queries public Yahoo Finance endpoints for Indian indices (`^NSEI`, `^BSESN`), crude oil (`CL=F`), and gold (`GC=F`).
  - Queries open AMFI `MFAPI.in` REST endpoints for mutual fund daily NAVs and 1-year/3-year CAGRs.
  - Includes offline cache fallbacks to guarantee zero runtime crashes during network outages.

---

### 3.8 Predictive Causal Reasoning Engine (PCRE) (`src/lib/pcre/`)

#### `src/lib/pcre/causalGraph.json`
- **Purpose**: Structural Directed Acyclic Graph (DAG) specification.
- **Implementation**: Defines 12 nodes (4 macroeconomic factors: `repo_rate`, `crude_oil`, `usd_inr`, `fii_flows`; 8 NSE sectors: `banking`, `nbfc`, `auto`, `realty`, `it`, `fmcg`, `energy`, `metals`) with calibrated edge weights ($W_{ij}$) and transmission probabilities.

#### `src/lib/pcre/ripplePropagation.js`
- **Purpose**: Deterministic Breadth-First Search (BFS) shock propagation algorithm.
- **Implementation**: Propagates shock impulses across DAG edges, applying hop-based exponential distance decay ($\gamma^h$, where $\gamma \approx 0.7$).

#### `src/lib/pcre/monteCarloSimulation.js`
- **Purpose**: Probabilistic shockwave simulator using Monte Carlo sampling.
- **Implementation**: Executes 1,000 simulation iterations, sampling shock magnitudes from normal distributions and decay factors from uniform ranges. Computes mean sector impacts, 5th and 95th percentile confidence intervals, and activation probabilities.

#### `src/lib/pcre/runExperiments.js`
- **Purpose**: Historical backtesting script simulating real Indian economic shocks (e.g., 2022 RBI Rate Hike Cycle, 2022 Crude Oil Shock) to evaluate directional accuracy.

---

### 3.9 Financial Tools Suite (`src/tools/`)

#### `src/tools/index.js`
- **Purpose**: Master tool export and registration module.
- **Implementation**: Imports all primary tools and registers them with `toolRegistry.js`, establishing backward-compatible alias routes.

#### `src/tools/tvmEngine.tool.js`
- **Purpose**: Tool wrapper for Time-Value-of-Money operations.
- **Actions**: `sip` (SIP compounding), `emi` (loan amortization), `goal` (goal feasibility).

#### `src/tools/liquidityEngine.tool.js`
- **Purpose**: Tool wrapper for cash flow and liquidity.
- **Actions**: `budget` (50/30/20 scoring), `cash_flow` (surplus projections), `runway` (emergency buffer).

#### `src/tools/counterfactualEngine.tool.js`
- **Purpose**: Tool wrapper for counterfactual decisions.
- **Actions**: `arbitrage` (loan prepayment vs. equity compounding), `debt_payoff` (Avalanche vs. Snowball).

#### `src/tools/taxPlanner.tool.js`
- **Purpose**: Statutory Indian income tax calculator.
- **Implementation**: Implements Finance Act 2024 Section 115BAC Revised New Regime (₹3L–7L at 5%, ₹75,000 standard deduction, Section 87A rebate) vs. Old Regime (80C, 80D, 24(b) deductions), calculating exact break-even thresholds.

#### `src/tools/portfolioAnalyzer.tool.js`
- **Purpose**: Portfolio diversification and risk diagnostic tool.
- **Implementation**: Computes asset class allocation percentages, Herfindahl-Hirschman concentration scores, and risk flags.

#### `src/tools/dbTools.js`
- **Purpose**: Live Database Tools (MCP-style bridge).
- **Tools**:
  - `get-user-profile`: Fetches live income, expenses, and cash balance.
  - `get-user-goals`: Fetches live goals and progress.
  - `get-user-portfolio`: Fetches live investment holdings and valuation.
  - `get-financial-health`: Computes live 4-pillar wellness score.
  - `contribute-to-goal`: Conversational write-tool depositing funds into goals.
  - `trade-portfolio-holding`: Conversational write-tool executing BUY/SELL trades.

#### `src/tools/causalRippleSimulator.tool.js`
- **Purpose**: Conversational tool wrapper for the PCRE engine.
- **Implementation**: Invokes `runMonteCarloRipple()` to simulate macroeconomic shocks and reports affected sector distributions.

#### `src/tools/webSearch.tool.js`
- **Purpose**: Live internet intelligence tool.
- **Implementation**: Direct DuckDuckGo HTML parser extracting live news articles, circulars, and headlines with automatic redirect unwrapping and multi-tier fallbacks.

#### `src/tools/marketIntelligence.tool.js`
- **Purpose**: Live market quotes tool wrapping `liveMarketClient.js` for Nifty 50, Sensex, Gold, Crude, and Mutual Fund NAVs.

#### `src/tools/scenarioSimulator.tool.js`
- **Purpose**: Multi-variable financial stress-testing tool (e.g., job loss, salary increment, expense inflation).

#### `src/tools/retirementPlanner.tool.js`
- **Purpose**: Retirement corpus estimator factoring life expectancy, inflation, post-retirement returns, and Safe Withdrawal Rates (SWR).

#### `src/tools/insuranceAnalyzer.tool.js`
- **Purpose**: Insurance coverage adequacy evaluator based on human life value (HLV) and medical expense ratios.

#### `src/tools/riskAnalyzer.tool.js`
- **Purpose**: Risk profiling tool computing risk tolerance and risk capacity scores.

#### `src/tools/healthEngine.tool.js`
- **Purpose**: Diagnostic tool wrapper evaluating user financial health metrics.

#### `src/tools/knowledgeEngine.tool.js`
- **Purpose**: Static financial knowledge base providing definitions and regulatory rules for Indian financial instruments (PPF, EPF, NPS, ELSS, Sovereign Gold Bonds).

---

### 3.10 Authentication & Utility Libraries (`src/lib/`)

#### `src/lib/auth.js`
- **Purpose**: JWT creation, signing, and verification utilities using `jose` and `bcrypt` for password hashing.

---

### 3.11 Automated Verification & Utility Scripts (`scripts/`)

#### `scripts/seed.js`
- **Purpose**: Database seeding script. Populates MongoDB with realistic Indian investor profiles, active goals, diverse portfolio holdings, and historical chat sessions.

#### `scripts/test-type-safety.js`
- **Purpose**: Master automated test suite containing 143 assertions. Validates tool input normalization, NaN prevention, division-by-zero guards, TVM solvers, tax calculations, confidence score bounds, and alias routing.

#### `scripts/test-finpilot-architecture.js`
- **Purpose**: Architectural test validating MongoDB repository CRUD operations, cash balance adjustments, and live tool injection.

#### `scripts/test-agent-execution.js`
- **Purpose**: End-to-end integration test validating a live LangGraph ReAct agent execution with Google Gemini and live MongoDB tools.

#### `scripts/test-milestone-cleanliness.js`
- **Purpose**: Test suite containing 34 assertions verifying that internal agent deliberations, raw JSON signatures, and technical leaks are stripped from the Glass-Box user trace.

#### `scripts/fetch_market.py`
- **Purpose**: Python utility script to test live Yahoo Finance and AMFI quote retrieval.

#### `scripts/benchmark_frames.py`, `convert_to_mp4.py`, `render_full_video.py`
- **Purpose**: Media automation scripts used for video generation and frame rendering.

---

## 4. End-to-End Data & Execution Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Investor
    participant UI as Next.js React UI (/dashboard/workspace)
    participant API as API Route (/api/chat)
    participant DB as MongoDB (finpilot)
    participant LG as LangGraph ReAct Orchestrator
    participant Gemini as Google Gemini 2.5 Flash
    participant Tools as Specialized Financial Engines (src/tools)

    User->>UI: Types query: "Should I prepay my ₹45L loan or start a Nifty SIP?"
    UI->>API: POST /api/chat { input, sessionId }
    API->>DB: Fetch user profile & long-term memory
    API->>DB: Append user message to session
    API->>LG: processAgenticMessage(input, history, memory)
    
    rect rgb(20, 30, 45)
        note over LG,Gemini: ReAct Agent Reasoning Loop
        LG->>Gemini: Prompt + Memory + Tool Schemas
        Gemini-->>LG: Action: Call get-user-profile & get-user-portfolio
        LG->>Tools: Execute DB Tools
        Tools->>DB: Fetch user cash, debt, and holdings
        Tools-->>LG: User Data Received
        
        LG->>Gemini: Intermediate Observation
        Gemini-->>LG: Action: Call counterfactual-engine (arbitrage)
        LG->>Tools: simulateCounterfactualArbitrage(loanPrincipal, rate, surplus)
        Tools-->>LG: Arbitrage Result (Path A vs Path B, Crossover Year t*=9)
        
        LG->>Gemini: Synthesize Final Report
        Gemini-->>LG: Final Markdown Report + [1], [2] Citation Marks
    end

    LG-->>API: Response Envelope (Markdown + Milestones + Citations + Confidence 88%)
    API->>DB: Append AI response & update session
    API-->>UI: 200 OK JSON Envelope
    UI->>User: Renders Report, Citation Pills, Trust Trace & Split Artifact
```

---

## 5. Summary & Operational Readiness
FinPilot AI brings together cutting-edge AI orchestration and mathematically rigorous financial engineering:
- **Zero Hallucination Arithmetic**: All calculations are executed by deterministic JavaScript engines.
- **Transparent Glass-Box Trust**: Citations, execution milestones, and confidence scores provide total auditability.
- **Causal Macro Intelligence**: PCRE enables probabilistic shockwave modeling beyond simple correlation.
- **Production-Grade Resilience**: 143 passing unit/stress tests, verified build compilation across 38 Next.js routes, and graceful offline fallbacks.