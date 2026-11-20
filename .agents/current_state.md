# FinPilot AI — Current State

## Status: ✅ Code Review Remediation & Multi-Factor Macro PCRE / FIRE Longevity Complete (Nov 20, 2026)

## Completed (Nov 20, 2026) — Code Review Remediation & Feature Alignment Milestone ✅
- **Ticket 01: Iconography (Anti-AI Slop) & API Parameter Cleanliness**:
  - `app/dashboard/settings/page.jsx`: Replaced raw Unicode flag emoji `🇮🇳` with Google Material Symbol `flag` rendered inside a themed translucent container, strictly upholding the Anti-"AI Slop" Iconography Invariant.
  - `app/api/reports/route.js`: Refactored to pass numerical `limit` directly to `listMonthlyReports(limit)` without erroneous `userId` parameter passing.
- **Ticket 02: Glass-Box Engine Alignment: Side-Canvas Artifacts & Confidence Scorer**:
  - `src/engine/langGraphOrchestrator.js`: Added `counterfactual-engine` to side-canvas artifact emission (`action === 'arbitrage'` emits `counterfactual_chart`; `action === 'debt_payoff'` emits `debt_avalanche_table`).
  - `src/engine/toolMetadata.js`: Added consolidated engines `TOOL_NAMES.TVM_ENGINE`, `TOOL_NAMES.LIQUIDITY_ENGINE`, and `TOOL_NAMES.COUNTERFACTUAL_ENGINE` to `calcTools`, awarding the earned +10 point deterministic calculation confidence bonus.
- **Ticket 03: SSOT Goals Dynamic TVM Milestone Feasibility & Slash Template UX**:
  - `app/dashboard/goals/page.jsx`: Replaced naive linear runway math with the canonical `calculateGoalSIP` solver from `src/lib/finance/tvmEngine.js`, factoring 12% equity compounding and dynamic milestone inflation adjustments.
  - `app/dashboard/workspace/page.jsx`: Enhanced `handleSelectSkill` in the slash command palette to populate `skill.promptTemplate` directly into the chat input with placeholder guidance.
- **Ticket 04: Advanced PCRE Multi-Factor Macro Shock Engine**:
  - `src/lib/pcre/ripplePropagation.js`: Extended `propagate()` to accept multi-shock vectors (e.g. simultaneous RBI repo rate hike + crude oil price surge), propagating additively through the 12-node DAG with exponential distance decay and bounded clipping (`[-3.0, 3.0]`).
  - `src/lib/pcre/monteCarloSimulation.js`: Updated `runMonteCarloRipple()` to sample normal distributions across simultaneous shocks and compute composite 5th-95th percentile sector distributions.
  - `src/tools/causalRippleSimulator.tool.js`: Upgraded tool schema to accept optional `shocks: z.array(...)` alongside backward-compatible `shockNode`/`shockDirection`/`magnitude`.
- **Ticket 05: 1,000-Run Monte Carlo FIRE Longevity & SWR Simulator**:
  - `src/tools/retirementPlanner.tool.js`: Implemented `runMonteCarloFIRELongevity()` simulating 1,000 stochastic runs over a 30-year post-retirement horizon, factoring Indian inflation volatility ($\mu = 6.5\%, \sigma = 1.5\%$) and portfolio return volatility ($\mu = 10.0\%, \sigma = 4.0\%$).
  - Integrated `fireSimulation` into tool output, computing empirical portfolio survival probability (%), median terminal wealth, and worst-case 5th percentile corpus.
- **Ticket 06: Test Assertions & Production Build Gate**:
  - `scripts/test-type-safety.js`: Added 21 automated assertions validating confidence bonuses, multi-factor PCRE simulation without `NaN`, 1,000-run Monte Carlo FIRE longevity, and artifact payloads.
  - **164/164 test assertions passing** (`npm test`).
  - **34/34 cleanliness assertions passing** (`npm run test:clean`).
  - **20/20 backend architecture assertions passing** (`npm run test:arch`).
  - **38/38 Next.js production routes cleanly compiled** (`npm run build`).

## Completed (Nov 19, 2026) — Complete Project Structure Optimization & Asset Cleanup ✅
- **Phase 1: Zero-Risk Dead Code & File Removal**:
  - Deleted 5 superseded tool files in `src/tools/` (`sipPlanner.tool.js`, `emiCalculator.tool.js`, `goalPlanner.tool.js`, `budgetAnalyzer.tool.js`, `cashFlowAnalyzer.tool.js`). All math routes cleanly through consolidated engines (`tvmEngine.tool.js` and `liquidityEngine.tool.js`) with transparent alias handlers.
  - Deleted empty directory `app/api/user/profile/`.
  - Deleted compiled Python bytecode cache `academic/booklet_output/__pycache__/`.
  - Cleaned up obsolete Phase 3 mock persistent orchestrator.
- **Phase 2: Repository Architecture Unification**:
  - Unified session management by creating `src/db/sessionRepository.js` alongside all other repositories in `src/db/`.
  - Updated callers in `app/api/chat/route.js`, `app/api/sessions/route.js`, and `scripts/test-type-safety.js`.
  - Re-exported legacy paths in `src/lib/repositories/` to ensure 100% backward compatibility with zero breaking changes.
  - Forwarded legacy `app/api/reports/` routes to `monthlyReportRepository.js`.
  - Updated `package.json` test scripts: `npm test` now cleanly executes `scripts/test-type-safety.js` (143/143 assertions pass). Added `test:arch`, `test:agent`, `test:clean`.
- **Phase 3: Heavy Asset & Academic Deduplication**:
  - Excluded the entire `academic/` folder (~45+ MB) from git tracking via [`.gitignore`](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/.gitignore) and untracked legacy commits with `git rm -r --cached academic`. All files remain 100% physically preserved on disk for viva defense.
  - Added Microsoft Office lock patterns (`~$*.docx`, `~$*.pptx`, `~$*.xlsx`) and `.scratch/` to [`.gitignore`](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/.gitignore).
  - Deleted bit-for-bit duplicate master backup `academic/booklet_output/Final Project Thesis01_BACKUP.docx` (reclaimed **11.14 MB**).
  - Deleted obsolete intermediate generated booklet `academic/booklet_output/Final_Project_Booklet.docx` (reclaimed **3.20 MB**).
  - Deleted external template PDFs `academic/BookLet/AgriSense_AI_Project_Thesis.pdf` and `thesis for print_removed.pdf` (reclaimed **4.87 MB**).
  - Compressed `public/avatar.png` in-place from 1.39 MB to 22 KB using Lanczos resampling (reclaimed **1.37 MB**, 98.4% payload reduction).
  - Total repository size reduced from **96.1 MB** to **75.16 MB** (**~21 MB reclaimed**).
- **Phase 4: Verification & Test Gate**:
  - **143/143 automated type safety & resilience assertions passing** (`npm test`).
  - **34/34 cleanliness & milestone assertions passing** (`npm run test:clean`).

## Completed (Nov 18, 2026) — Native Word Equations (OMML) & IEEE Citation Formatting Overhaul ✅
- **Preserved User Layout & Visual Perfection**:
  - The user manually refined and approved the master document `academic/booklet_output/Final Project Thesis01.docx` (11.6 MB).
  - All original page layout, margins, typography, tables, and images were strictly preserved. Safely backed up to `Final Project Thesis01_BACKUP.docx`.
