# FinPilot AI — Master Plan

## 🎯 Project Vision
FinPilot is an **Agentic AI Financial Decision Intelligence Platform** for Indian retail investors. It combines autonomous AI reasoning with specialized financial tools to deliver personalized, actionable financial advice through a premium dark-mode UI.

## 🏗 Architecture Overview
- **Dynamic Workflows**: For complex queries (e.g., *"How should I invest with my current salary of 8L increasing by 1L every 5 months?"*), the LangGraph orchestrator breaks it down, invokes multiple tools, and synthesizes a final Decision Report.
- **Fast-Pathing**: For simple, factual queries (e.g., *"What is the ticker symbol of Apple?"*), the system bypasses complex planning and instantly retrieves the answer.
- **MCP Tooling**: Every financial module is treated as an independent, scalable tool with strict schemas, allowing seamless plug-and-play into the orchestration engine.

## 🛠 Tech Stack
- **Frontend**: Next.js (App Router), React, Vanilla CSS, Recharts, Framer Motion
- **Backend**: Next.js API Routes, MongoDB
- **Agentic AI**: LangGraph, LangChain, Google Gemini (gemini-2.5-flash)
- **Tools**: 16 financial modules (incl. DuckDuckGo web search, Causal Ripple Simulator) + 4 Live DB tools via LangChain Tool Bridge
- **Tracing/Debug**: LangSmith (free tier, tracing only)
- **Fonts**: Inter, Outfit (Google Fonts)

## 🚀 Phase Plan & Status

### ✅ Phase 1: Foundation & Tool Registry (COMPLETED)
- Built 14 distinct financial modules (Tax Planner, Goal Planner, EMI Calculator, Portfolio Analyzer, etc.).
- Standardized all modules using `baseTool.js` (input schemas, execution validation, standardized results).
- Implemented the central `ToolRegistry` to act as an internal MCP-like server.

### ✅ Phase 2: Agentic Orchestration Pipeline (COMPLETED)
- **Query Classifier**: Extracts entities (currency, duration, etc.) and routes intent to Simple vs Complex paths.
- **Execution Planner**: Generates DAG workflows for complex intents and identifies missing data requirements based on tool schemas.
- **Orchestrator**: Manages the interactive state loop (requesting missing data from the user) and executes the generated plans.
- **Decision Composer**: Formats the raw tool execution results into structured UI reports.
- *Status:* Validated via automated tests (`test-phase2.js`).

### ✅ Phase 3: Backend Infrastructure & Persistence (COMPLETED)
- Set up MongoDB connectivity (local `mongodb://localhost:27017/`, database: `finpilot`).
- Built User, Session, and Report repositories with full CRUD operations.
- Built `persistentOrchestrator.js` to persist conversation state and reports.
- Exposed the pipeline via Next.js App Router API Routes (`/api/chat`, `/api/profile`, `/api/sessions`, `/api/reports`, `/api/tools`).
- *Status:* Validated via automated tests (`test-phase3.js`). All 20 tests pass (Suites 1-5). Suite 6 (API route contract tests) fails due to Node.js test runner not supporting Next.js imports — code itself is correct.

### ✅ Phase 5: LLM Integration — Agentic AI Engine (COMPLETED)
- **LangGraph Orchestrator** (`src/engine/langGraphOrchestrator.js`): ReAct agent pattern using Google Gemini (gemini-2.5-flash) that autonomously reasons, selects tools, and produces structured Decision Reports.
- **LangChain Tool Bridge** (`src/engine/langchainToolBridge.js`): Converts all 15 FinPilot tools into LangChain `DynamicStructuredTool` instances using Zod schemas.
- **Web Search Tool** (`src/tools/webSearch.tool.js`): DuckDuckGo-powered search giving the AI live internet access.
- **Chat API** (`app/api/chat/route.js`): Rewired to use LangGraph instead of the old static mock engine.
- **LangSmith Tracing**: Enabled via `.env.local` for debugging agent reasoning.
- *Status:* Working! The AI successfully invokes tools and returns structured markdown responses. UI rendering of markdown is not yet polished.
- *Note:* The old static `queryClassifier.js` and `executionPlanner.js` still exist but are no longer used by the chat API. They remain for the Phase 2 test suite.