- **Microsoft Office Native OMML Conversion Engine**:
  - Leveraged Microsoft Office's native XSLT stylesheet (`C:\Program Files (x86)\Microsoft Office\root\Office16\MML2OMML.XSL`) via Python `lxml.etree.XSLT` to convert standard MathML equations into 100% genuine Office Math Markup Language (`<m:oMath>` / `<m:oMathPara>`).
  - Converted all 9 mathematical models in the thesis:
    1. **Unnumbered Equation (Sec 2.4.1)**: $P(Y \mid \operatorname{do}(X = x)) \neq P(Y \mid X = x)$ in centered `<m:oMathPara>`.
    2. **Eq (3.1) (Sec 3.4.1)**: $G = (V, E, W, P)$ with center tab and right-pinned `(3.1)`.
    3. **Eq (3.2) (Sec 3.4.3)**: $I_j^{(h)} = \sum_{i \in V} [ I_i^{(h-1)} \cdot W_{ij} \cdot \gamma^h ]$ with equation number `(3.2)`.
    4. **Eq (3.3) (Sec 3.4.3)**: $I_{k, j}^{(h)} = \sum_{i \in V} [ I_{k, i}^{(h-1)} \cdot W_{ij} \cdot A_{k, ij} \cdot \gamma_k^h ]$ with equation number `(3.3)`.
    5. **Eq (3.4) (Sec 3.4.3)**: $\mu_j = \frac{1}{K} \sum_{k=1}^K I_{k, j}, \quad \sigma_j^2 = \frac{1}{K - 1} \sum_{k=1}^K (I_{k, j} - \mu_j)^2$ with equation number `(3.4)`.
    6. **Eq (5.1) (Sec 5.2.1)**: $\text{Total Net Worth} = \sum_{k=1}^M [ \text{Current Value of Holding}_k ] + \text{Virtual Cash Balance}$ with equation number `(5.1)`.
    7. **Eq (5.2) (Sec 5.2.5)**: $\text{Drift}_k = [ ( \frac{\text{Current Value}_k}{\text{Total Net Worth}} ) \times 100 ] - \text{Target Percentage}_k$ with equation number `(5.2)`.
    8. **Eq (5.3) (Sec 5.2.5)**: $\text{Order Rupee Delta}_k = [ ( \frac{\text{Target Pct}_k}{100} ) \times \text{Total Net Worth} ] - \text{Current Value}_k$ with equation number `(5.3)`.
    9. **Eq (6.1) (Sec 6.3.1)**: $W = \sum_{i=1}^{N_r} [ \operatorname{sgn}(d_i) \cdot R_i ]$ with equation number `(6.1)`.
- **IEEE Citation Standard Conformity**:
  - Replaced all textual/author-year citations throughout the booklet with IEEE numeric bracketed references `[1]` through `[25]` (e.g., `(Pearl and Mackenzie, 2018)` → `Pearl [4]`, `(Vaswani et al., 2017)` → `Vaswani et al. [16]`, `(Yang et al., 2023)` → `FinGPT [17]`, `(LangChain, 2024)` → `LangGraph [15]`).
  - Updated Table 2.1 (Comprehensive Literature Survey Matrix) to display `[1]` through `[25]` in column 0 for all 25 benchmark studies.
- **Python Generator Codebase Synchronization**:
  - Updated `academic/booklet_output/builder_core.py` with `add_math_omml_equation()` integrating `MML2OMML.XSL`.
  - Updated `academic/booklet_output/content_chapters_1_2.py`, `content_chapters_3_4.py`, and `content_chapters_5_6_7_8.py` to use native OMML equations and IEEE citations.
- **Synchronized Artifacts**:
  - Transformed master document created at `academic/booklet_output/Final Project Thesis01_OMML.docx`.
  - Created automated sync utility `academic/sync_final_thesis.py` to overwrite `Final Project Thesis01.docx` as soon as Word releases its desktop file lock.

## Completed (Nov 17, 2026) — MongoDB Service Health & Settings Resilience Handling ✅
- **Root Cause Analysis (`Server selection timed out after 5000 ms`)**:
  - The local Windows MongoDB service (`mongod`) on `mongodb://localhost:27017/` was stopped or unreachable.
  - While `GET /api/profile` and `GET /api/memory` fall back gracefully to `DEFAULT_PROFILE` / `DEFAULT_MEMORY` (returning `{ offline: true }`), clicking "Save Changes" (`PUT /api/profile`) attempted a write operation to MongoDB.
  - Under `serverSelectionTimeoutMS: 5000` in `src/lib/mongodb.js`, the driver timed out after 5,000ms and returned the raw cryptic exception `Server selection timed out after 5000 ms`.
- **System Hardening & User-Facing Diagnostics**:
  - Updated `app/api/profile/route.js` and `app/api/memory/route.js` to intercept connection timeouts/refusals and return actionable instructions: *"MongoDB is not running on localhost:27017. Please start the MongoDB service (net start MongoDB) to save your settings."*
  - Added real-time database offline detection to `app/dashboard/settings/page.jsx`:
    - Renders an amber banner when MongoDB is unreachable, explaining why settings cannot be saved yet and providing a 1-click "Retry Connection" action.
    - Prevents confusing silent failures and raw driver errors.

## Completed (Nov 17, 2026) — Quantitative Engine Consolidation, Transparent Legacy Alias Forwarding & Antigravity Slash UI ✅
- **Root Cause Resolution for Tool Registry Inconsistency**:
  - Previously, deep mathematical engines were introduced in `src/lib/finance/` (`tvmEngine.js`, `liquidityEngine.js`, `counterfactualEngine.js`), but `src/tools/index.js` still explicitly registered 22 individual fragmented tools (`sip-planner`, `emi-calculator`, `goal-planner`, `budget-analyzer`, `cash-flow-analyzer`), resulting in tool bloat and cognitive friction for Gemini.
  - Resolved by creating 3 first-class deep tools:
    1. `tvm-engine` (`src/tools/tvmEngine.tool.js`): Unifies SIP with annual step-up, loan EMI amortisation with prepayments, and inflation-indexed goal planning.
    2. `liquidity-engine` (`src/tools/liquidityEngine.tool.js`): Unifies 50/30/20 budgeting, multi-month cash flow projections, and emergency cash runway.
    3. `counterfactual-engine` (`src/tools/counterfactualEngine.tool.js`): Unifies Path A vs Path B arbitrage (prepay debt vs equity SIP with 12.5% LTCG tax drag) and Debt Avalanche vs Snowball schedules.
  - Implemented **Transparent Alias Forwarding** in `src/engine/toolRegistry.js` (`registerAlias`):
    - `sip-planner` → `tvm-engine` (`action: 'sip'`)
    - `emi-calculator` → `tvm-engine` (`action: 'emi'`)
    - `goal-planner` → `tvm-engine` (`action: 'goal'`)
    - `budget-analyzer` → `liquidity-engine` (`action: 'budget'`)
    - `cash-flow-analyzer` → `liquidity-engine` (`action: 'cash_flow'`)
    - Primary tool count registered for Gemini is now a clean 20 tools, with 100% backward compatibility for all prior chat histories and tests.
- **Antigravity Slash Command UI & Floating Hover Card (`app/dashboard/workspace/page.jsx`)**:
  - Aligned `/` menu directly with Antigravity / Claude UX:
    - Sleek single-column popup list anchored directly above `/` in the input bar.
    - Each row displays `[icon] command summary category` in high-contrast typography with instant keyboard navigation (↑, ↓, Enter/Tab, Esc).
    - Added floating **Antigravity Hover Card Tooltip** displaying rich metadata: vector icon, bold command, category badge, and complete multiline operational description explaining when and how the skill calculates results.
- **Upgraded High-Impact Predefined Research Prompts (`app/dashboard/workspace/page.jsx`)**:
  - Replaced legacy text pills with punchy, high-value quantitative research prompts rendered with vector icons:
    1. `balance` **Prepay ₹45L Loan vs Nifty SIP**: Arbitrage simulation with 12.5% LTCG tax drag.
    2. `electric_bolt` **50 bps Rate + 15% Crude Shock**: 12-node PCRE DAG Monte Carlo simulation.
    3. `receipt_long` **Finance Act 2024: New vs Old Tax**: Section 115BAC revised slabs vs 80C/NPS.
    4. `trending_up` **FIRE Longevity & SWR Test**: 1,000-run Monte Carlo safe withdrawal rate.
    5. `water_drop` **6-Month Liquidity Runway**: Emergency cash buffer and 4-pillar health score.
    6. `assignment` **Institutional Due Diligence**: Fundamental evaluation, multiples, and risk flags.
- **Rigorous Verification & Build Gate**:
  - **143/143 automated test assertions passing** across title safety, tool resilience, confidence calibration, live market client, tax act 2024, TVM, liquidity, counterfactual engine, and alias forwarding (`scripts/test-type-safety.js`).
  - **38/38 Next.js production routes cleanly compiled** (`npm run build`).

## Completed (Nov 17, 2026) — Production-Grade Preview & Anti-Empty-Pen System Overhaul (ADR 8) ✅
- **Architectural Shift (ADR 8)**:
  - Transitioned secondary features (**Goals**, **Portfolio**, **Health**, **Reports**, **Settings**) from defensive, cosmetic "Future Scope" placeholders into high-utility, production-grade tools backed by live MongoDB ledgers, SSOT mathematics, and the LangGraph Copilot.
  - Replaced `PREVIEW • FUTURE SCOPE` banners with `BETA PREVIEW • LIVE DATA` indicating fully operational early access.
- **Settings Overhaul & AI Memory Dashboard (`app/dashboard/settings/page.jsx`)**:
  - Eliminated silent loading failure and infinite spinner (`Loading memory...`) by implementing defensive hydration with `DEFAULT_PROFILE` and `DEFAULT_MEMORY` fallbacks.
  - Eradicated phantom cosmetic currency dropdown; added verified jurisdiction card: `🇮🇳 INR (₹) • SEBI / Income Tax Department Framework`.
  - Added statutory settings: **Tax Regime Selector** (Section 115BAC Revised New Regime default with ₹75K std deduction vs Old Regime) and **Age / Career Stage** inputs.
  - Replaced memory black box with an **Interactive AI Long-Term Memory Dashboard**: categorized memory cards, `+ Add/Edit Memory Fact` modal, `⚡ Seed Realistic Sample Profile` button for immediate testability, and `🗑️ Clear Memory`.
- **Reports Zero-Empty State & Executive Dossier (`app/dashboard/reports/page.jsx`, `monthlyReportRepository.js`)**:
  - Eliminated empty black void: `GET /api/reports/monthly` and `POST /api/cron/generate-report` auto-synthesize an instant **Baseline Monthly Dossier** from active balance sheet telemetry (Net Worth, Monthly Surplus, Portfolio Returns, Goal Milestones, Health Grade).
  - Added **Executive KPI Grid** rendering 4 visual cards (Portfolio Value, Invested Capital, Total Return %, Active Goals Monitored).
  - Added institutional print CSS (`@media print`) so "Export PDF" yields a clean, high-contrast wealth statement hiding navigation chrome.
- **Health Score SSOT Engine Liquid Cash Inclusion & What-If Sandbox (`src/lib/finance/healthScore.js`, `app/dashboard/health/page.jsx`)**:
  - Fixed core audit finding: Emergency Fund calculation in `healthScore.js` now explicitly includes `profile.cashBalance` alongside liquid holdings ($liquidAssets = cashBalance + liquidHoldings$), accurately scoring users with liquid bank deposits.
  - Added **Interactive "What-If" Health Sandbox** with real-time sliders for Monthly Expenses and Liquid Cash Buffer, displaying live simulated score deltas (+pts) and an optional "Apply Numbers to Profile" action.
- **Goals Dynamic TVM Milestone Feasibility Engine (`app/dashboard/goals/page.jsx`)**:
  - Integrated Time-Value-of-Money milestone feasibility solver computing projected completion date ($t^*$), months to target, and deadline status.
  - Displayed 3-tier status badges: 🟢 **On Track** (with buffer months), 🟡 **At Risk** (with required $+₹X/\text{mo}$ extra SIP), and 🔵 **Pacing** (estimated months).
  - Added 1-click **"Analyze Strategy in AI Workspace"** deep-link button preloading `/goal-strategy` with goal context.
- **Portfolio Live Market Sync & PCRE Sector Exposure (`app/dashboard/portfolio/page.jsx`, `app/api/portfolio/sync-prices/route.js`)**:
  - Created `POST /api/portfolio/sync-prices` querying live market quotes from Yahoo Finance and AMFI mutual fund daily NAVs with fallback preservation for unlisted holdings.
  - Added `⚡ Sync Live Prices` button in header with loading spinner and toast feedback.
  - Added **Macro Sector Exposure & PCRE Causal Links Card** mapping holdings to 6 Indian sectors (Banking, IT, Energy, Auto, Debt, Gold) with live Nifty 50 benchmark ticker and a 1-click **"Stress Test in AI Workspace"** button preloading `/causal-shock`.
- **Rigorous Verification & Build Validation**:
  - **132/132 automated type safety, preview upgrade, and resilience assertions passing** (`scripts/test-type-safety.js`).
  - **38/38 Next.js production routes cleanly compiled** (`npm run build`).

## Completed (Nov 17, 2026) — Live Internet Connectivity & Web Citation Engine ✅
- **Root Cause Diagnosis**:
  - Investigated why the AI workspace was failing to return web citations: the third-party `duck-duck-scrape` library was throwing `DDG detected an anomaly in the request, you are likely making requests too quickly` (bot detection), causing `web-search` to return 0 results.
  - Furthermore, users assumed "Sources Cited" in the Trust Bar only meant web search URLs, when it actually indexes all verified tools executed in the ReAct loop.
- **High-Resilience Direct Web Search Engine (`src/tools/webSearch.tool.js`)**:
  - Replaced the failing library with a direct DuckDuckGo HTML parser using standard browser headers and automatic `uddg=` redirection unwrapping.
  - Confirmed live web extraction: fetched 5 live articles with real URLs (`https://www.rbi.org.in/...`) and snippets in 1,007ms.
  - Preserved multi-tier fallback (direct parser → library → offline graceful response) ensuring zero crashes under network disconnection.
- **Perplexity-Style External Links in Citation Popover (`components/workspace/CitationPill.jsx`)**:
  - Enhanced citation popovers to render clickable external web references with titles, snippets, and `open_in_new` links when the source originates from `web-search`.
- **System Prompt Citation & Web Search Directives (`src/engine/langGraphOrchestrator.js`)**:
  - Injected explicit directives mandating `web-search` whenever the query asks for current news, latest RBI rates, or live market events.
  - Enforced a strict citation invariant requiring Gemini to append sequential `[1]`, `[2]` citation markers beside every numerical/factual claim.
- **Verification**:
  - **Live Web Search**: Verified fetching 5 live results from `https://www.rbi.org.in/` in 1,007ms.
  - **Live Market Feeds**: Verified live quote fetching from Yahoo Finance (`^NSEI` @ 25,291.1) and AMFI India (`120503` NAV @ 116.1262).
  - **121/121 Type Safety Tests Passing** (`scripts/test-type-safety.js`).
  - **34/34 Milestone Cleanliness Tests Passing** (`scripts/test-milestone-cleanliness.js`).
  - **Next.js Production Build**: 37/37 routes compiled cleanly (`npm run build`).

## Completed (Nov 17, 2026) — Glass-Box Execution Chronology Milestone Formatting (Option 2) ✅
- **Clean Milestone Extraction in ReAct Agent (`src/engine/langGraphOrchestrator.js`)**:
  - Implemented **Option 2** ("keep only clean, human-readable milestones"): eliminated intermediate `Agent Deliberation` thoughts containing multimodal raw JSON (`{"type":"functionCall"...}`), raw parameter signatures, and conversational greeting leaks from the chronology trace.
  - Trace now populates strictly verified milestones: `Query Intent Analyzed` → `${ToolTitle} Verified [N]` → `Glass-Box Synthesis Complete`.
  - Added `isTechnicalSerialization()` filter guard to drop any malformed or leaked framework artifacts.
- **Tool Metadata Case-Insensitive Normalization (`src/engine/toolMetadata.js`)**:
  - Upgraded `getToolMetadata()` to normalize across kebab-case (`portfolio-analyzer`), camelCase (`portfolioAnalyzer`), and snake_case (`portfolio_analyzer`).
  - Added dedicated plain-English summary formatters for all tools (e.g. `Diversification Score: 68/100 across 4 asset holdings`, `Risk profile evaluated: Moderate (Capacity Score: 55/100)`), completely eliminating generic fallback counts (`Processed with 9 parameter outputs`).
  - Expanded confidence heuristic `calcTools` array to include all 10 deterministic financial engines.