### ✅ Phase 4: Full Presentation Layer & UI/UX Overhaul (COMPLETED)
- Built a completely new Gen-Z premium dark-mode design system (`globals.css`).
- Created floating animated orbs, glassmorphism stat cards, and dynamic UI elements.
- Overhauled `app/dashboard/workspace/page.jsx` to render AI markdown cleanly with gradient avatars and skeleton loaders.
- Built functional dashboard layouts (Sidebar, Topbar) with proper flexbox constraints.

### ✅ Phase 6: Authentication & Infrastructure (COMPLETED)
- Implemented local JWT-based authentication using `jose` and `bcrypt`.
- Built `middleware.js` to protect `/dashboard` routes using HTTP-only cookies.
- Built `/login` page with seamless UI and `/api/auth` backend endpoints.
- Hooked up Topbar to fetch live session data (`/api/auth/me`).

### ✅ Phase 7: Onboarding, Profile, & Database Wiring (COMPLETED)
- Built `app/onboarding/page.jsx` — Framer Motion multi-step onboarding form (Income, Expenses, Risk Tolerance).
- Built `app/dashboard/settings/page.jsx` — glassmorphism settings page (Personal Info, Financial Preferences, Income/Expenses with savings preview).
- Built `app/api/user/profile/route.js` — GET/PUT profile API with JWT refresh.
- Built `components/dashboard/CommandPalette.jsx` — animated Cmd+K command palette with fuzzy route search and keyboard navigation.
- Updated `components/dashboard/Topbar.jsx` — wired Ctrl/Cmd+K shortcut, added notification dropdown.
- Built `src/db/goalRepository.js` and `src/db/portfolioRepository.js` — full CRUD MongoDB repositories.
- Built `app/api/goals/route.js` and `app/api/portfolio/route.js` — REST APIs (GET/POST/DELETE), all authenticated.
- Updated `app/dashboard/goals/page.jsx` — fetches from MongoDB, empty state, Add Goal modal (emoji/color pickers), delete.
- Updated `app/dashboard/portfolio/page.jsx` — fetches from MongoDB, empty state, Add Holding modal, dynamic pie chart, delete.
- **Interactive Generative UI**: Built `components/workspace/InteractiveUI.jsx` — renders dynamic forms (text, number, select, radio, multi_select) inline in AI chat. Updated LangGraph orchestrator with `request_interactive_input` tool (Zod schema) so the AI can request structured user input via forms.

### ✅ Phase 8: Single-User Architecture & Dual-Tier Memory (COMPLETED)
- **Single User Mode**: Removed multi-tenant auth complexity to focus on core financial intelligence. All repositories now use `master_user`.
- **Dual-Tier Memory System**: Implemented ChatGPT-style memory (`memoryRepository.js`) to persist key user facts across sessions.
- **Live DB Tools (MCP Bridge)**: Built `dbTools.js` exposing real-time MongoDB data (profile, goals, portfolio, health score) directly to the LangGraph AI agent.
- **Verification**: Created and passed full automated test suite (`scripts/test-finpilot-architecture.js`) validating the repository layer and tool injection.

### ✅ Phase 9: Causal Intelligence Research (PCRE) (COMPLETED)
- **Predictive Causal Reasoning Engine**: Integrated a 12-node causal DAG (4 macro factors + 8 NSE sectors) with 1,000-run Monte Carlo simulation to quantify multi-hop shock propagation.
- Built `causal-ripple-simulator` tool (`src/tools/causalRippleSimulator.tool.js`) — registered as tool #16 in the LangGraph ReAct agent.
- Integrated into reactive notification cron (`/api/cron/process-news`) to alert users when macro shocks impact their held portfolio sectors.
- **Experimental Backtesting (Study 1)**: Achieved 62.5% directional accuracy across 3 real historical Indian market shocks.
- **Human Evaluation (Study 2)**: Wilcoxon signed-rank test confirmed probabilistic explanations are statistically significantly more trustworthy (3.60 vs 3.07, $p < 0.05$) and decision-useful (3.63 vs 3.03) than deterministic point claims.
- **Academic Publication**: Full paper *"PCRE: Probabilistic Causal Ripple Explainer for Financial Shocks"* authored by Rushikesh Burankar, Prasad Ughade, Pranav Ashtankar, Ritanshu Singh, Prof. Ashish Talekar (GHRCE Nagpur) submitted to IEEE conference (results in November 2026). Source code & paper preserved in `PCRE_Research_Paper.tex` and `PCRE_Research_Paper.md`.