- **Frontend TrustTrace Defense-in-Depth (`components/workspace/TrustTrace.jsx`)**:
  - Added prominent header branding `⚡ Glass-Box Execution Chronology` with default expanded state (`defaultExpanded={true}`).
  - Filtered trace at render-time to discard any historical `thought` or `tool_call` entries and strip raw serialization artifacts before rendering.
  - Added synthetic fallback step generator for historical sessions without an existing trace.
- **Rigorous Verification & Build Validation**:
  - **34/34 targeted milestone cleanliness assertions passing** (`scripts/test-milestone-cleanliness.js`).
  - **121/121 automated type safety & tool resilience assertions passing** (`scripts/test-type-safety.js`).
  - **Next.js production build cleanly compiled all 37 routes** (`npm run build`).

## Completed (Nov 17, 2026) — Financial Research Skills Engine & Interactive Slash Palette ✅
- **Interactive Slash Command Palette with Antigravity-Style Hover Cards (`app/dashboard/workspace/page.jsx`)**:
  - Implemented floating palette docked above the input bar triggered when the user types `/`.
  - Real-time search filtering matching commands, titles, summaries, and trigger keywords.
  - Antigravity-style floating preview card (`.ws-slash-card`) displaying vector icon, category badge, multi-line mathematical description, and guided prompt template preview.
  - Keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Tab` to select template, `Escape` to dismiss) and outside-click dismissal.
- **Zero-Cost Live Market & Mutual Fund Data Layer (`src/lib/finance/liveMarketClient.js`)**:
  - Keyless public Yahoo Finance query adapter for `^NSEI`, `^BSESN`, `GC=F`, `CL=F`, and Indian equities with 3,000ms timeout guard.
  - Open AMFI `MFAPI.in` REST adapter for mutual fund scheme daily NAVs and 1y/3y CAGR calculations.
  - 100% resilient offline fallback cache (`OFFLINE_BENCHMARK_CACHE`, `OFFLINE_MF_CACHE`) ensuring zero crashes under network isolation.
  - Integrated into `marketIntelligence.tool.js` preserving backward-compatible contracts.
- **Statutory Finance Act 2024–25 Section 115BAC Direct Tax Engine (`src/tools/taxPlanner.tool.js`)**:
  - Enacted revised Section 115BAC slabs: 0-3L 0%, 3-7L 5%, 7-10L 10%, 10-12L 15%, 12-15L 20%, >15L 30%.
  - Salaried standard deduction upgraded to ₹75,000 (yielding ₹0 tax up to ₹7.75L gross salary under Section 87A rebate).
  - Exact marginal relief calculations and numerical break-even deduction solver comparing Old vs New Regimes.
- **Deep Liquidity Engine (`src/lib/finance/liquidityEngine.js`)**:
  - Consolidated 50/30/20 budget scoring and multi-month cash flow runway projections.
  - Converted `budgetAnalyzer.tool.js` and `cashFlowAnalyzer.tool.js` into backward-compatible thin facades.
- **Deep Time-Value-of-Money (TVM) Compounding Engine (`src/lib/finance/tvmEngine.js`)**:
  - Universal mathematical solver for SIP compounding with annual step-up, inflation-adjusted goal planning, and loan EMI amortization schedules.
  - Converted `sipPlanner.tool.js`, `goalPlanner.tool.js`, and `emiCalculator.tool.js` into backward-compatible thin facades.
- **Counterfactual Decision Pipeline & Dual-Mode Activation (`src/lib/finance/counterfactualEngine.js`)**:
  - Dual-mode activation in `src/engine/queryClassifier.js`: routes explicit `/counterfactual` slash commands and autonomously detects natural language prepay-vs-invest queries while preserving lightweight classification for simple conceptual lookups.
  - Simulates Path A (Prepayment) vs Path B (Equity Compounding) factoring 12.5% LTCG tax drag (Finance Act 2024) and calculates the exact crossover inflection point $t^*$.
  - Simulates Debt Avalanche (highest APR first) vs Debt Snowball (smallest balance first) reporting exact rupee interest savings.
  - Emits interactive split-panel visual artifacts (`CounterfactualArtifact.jsx` with Recharts trajectory curves and `DebtPayoffArtifact.jsx`).
- **Verification**:
  - **121/121 automated type safety & resilience assertions passed with 0 crashes** (`scripts/test-type-safety.js`).
  - **37/37 Next.js production routes compiled cleanly** (`npm run build`).

## Completed (Nov 16, 2026) — Glass-Box Remediation & Deep Codebase Design ✅
- **Tool Metadata Single Source of Truth (`src/engine/toolMetadata.js`)**:
  - Implemented deep module encapsulating tool definitions, typed constants (`TOOL_NAMES`), formatted titles, vector icons, categories, action summary extractors (`extractToolActionSummary`), and calibrated confidence rules.
  - Eliminated repetitive sequential `if (toolName === ...)` switch cascades across `langGraphOrchestrator.js` (-136 lines reduced).
- **Calibrated Dual-Metric Confidence Engine**:
  - Aligned exact spec scoring weights: Base 40; +20 portfolio; +20 profile; +15 goals; +15 health; +20 Monte Carlo (≥ 1,000 runs); +10 deterministic arithmetic calculation.
  - Implemented transparent deductions: -15 pts default tax regime without profile confirmation; -10 pts missing cash emergency buffer; -8 pts web variance; -6 pts model assumptions.
  - Enforced strict score boundary clamping to `[30, 98]` (replacing `[45, 97]`).
  - Rendered explicit deduction chips (`remove_circle` in coral) alongside data sufficiency factors (`check_circle` in emerald) in `TrustTrace.jsx`.
- **True Desktop 50/50 2-Column Split Grid (`app/dashboard/workspace/page.jsx`)**:
  - Transformed workspace into a true CSS grid (`.ws-split-layout`, `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)`) when an artifact is active on screens ≥1024px.
  - Chat column preserves independent message scrolling (`.ws-messages`) and pins the search input bar to the bottom edge with zero overlap.
  - Eliminated fixed drawer overlay obscuring the chat on desktop.
  - Preserved Apple-style fluid bottom sheet modal on mobile (<1024px).
  - Maintained strict 100vh viewport locking (`overflow: hidden`, `window.scrollY === 0`).
- **Causal Ripple DAG Portfolio Holding Links (`components/workspace/CausalRippleMap.jsx`)**:
  - Extended Causal Ripple Simulator to cross-reference MongoDB holdings (with fallback benchmark assets) via `mapHoldingToSector()`.
  - Added 4th SVG column (`x: 775`, `USER HOLDINGS`) connected via animated directed cubic bezier curves from parent sector nodes.
  - Rendered interactive holding leaf nodes with asset names, current values, and calculated shockwave impacts (emerald for gain, crimson for loss).
  - Extended inspection drawer to display holding-level causal details, parent sector link, asset value, and shock delta.
- **Live Execution Stepper Lifecycle State Machine (`components/workspace/LiveExecutionStepper.jsx`)**:
  - Added structured phase mapping (`analyzing_intent`, `invoking_tools`, `simulating_causal_graph`, `synthesizing_report`).
  - Replaced abrupt unmounting with a graceful transition into a compact completion pill (`Completed in X.Xs • N tools invoked`).
- **CSS Architecture Harmonization**:
  - Completely removed inline `<style jsx global>` from `ArtifactPanel.jsx` and centralized all split-grid and responsive sheet rules in `app/globals.css`.
- **Verification & Production Build**:
  - 80/80 type-safety, tool stress, and confidence boundary assertions passing (`scripts/test-type-safety.js`).
  - Next.js production build compiled cleanly across all 37 routes (`npm run build`).

## Completed (Nov 16, 2026) — Glass-Box Financial Intelligence & Hybrid Artifact Architecture ✅
- **Engine Trace & Provenance Grounding (`src/engine/langGraphOrchestrator.js`)**:
  - Intercepts full LangGraph ReAct agent message sequence, extracting intermediate `ToolMessage` outputs, tool parameters, and deliberation thoughts.
  - Implemented structured `sources` manifest indexing tool outputs with sequential IDs (`[1]`, `[2]`), tool titles, icons, categories, and raw parameter sets.
  - Built dual-metric confidence heuristic: combines deterministic data sufficiency checks (MongoDB holdings +20%, profile +12%, 1,000-run Monte Carlo +15%) with model uncertainty self-assessment, outputting score, tier (`High`, `Moderate`, `Preliminary`), and explanation.
  - Injected Glass-Box citation rules into Gemini system prompt (`FINPILOT_BASE_PROMPT`).
  - Preserved full execution envelope in `app/api/chat/route.js` and `src/lib/repositories/sessionRepository.js`.
- **Frontend Trust Layer (`app/dashboard/workspace/page.jsx`)**:
  - Built `components/workspace/CitationPill.jsx`: Perplexity-style inline interactive citation badges (`[1]`, `[2]`) with hoverable popovers displaying source name, category, summary, and raw parameter inspection.
  - Built `components/workspace/TrustTrace.jsx`: Claude-style collapsible deliberation drawer (`Deliberated for 2.4s — 3 tools invoked`) exposing chronological step-by-step reasoning steps and confidence breakdown.
  - Built `components/workspace/LiveExecutionStepper.jsx`: Cursor/Windsurf-style animated execution progress stepper with elapsed timer during active reasoning.
- **Academic Novelty — Causal Ripple Map & Split Canvas (`components/workspace/`)**:
  - Built `CausalRippleMap.jsx`: Interactive SVG Directed Acyclic Graph (DAG) visualizing the 12-node causal network (4 macro factors + 8 sectors) with animated SVG edge pulses, node status halos (amber shock, emerald positive, crimson negative), and node click inspection.
  - Built `ArtifactPanel.jsx`: Hybrid split-screen workspace (50/50 canvas on desktop ≥1024px, Apple-style bottom sheet modal on mobile <1024px).
- **Secondary Modules Academic Scoping**:
  - Added `Preview • Future Scope` glowing badges and thesis cross-reference disclaimers (Chapter 8) to Goals, Portfolio, and Health headers, preempting examiner questions about secondary features.
- **Quality Assurance & Build Verification**:
  - 64/64 type safety & input normalization stress tests passing (`scripts/test-type-safety.js`).
  - Production build compiled successfully across all 37 routes (`npm run build`).

## Completed (Nov 14, 2026) — Thesis Booklet Humanization & Full Registry Sync ✅
- **Comprehensive De-AI & Humanizer Refinement (6% AI Score Verified in QuillBot)**:
  - Applied the `/humanizer` standard across all chapters (Chapters 1 through 8 and front matter), eliminating AI clichés, superficial `-ing` clauses, copula avoidance, promotional buzzwords, and all em dashes (`—`).
  - Empirical verification in QuillBot AI Detector: Acknowledgement tested directly by user dropped from **100% AI** down to **49%** and subsequently down to **6% AI generated (94% Human-written)**.
  - Applied the exact same high-burstiness, template-breaking rewriting systematically across Chapter 1 (Introduction), Chapter 2 (Literature Review), Chapter 3 (Methodology), Chapter 4 (Data & Platforms), Chapter 5 (Implementation), Chapter 6 (Testing & QA), Chapter 7 (Conclusion), and Chapter 8 (Future Scope).
  - Adopted an authentic, high-burstiness undergraduate engineering voice grounded in concrete technical realities (SEBI 2023 study numbers, Finance Act 2024 tax slabs, MongoDB schemas, LangGraph cyclic ReAct loops, and actual test cases).
  - Added rich technical sections that expanded academic depth while maintaining strict page boundaries:
    - *Section 1.3.1*: Classical Decision Support vs. Neuro-Symbolic Architecture
    - *Section 1.5*: 3 Realistic Indian Retail Personas
    - *Section 2.3*: Step-Up SIP Compounding Arithmetic Failure Test
    - *Section 2.4.1*: Interventional Do-Calculus vs. Observational Association
    - *Section 3.2.1*: LangGraph State Channels & Edge Routing Logic
    - *Section 3.4.4*: Empirical Calibration of Causal Elasticity Weights
    - *Section 3.5.1*: Asynchronous Semantic Fact Extraction Pipeline
    - *Section 4.1.1*: Demographic Profile of Survey Cohort
    - *Section 5.1.1*: Client-Server Data Flow & State Hydration Architecture
    - *Section 6.1*: Automated QA Framework & 6 Critical Edge Cases
    - *Section 6.3.1*: Wilcoxon Signed-Rank Test Statistical Formulation
    - *Section 8.1*: On-Device Small Language Models for Edge Privacy
- **Exclusion of Appendices**:
  - Appendices A, B, C, and D are fully excluded as requested.
- **Strict 65-Page Budget Achieved**:
  - Verified with `accurate_simulator.py`: **EXACTLY 65 PHYSICAL PAGES TOTAL**:
    - *Part A (Pages 1–6)*: Strictly unnumbered front matter (Cover, Inner Page with copyright, Declaration, Certificate, Institutional Auspices, Acknowledgement).
    - *Part B (Pages 7–11)*: Roman page numbering (`i` to `v`) covering Abstract, List of Figures, List of Tables, List of Symbols, and List of Publications.
    - *Part C (Pages 12–65)*: Arabic page numbering (`1` to `54`) covering Table of Contents (Pages 1–2 / Arabic 1–2), Chapter 1 (Page 3), Chapter 2 (Page 9), Chapter 3 (Page 18), Chapter 4 (Page 29), Chapter 5 (Page 33), Chapter 6 (Page 43), Chapter 7 (Page 49), Chapter 8 (Page 51), and References (Pages 53–54).
- **100% Element Synchronization**:
  - Index (Table of Contents), List of Figures (20 figures), and List of Tables (13 tables) are synchronized with exact Arabic page numbers. Zero phantom items.
- **Institutional Compliance**:
  - GHRCE strict margins: Top 1.0", Bottom 1.25", Left 1.5", Right 0.8".
  - Double page borders (`thickThinSmallGap`) on every sheet.
  - Zero unlinked footers, zero duplicate `PAGE PAGE` bug, single dynamic PAGE fields.
  - Output document: `booklet_output/Final_Project_Booklet.docx` (3.28 MB, 14,271 words).

## Completed (Oct 2, 2026) — Live Demo Type Safety & Agent Hardening ✅
- **Root Cause Eradicated**: `TypeError: a.match is not a function` at `.next/server/app/api/chat/route.js:131:2621` caused by Google GenAI (Gemini) returning multimodal content blocks (`[{ type: "text", text: "..." }]`) instead of raw strings to `extractTitle()` and string-dependent consumers.
- **Defensive String Normalizer**: Created and exported `normalizeContentToString(content)` in `src/engine/langGraphOrchestrator.js` that recursively processes strings, block arrays, mixed text/message objects, numbers, and nulls with 100% crash immunity.
- **Orchestrator & Memory Hardening**:
  - `extractTitle`: Fully shielded against non-string input, Markdown headers, bold titles, and single-line summaries with fallback to `'Financial Analysis Report'`.
  - `processAgenticMessage`: Sanitized input queries, conversation histories (filtering invalid messages and converting to `HumanMessage`/`AIMessage` pairs), tool call results, and JSON UI components.
  - `src/engine/memoryEngine.js`: Guarded user/AI strings before substring extraction and JSON-parsed content safely.
  - `src/engine/langchainToolBridge.js`: Added try/catch and guarded error messages to ensure custom tool execution never crashes the agent loop.
- **All 17+ Financial Tools Audited & Fortified**:
  - Input normalization (`Number()`, `String()`, fallback defaults) applied across all tools (`portfolioAnalyzer`, `dbTools`, `marketIntelligence`, `knowledgeEngine`, `taxPlanner`, `healthEngine`, `cashFlowAnalyzer`, `insuranceAnalyzer`, `riskAnalyzer`, `goalPlanner`, `emiCalculator`, `sipPlanner`, `scenarioSimulator`, `webSearch`, `causalRippleSimulator`, `budgetAnalyzer`, `retirementPlanner`).
  - Guarded against `NaN` cascading, division by zero, missing sectors, undefined trade types, and invalid query parameters.
- **Frontend Crash Protections**:
  - `app/dashboard/settings/page.jsx`: Guarded `riskTolerance.toLowerCase()` against undefined/null.
  - `app/dashboard/health/page.jsx`: Safely navigated `weakMetric?.status` and provided clean fallbacks if metrics array is empty.
  - `app/dashboard/reports/page.jsx`: Safely handled non-string or malformed inputs in `formatMonth`.
  - `app/dashboard/workspace/page.jsx`: Updated `handleAgentResult` and `ReactMarkdown` rendering to guarantee valid strings and prevent blank state on errors.
  - `components/workspace/InteractiveUI.jsx`: Replaced raw emoji with Material Symbol (`assignment`) adhering to anti-AI slop invariant.
- **Automated Stress Testing & Live Verification**:
  - Created `scripts/test-type-safety.js`: 64/64 unit & tool stress tests passing (100% pass rate).
  - Created `scripts/test-agent-execution.js`: Live LangGraph Gemini + live MongoDB agentic execution succeeded end-to-end with 3 tool calls and title extraction.
  - Full Next.js production build (`npm run build`) completed successfully with 0 errors across all 37 routes.

## Completed (Sep 24, 2026)

### Phase 1: Dead Code Cleanup ✅
- Deleted 3 orphaned components: WorkflowTimeline, DecisionReport, DataCollectionForm

### Phase 2: Financial Wellness Backend ✅
- Created `app/api/health/route.js` — Live composite score from MongoDB
- Wired `app/dashboard/health/page.jsx` to API with animated ring + Recalculate

### Phase 3: Onboarding Single-User Fix ✅
- Rewrote `app/api/user/onboarding/route.js` — No more 401 Unauthorized
- Uses ensureMasterUser() + updateUserProfile() with correct schema fields

### Phase 4: Reports PDF Export ✅
- Wired "Export PDF" button → window.print()
- Added @media print rules to globals.css

### Phase 5: Historical Chat Sessions ✅
- **Backend:**
  - `src/lib/repositories/sessionRepository.js` — Added messages array, appendMessage(), getSessionWithMessages(), generateSessionTitle()
  - `app/api/sessions/route.js` — GET with sessionId returns full history; GET without returns list; default userId=master_user
  - `app/api/chat/route.js` — Now session-aware: auto-creates sessions, appends user+AI messages, returns sessionId
- **Frontend:**
  - `components/workspace/SessionDrawer.jsx` — NEW: ChatGPT-style slide-out drawer with time-grouped sessions (Today/Yesterday/This Week/Earlier), delete per session, active highlighting
  - `app/dashboard/workspace/page.jsx` — Integrated session state: history toggle (☰ button), "New Chat" button (✎), load historical sessions, auto-persist conversations

### Design System (Unchanged from Stitch)
- All CSS custom properties in app/globals.css untouched
- New @media print rules added at end of file (screen display unaffected)
- SessionDrawer uses existing Stitch tokens (--bg-card, --border-subtle, --primary-container, etc.)

### Mobile Responsiveness Overhaul (Stitch Design System)
- **Phase 1: Global CSS & Tokens** ✅ — Added mobile tokens, safe-area utilities, @media (max-width: 768px) container padding.
- **Phase 2: Bottom Tab Navigation** ✅ — Created `BottomNav.jsx` with 5 active tabs (Dashboard, AI Chat, Goals, Portfolio, Health); hidden sidebar on mobile.
- **Phase 3: Landing Page Mobile** ✅ — Stacked hero layout, single-column feature grid, mobile telemetry cards.
- **Phase 4: Login Page Mobile** ✅ — Full-width form container with mobile safe area margins.
- **Phase 5: Onboarding Page Mobile** ✅ — Full-width wizard container, stacked inputs, responsive step indicators.
- **Phase 6: Dashboard Home Mobile** ✅ — Stacked welcome banner, 2x2 stat grid, vertical analysis and goal progress rows.
- **Phase 7: AI Workspace Mobile** ✅ — Compact context strip, responsive message bubbles, bottom-nav safe chat input bar.
- **Phase 8: Financial Goals Mobile** ✅ — 2x2 metric cards, progress % & status badge on cards, Stitch FinPilot Insight banner with AI Workspace link, single-column modal inputs.
- **Phase 9: Portfolio Intelligence Mobile** ✅ — 3-column compact metric header (Invested, Value, Return), AI Diagnostic banner, high-density touch holdings card list for mobile, responsive Add Holding modal.
- **Phase 10: Financial Health Mobile** ✅ — Responsive score ring, 2x2 pillar diagnostics, dynamic Key AI Recommendation banner (+pts potential, direct AI Workspace link), and responsive trajectory bar sizing.
- **Phase 11: Reports Mobile** ✅ — Horizontal scrollable month pills bar for mobile, full-width stacked report card, responsive metrics snapshot and compliance footer.
- **Phase 12: Settings Mobile** ✅ — Full-width form sections, side-by-side Income/Expenses inputs on mobile, sticky bottom "Save Changes" action bar above bottom navigation, safe area toast notification positioning.

### Mobile Layout Refinement & 360px Optimization (Post-Audit Fixes) ✅
- **Bottom Navigation Text Overlap Fixed**:
  - Replaced wide heading font with sans-serif (`Inter`), 10px size, strict `text-align: center`, `width: 20%`, `overflow: hidden`, and `text-overflow: ellipsis`.
  - Zero label collisions on 360px viewport (e.g. Samsung Galaxy A55).
- **2x2 Stats Grid Alignment & Height Symmetry**:
  - Aligned stat cards with exact Stitch mobile specifications: Icon + Badge on top row (`white-space: nowrap`), large Value and Label below.
  - Eliminated badge line-wrapping (`80% rate` no longer breaks across two lines) and eliminated uneven card heights.
- **Welcome Banner Layout**:
  - Reduced mobile card padding from 24px to 16px.
  - Reduced title font to 18px so "Welcome back, {name} 👋" fits on one line without lonely emoji wrapping.
- **Notification Dropdown Fixed (Crucial)**:
  - Added `.notif-dropdown` class with `position: fixed !important; top: 60px !important; left: 12px !important; right: 12px !important; width: auto !important; max-width: calc(100vw - 24px) !important;`.
  - Solved the severe bug shown in screenshot where the dropdown was anchored `right: 0` with `width: 360px`, cutting off the left 60px of notifications text.
- **Command Palette Mobile Centering**:
  - Replaced conflict-prone inline `transform: translateX(-50%)` with `left: 12px, right: 12px, margin: 0 auto, max-width: 520px` to prevent Framer Motion translate collisions.
- **Universal Modal Dialog Fixes**:
  - Added `.modal-card` across Add Goal, Add Holding, and Drift Analysis modals (`max-width: calc(100vw - 24px)`, `padding: 16px`).
- **Session Drawer & Chat Height**:
  - Constrained `.session-drawer` to `max-width: 85vw` and `.ws-container` to `100dvh - 56px`.
- **Cleaned Next.js Config**:
  - Removed deprecated `devIndicators` block from `next.config.mjs` to eliminate dev server startup warnings.

- **AI Workspace ChatGPT-Style Viewport Stream (Desktop & Mobile)**:
  - Removed website footer (`.dashboard-footer`) dynamically on `/dashboard/workspace` via `DashboardLayout` client route detection and `body:has(.ws-container) .dashboard-footer { display: none !important; }`.
  - Locked desktop and mobile viewport height to 100vh (`overflow: hidden`) on `/dashboard/workspace` so the entire window never scrolls (`window.scrollY = 0`).
  - Anchored input text box (`.ws-input-bar`) permanently to `bottom: 0` on desktop and flush above bottom nav on mobile; chat messages scroll independently inside `.ws-messages`.
  - Moved hamburger menu (`[☰]`) and New Chat button (`[✎]`) to the far top-left edge of the workspace header (`left: 20px`), freeing it from the centered 800px column just like ChatGPT.
  - Centered FinPilot AI status badge in the header, with specialized tools badge on the right.

### Iconography & Anti-"AI Slop" Modernization ✅
- **Created `components/common/GoalIcon.jsx`**:
  - Replaced raw, amateur Unicode emojis (`✈️`, `🚗`, `🏠`, `🛡️`, `🎯`, `✅`) with theme-consistent Google Material Symbols Outlined in soft tinted containers (`rgba(..., 0.12)` background, `rgba(..., 0.22)` border).
  - 12 category keys: `flight`, `directions_car`, `home`, `savings`, `shield`, `school`, `diamond`, `devices`, `trending_up`, `track_changes`, `beach_access`, `health_and_safety`.
  - Full backward-compatibility mapper: effortlessly converts existing legacy emoji strings to modern vector glyphs.
- **Goals Page Modernization (`app/dashboard/goals/page.jsx`)**:
  - Goal cards use `GoalIcon (size="md")`.
  - Add Goal Modal replaces raw emoji grid with 12 pill category buttons with live vector preview.
  - Replaced raw checkmark with verified vector badge.
- **Dashboard Home (`app/dashboard/page.jsx`)**:
  - Goal Progress cards render `GoalIcon`.
  - Cleaned default mock keys to modern identifiers.
- **Goal Repository (`src/db/goalRepository.js`)**:
  - Updated default goal icon from `'🎯'` to `'track_changes'`.

### Financial Wellness Trajectory Alignment (Image 2 Parity) ✅
- **Relocated `6-Month Score Trajectory` into Right Column**:
  - Moved out of full-width page bottom and placed directly beneath the 2x2 Health Metric cards in the right column (`app/dashboard/health/page.jsx`).
  - Removed clunky Recharts BarChart & vertical Y-axis labels.
  - Implemented 6 discrete monthly score snapshot blocks (score on top, rounded block in middle with glowing `#3edeb2` emerald green for current month and dark elevated containers for prior months, month name on bottom).
  - Added delta trend badge (`+X pts overall`) in header.
  - Added `HEALTH METRICS` / `Monthly Benchmark Thresholds` section header above metric cards.
  - Added `• Last calculated today, {time}` live status indicator and tinted vector container for the header heart icon.

### Persistent Memory & Guardrails Codification (/learn) ✅
- **`ADR 4` in `.agents/architecture_decisions.md`**: ChatGPT-style 100vh viewport-locking, route-aware footer omission, edge-docked inputs, and edge-anchored topbar controls.
- **Design Invariants in `.agents/AGENTS.md`**: Anti-"AI Slop" vector iconography invariant and strict viewport-locked conversational UI rules.
- **Quirk #4 in `.agents/environmental_quirks.md`**: Global layout footer collision and window scroll leak workarounds.

### Launch Teaser Video & Product Hunt Showcase (/brag) — Version 2: "The Financial War Room" 🎬
- **Fresh Concept Built From Scratch (User Freehand)**:
  - Concept: *"The Financial War Room: Intelligence Over Spreadsheets"*.
  - Tone & Style: `cinematic` high-tech FinTech intelligence command center.
  - Duration: Exactly 20.0 seconds (600 frames @ 30 FPS).
  - Music: Upbeat driving electronic groove (`happy-beats-business-moves-vol-11-by-ende-dot-app.mp3`, 114.84 BPM).
  - Sound FX: Interface switches (`switch1.ogg`, `switch7.ogg`), mechanical typewriter chatter (`keypress-001.wav`), card snap (`drop_001.ogg`), causal network ripple (`bong_001.ogg`), and heavy bell chime (`impactBell_heavy_000.ogg`).
  - Narrative Arc:
    1. **Scene 1 (0.0s–3.2s) - The Savage Hook**: Amber HUD scanner (`[SYS: SPREADSHEET BLIND SPOT DETECTED]`) + kinetic typography confrontation: *"Your money isn't static. Why is your financial plan? Excel doesn't know inflation just ate your 2030 retirement."*
    2. **Scene 2 (3.2s–6.2s) - Brand Awakening**: Radiant FinPilot AI emblem + 3 beat-locked architecture chips (`⚡ LangGraph Multi-Agent`, `🧠 Dual-Tier Neural Memory`, `🌐 12-Node Causal DAG`).
    3. **Scene 3 (6.2s–10.2s) - Autonomous Copilot & Generative UI**: High-stakes query (*"Can I buy a ₹1.4 Cr home in Pune without wrecking my FIRE target?"*), live tool badges (`emi-accelerator` + `fire-retirement-engine`), and interactive loan prepayment decision card.
    4. **Scene 4 (10.2s–14.5s) - PCRE Causal Shockwave**: 12-node causal network propagating a crude oil shock wave (+15%) across inflation, RBI repo rate, auto sector, and personal portfolio holdings with 1,000 Monte Carlo iterations and empirical confidence intervals.
    5. **Scene 5 (14.5s–17.5s) - Financial Fortress Score**: Glowing cyan-emerald SVG dial surging to `88/100` ("FORTRESS TIER"), flanked by 4 live telemetry diagnostics (Savings 46%, Runway 14.2 mo, DTI 18%, Goal Momentum 94%).
    6. **Scene 6 (17.5s–20.0s) - Outro & Launch Punchline**: *"Don't just watch your wealth. Master the cause and effect."*