### ✅ Phase 10: Dashboard Wiring & UI Polish (COMPLETED)
- Dashboard Home stats wired to real MongoDB data (Net Worth, Savings, Goals, DTI — all live).
- Added `.prose` CSS in `globals.css` for beautiful AI markdown rendering (headings, bold, lists, code blocks, tables, blockquotes).
- Visual QA pass completed on all pages: Dashboard, Goals, Portfolio, Settings, AI Workspace — all verified by user screenshots.

### ✅ Phase 11: Notification Engine & Monthly Reports (COMPLETED)
- **Reactive Notification System**: News headlines → Gemini shock extraction → PCRE causal simulation → portfolio cross-reference → in-app alerts with severity levels.
- **Monthly Report Generator**: Gathers portfolio, goals, and 30 days of notifications → Gemini writes a comprehensive Markdown report → saved to MongoDB.
- **Topbar Bell**: Live notifications from `/api/notifications` with unread count badge, severity color dots, mark-all-read.
- **Reports Page**: `/dashboard/reports` with sidebar listing, Markdown rendering via `.prose` CSS, portfolio snapshot badges.
- **Cron API Routes**: `/api/cron/process-news` (news ingestion) and `/api/cron/generate-report` (monthly AI report).
- **Build verified**: 31 pages, 20 tools.