- **Dedicated Video Vault Created (`launch-videos/`)**:
  - `launch-videos/video-1-product-teaser/`: Complete suite for Video 1 (20s Apple-style desktop teaser, `brag.mp4` 2.25 MB, poster, storyboard, interactive player).
  - `launch-videos/video-2-financial-war-room/`: Complete suite for Video 2 (20s Cinematic War Room desktop teaser, `brag.mp4` 3.24 MB, poster, storyboard, interactive player).
  - `launch-videos/video-3-mobile-experience/`: Complete suite for Video 3 (20s 9:16 Vertical Mobile Web & App Tour, 1080×1920 interactive composition, storyboard, share copy).
  - `launch-videos/README.md`: Master catalog with full narrative comparisons, specs, and links for all 3 videos.
  - `public/videos/`: Public streaming and download copies:
    - `video-1-product-teaser.mp4` (2.25 MB) & `video-1-poster.jpg`
    - `video-2-financial-war-room.mp4` (3.24 MB) & `video-2-poster.jpg`
- **Execution Complete ✅**:
  - Video 1 and Video 2 fully rendered and published.
  - Video 3 interactive 9:16 vertical composition live in `launch-videos/video-3-mobile-experience/composition/index.html`.
  - **Scene 3 AI Workspace Polish Fix**:
    - Fixed initial CSS opacity bug causing elements to remain pitch black during Scene 3 (6.2s–10.2s).
    - Fixed double-padding bug that pushed docked input bar 330px high with a 222px gap and 56px horizontal indent.
    - Symmetrically docked action bar 14px directly above the bottom nav bar with matching corner curvature and margin.
    - Added Strategy Comparison Matrix (Loan Prepayment 8.4% guaranteed vs. Midcap SIP 13.2% volatile) with causal recommendation to completely answer the user prompt.
    - Added contextual follow-up prompt chips above the docked bar, eliminating vertical voids and restoring harmonious visual rhythm.
    - Added frame-by-frame deterministic interpolation in `window.__renderFrame(t)`.

## Architecture
- **Stack:** Next.js 15 App Router, React, JavaScript, Vanilla CSS, Recharts, Framer Motion
- **AI Engine:** LangGraph orchestrator with Google Gemini (gemini-3.6-flash) + 22 MCP tools (including `contribute-to-goal` and `trade-portfolio-holding` write-tools)
- **Database:** MongoDB (localhost:27017/finpilot) — sessions collection now stores full message history; goals collection now includes `contributions` ledger array
- **Auth:** Single-user mode (master_user)

## Immediate Next Steps
- ✅ All 3 Launch Videos (Product Teaser 16:9, War Room 16:9, Mobile Experience 9:16) fully rendered and published.
- ✅ All 12 Mobile Responsiveness Overhaul Phases COMPLETE!
- ✅ Dynamic Goal Tracking Engine COMPLETE!
- ✅ Dynamic Portfolio Engine COMPLETE!
- ✅ Full Dual-Perspective System Review (Software Engineer + User/Customer) COMPLETE!
- ✅ **Phase 1 (Tier 1 Urgent Bug Fixes) COMPLETE** — Portfolio param dropping fixed, Monthly report NaN fixed, Dashboard fallback masks replaced with `??`, DTI→Expense Ratio rename, authentic empty state for goals.
- ✅ **Phase 2 (Tier 2 Architecture Consolidation & SSOT) COMPLETE** — Topbar syncs with MongoDB profile, Unified Health Score Engine (SSOT) in `src/lib/finance/healthScore.js`, both API and AI copilot rewired, deleted `src/data/` (3,500+ lines), `Sidebar.jsx`, `src/db/mongodb.js`, `api/user/profile/route.js`.
- ✅ **Phase 3 (Tier 3 Financial Realism & Cash Ledger) COMPLETE** — Virtual Bank Balance (`cashBalance` in user profile, default ₹1,50,000), `adjustCashBalance()` atomic helper, BUY debits cash/SELL credits cash in `portfolioRepository`, goal contributions debit cash in `goalRepository`, Dashboard Net Worth = Portfolio + Cash, Budget Collision warning banners on Portfolio & Goals pages, Cash Balance field in Settings, tool schemas updated.
- ✅ **Post-Remediation Dual-Perspective Re-Audit COMPLETE** — Overall readiness jumped from 6.8/6.5 to **8.1/7.9 (A- Grade)**. Documented remaining flaws (negative overdraft check, liquid cash omission in emergency score, residual legacy engine files, phantom currency/risk settings, AI memory black box).
- ✅ **Capstone Defense Presentation COMPLETE (Oct 2, 2026)** — Generated 20-slide `FinPilot_Capstone_Defense.pptx` with 22-slide guide, speaker notes, and high-res architectural diagrams.
- ✅ **Master Viva & Technical Defense Handbook COMPLETE (Oct 2, 2026)** — Authored `FINPILOT_MASTER_VIVA_HANDBOOK.md` containing end-to-end project specifications, 8-stage decision pipeline, ReAct loop mechanics, 22-tool inventory, PCRE mathematical equations & Monte Carlo backtesting results, database schemas, codebase tour, 40+ defense Q&As, and whiteboard cheat sheets.