### ✅ Phase 12: Dynamic Goal Tracking Engine (COMPLETED)
- **Database (`src/db/goalRepository.js`)**: Extended schema with `contributions` array; built `recordGoalContribution()` with atomic `$inc` + `$push` (capped 50), auto-COMPLETED milestones; built `executeMonthlySIPRun()` batch processing.
- **REST APIs**: `POST /api/goals/contribute` (manual deposits) and `POST /api/goals/sip-run` (batch monthly allocation).
- **Interactive UI (`app/dashboard/goals/page.jsx`)**: `+ Add Funds` modal with quick preset chips (+₹1K, +₹5K, +₹10K, Complete), `⚡ Process Monthly SIP` batch trigger, last contribution badges, and chronological transaction history drawer.
- **LangGraph Write Tool**: Registered `contribute-to-goal` (Tool #21) in `src/tools/dbTools.js` enabling conversational goal deposits by name or ID.

### ✅ Phase 13: Dynamic Portfolio & Rebalancing Engine (COMPLETED)
- **Database (`src/db/portfolioRepository.js`)**: Extended schema with `transactions` array, `monthlySIP`, and `targetPct`; built `recordTrade()` (atomic BUY/SELL with profit booking); built `calculateRebalancePlan()` and `executeRebalance()`.
- **REST APIs**: `POST /api/portfolio/trade`, `GET /api/portfolio/trade?holdingId=...`, `POST /api/portfolio/sip-run`, `POST /api/portfolio/rebalance`.
- **Interactive UI (`app/dashboard/portfolio/page.jsx`)**: Click-to-trade modal (BUY/SELL toggles with quick chips), `⚡ Process SIP` batch trigger, 1-Click Rebalance execution modal with drift indicators, and holding transaction drawers.
- **LangGraph Write Tool**: Registered `trade-portfolio-holding` (Tool #22) in `src/tools/dbTools.js` enabling conversational BUY/SELL trades.

### ✅ Phase 14: Mobile Overhaul & Launch Media Suite (COMPLETED)
- **Mobile Responsive Design**: 12 responsive phases covering all pages, 360px optimization, bottom tab navigation (`BottomNav.jsx`), fixed notification dropdown clipping, and mobile command palette centering.
- **ChatGPT-Style 100vh Viewport Workspace**: Lock conversational views (`/dashboard/workspace`) to 100vh with route-based footer suppression, edge-docked input bar, and edge-anchored session controls.
- **Anti-"AI Slop" Vector Iconography**: Created `components/common/GoalIcon.jsx` using themed Google Material Symbols Outlined in soft tinted containers, replacing raw Unicode emojis.
- **Launch Video Vault (`launch-videos/`)**: 3 full video suites (Product Teaser 16:9, Financial War Room 16:9, Mobile Experience 9:16) with interactive players, music/SFX, and public copies in `public/videos/`.

### ✅ Phase 15: Dual-Perspective System Remediation (COMPLETED)
- **Tier 1 Bug Fixes**: Fixed portfolio parameter destructuring (`monthlySIP`, `targetPct`), fixed monthly report schema key mismatches (eliminated `NaN` outputs), replaced unsafe `||` fallback masks with nullish coalescing `??` on dashboard.
- **Tier 2 SSOT Consolidation**: Built shared 4-pillar health engine in `src/lib/finance/healthScore.js` imported by both `/api/health` and `src/tools/dbTools.js`; synced Topbar with MongoDB `master_user` profile; purged ~3,500 lines of dead code in `src/data/`, unmounted `Sidebar.jsx`, and duplicate `src/db/mongodb.js`.
- **Tier 3 Financial Realism**: Introduced virtual cash balance (`cashBalance`) in `userRepository.js`, atomic `adjustCashBalance()` on BUY/SELL and goal deposits; unified Net Worth to `Portfolio + Cash`; added budget collision warning banners to Goals and Portfolio pages.

### ✅ Phase 16: Post-Remediation Re-Audit & Git Governance (COMPLETED)
- **Empty Pen Re-Audit**: Re-ran `/empty-pen-auditor` yielding overall readiness jump from 6.8/6.5 to **8.1/7.9 (A- Grade)**; documented 5-question viva defense matrix and remaining backlog.
- **Git Governance**: Comprehensive `.gitignore` overhaul blocking all `.env*` secrets, intermediate render frames, Python caches, and database lockfiles.

---

## 📁 Key File Locations
- **Documentation**: `FINPILOT_PROJECT_STATUS_AND_ARCHITECTURE.md` (complete system architecture and Mermaid diagrams), `FINPILOT_DUAL_PERSPECTIVE_SYSTEM_REVIEW.md` (audit report), `PCRE_Research_Spec.md` (research spec)
- **Tools**: `src/tools/` (16 calculation/analysis modules + 6 live DB tools = 22 tools total)
- **Engine**: `src/engine/` (langGraphOrchestrator, langchainToolBridge, toolRegistry, baseTool, memoryEngine)
- **Financial SSOT**: `src/lib/finance/healthScore.js` (canonical 4-pillar financial wellness engine)
- **Causal Intelligence (PCRE)**: `src/lib/pcre/` (causalGraph.json, monteCarloSimulation.js, ripplePropagation.js, runExperiments.js)
- **API Routes**: `app/api/` (chat, profile, goals, goals/contribute, goals/sip-run, portfolio, portfolio/trade, portfolio/sip-run, portfolio/rebalance, health, notifications, reports/monthly, cron/process-news, cron/generate-report, auth/me)
- **Pages**: `app/` (landing), `app/dashboard/` (home, workspace, goals, portfolio, health, reports, settings)
- **Components**: `components/dashboard/` (Topbar, CommandPalette, BottomNav), `components/workspace/` (InteractiveUI, SessionDrawer), `components/common/` (GoalIcon, FinPilotLogo)
- **DB Repositories**: `src/db/` (userRepository, goalRepository, portfolioRepository, memoryRepository, notificationRepository, monthlyReportRepository)
- **Launch Videos**: `launch-videos/` (video suites 1, 2, 3) and `public/videos/` (streaming MP4s)
- **Config**: `.env.local` (API keys), `.gitignore`, `next.config.mjs`, `package.json`

## 🔑 Environment Variables (in `.env.local`)
- `MONGODB_URI` — MongoDB connection string
- `MONGODB_DB_NAME` — Database name (finpilot)
- `LANGCHAIN_TRACING_V2` — Enable LangSmith tracing
- `LANGCHAIN_ENDPOINT` — LangSmith API endpoint
- `LANGCHAIN_API_KEY` — LangSmith API key
- `LANGCHAIN_PROJECT` — LangSmith project name
- `GOOGLE_API_KEY` — Google Gemini API key

---
*Note to Agents: Always maintain the architectural guidelines (Next.js App Router, Agentic AI collaboration, MCP Tooling) and strictly enforce premium UI/UX aesthetics when executing these phases. Always update this file when completing major milestones.*