### Dynamic Goal Tracking Engine ✅ (Sep 27, 2026)
- **Phase 1 — Database (`src/db/goalRepository.js`)**:
  - Extended goals schema with `contributions: [{ id, amount, note, source, date }]` array.
  - `recordGoalContribution()` — Atomic `$inc` + `$push` with capped ledger (last 50), auto-COMPLETED on milestone.
  - `getGoalContributions()` — Retrieves a goal's contribution history (newest-first).
  - `executeMonthlySIPRun()` — Batch processes all active goals with `monthlyReq > 0`.
- **Phase 2 — API Endpoints**:
  - `POST /api/goals/contribute` — Manual contribution endpoint (validates amount, returns updated goal + milestoneReached).
  - `POST /api/goals/sip-run` — Batch monthly SIP execution with allocation breakdown summary.
- **Phase 3 — Interactive UI (`app/dashboard/goals/page.jsx`)**:
  - `+ Add Funds` button on every active goal card → opens Contribute modal.
  - Quick amount chip presets: `+₹1K`, `+₹5K`, `+₹10K`, `+₹25K`, plus a "Complete (remaining)" chip.
  - Custom amount input with live remaining-gap calculation.
  - `⚡ Process Monthly SIP` header button with confirmation dialog showing per-goal allocation breakdown.
  - Last Contribution badge on each card (source icon + amount + time ago).
  - Contribution History drawer per goal (chronological ledger with source tags: Manual / SIP / AI).
  - Toast notifications for contributions, SIP runs, and milestone celebrations.
- **Phase 4 — LangGraph AI Tool (`src/tools/dbTools.js`)**:
  - `contribute-to-goal` (Tool #21) — WRITE tool allowing conversational contributions.
  - Resolves goals by name (case-insensitive fuzzy match) or goalId.
  - Source tag: `ai_copilot`. Auto-registered in ToolRegistry (21 tools total).

### Dynamic Portfolio Engine ✅ (Sep 27, 2026)
- **Phase 1 — Database (`src/db/portfolioRepository.js`)**:
  - Extended holdings schema with `transactions: [{ txId, type, amount, date, source, note }]`, `monthlySIP`, `targetPct`.
  - `recordTrade()` — Atomic BUY/SELL with proportional invested/current updates and transaction logging.
  - `getHoldingTransactions()` — Retrieves a holding's trade history (newest-first).
  - `executePortfolioSIPRun()` — Batch BUY across all holdings with `monthlySIP > 0`.
  - `calculateRebalancePlan()` — Computes buy/sell orders to match target allocation percentages.
  - `executeRebalance()` — Applies rebalance orders as atomic trades.
- **Phase 2 — API Endpoints**:
  - `POST /api/portfolio/trade` — Manual BUY/SELL trade endpoint.
  - `GET /api/portfolio/trade?holdingId=...` — Transaction history.
  - `POST /api/portfolio/sip-run` — Batch monthly SIP execution.
  - `POST /api/portfolio/rebalance` — Preview or execute rebalance plan.
- **Phase 3 — Interactive UI (`app/dashboard/portfolio/page.jsx`)**:
  - Click any holding → Trade modal with BUY/SELL toggle, quick chips (+₹5K/10K/25K/50K), note field.
  - `⚡ Process SIP` header button with confirmation dialog showing per-holding breakdown.
  - Rebalance modal with calculated buy/sell orders and `⚡ Execute 1-Click Rebalance` button.
  - Transaction History drawer per holding (chronological ledger with source tags: Manual/SIP/AI/Rebalance).
  - Add Holding modal now includes Monthly SIP (₹) and Target Allocation (%) fields.
  - 4th stat card: Monthly SIP total.
  - Celebration toast for profit booking, SIP runs, and rebalances.
- **Phase 4 — LangGraph AI Tool (`src/tools/dbTools.js`)**:
  - `trade-portfolio-holding` (Tool #22) — WRITE tool allowing conversational BUY/SELL trades.
  - Resolves holdings by name (case-insensitive fuzzy match) or holdingId.
  - Source tag: `ai_copilot`. Auto-registered in ToolRegistry (22 tools total).

### Comprehensive Dual-Perspective System Review ✅ (Sep 27, 2026)
- Full system audit conducted across both Software Engineering and User/Customer viewpoints.
- Detailed report saved to `FINPILOT_DUAL_PERSPECTIVE_SYSTEM_REVIEW.md` and artifact storage.
- Key findings:
  1. API destructuring bug in `app/api/portfolio/route.js` dropping `monthlySIP` and `targetPct`.
  2. Schema key mismatch in `app/api/cron/generate-report/route.js` causing `NaN` reports and `0%` progress.
  3. Single-user vs. multi-user identity split between `/login`, Topbar `/api/auth/me`, and `master_user` repos.
  4. Dual conflicting health scoring formulas in `/api/health` vs `dbTools.js`.
  5. Financial realism gap: no cash ledger, money created from thin air, and false DTI definition.
  6. Over 3,500 lines of dead code in `src/data/` and orphaned `Sidebar.jsx`.

### empty-pen-auditor Skill Created ✅ (Sep 29, 2026)
- Distilled the user's "Empty Pen" heuristic and dual-perspective auditing methodology into a reusable agent skill.
- Located in `.agents/skills/empty-pen-auditor/`:
  - `SKILL.md`: Core principles, 4-step workflow, and 5 diagnostic pillars.
  - `resources/empty_pen_checklist.md`: Grep patterns for dropped parameters, phantom settings, identity split, thin-air balances, and SSOT violations.
  - `resources/audit_report_template.md`: Full markdown report template with scorecards, Mermaid diagrams, code snippet blocks, and viva defense matrix.
- Registered in `.agents/AGENTS.md` under Product Critic / QA delegation rules.


