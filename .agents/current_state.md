# FinPilot — Current State

## 📅 Last Updated: September 5, 2026

## 📌 Current Phase Status
- **Phase 9: Causal Intelligence Research (PCRE)** — IN PROGRESS ⏳ (Tool integrated & bridged, experiments & paper pending)
- **Phase 10: Dashboard Wiring & UI Polish** — COMPLETED ✅ (Wired to MongoDB live data, `.prose` styling applied)
- **Phase 11: Notification Engine & Monthly Reports** — COMPLETED ✅ (Macro news pipeline, Topbar alert bell, AI monthly report generator)

---

## 🏗️ Major Milestones & Systems Completed

### 1. Phase 11: Notification Engine & Monthly Reports (COMPLETED ✅)
- **Macro-Shock News Pipeline (`/api/cron/process-news`)**:
  - Ingests daily market news headlines.
  - Gemini extracts causal shock node (`repo_rate`, `crude_oil`, `usd_inr`, `fii_flows`), direction, and magnitude.
  - Runs PCRE Monte Carlo simulator (1,000 iterations) over the 12-node causal graph.
  - Cross-references affected sectors against user's active holdings in MongoDB.
  - Creates high/medium severity alerts saved to the `notifications` collection.
- **In-App Topbar Notification Bell**:
  - Live polling of `/api/notifications`.
  - Unread badge counter, severity color dots, and expandable detail modal with directional indicators (📈/📉).
  - Mark-single-read and mark-all-read endpoints (`PATCH /api/notifications`).
- **Monthly Report Generator (`/api/cron/generate-report`)**:
  - Aggregates 30 days of portfolio performance, goal progress, and macro shock notifications.
  - Prompts Gemini 2.5 Flash to draft an in-depth monthly report in Markdown.
  - Persists reports to `monthly_reports` collection in MongoDB.
- **Reports Dashboard Page (`/dashboard/reports`)**:
  - Master-detail view with historical sidebar archive and GitHub-flavored `.prose` Markdown rendering.

### 2. Phase 10: Dashboard Wiring & UI Polish (COMPLETED ✅)
- Dashboard Home (`/dashboard`) wired to live MongoDB data (Net Worth, Monthly Savings, Goal Progress, DTI).
- Clean `.prose` styling implemented in `globals.css` for markdown rendering (tables, headings, blockquotes, lists).
- Visual QA passed across all pages: Landing, Login, Onboarding, Dashboard, Goals, Portfolio, Health, Reports, Settings, Workspace.

### 3. Phase 9: Causal Intelligence Engine (PCRE) (IN PROGRESS ⏳)
- Built `src/tools/causalRippleSimulator.tool.js` (Tool #16 in registry).
- Bridges `src/lib/pcre/` (12-node `causalGraph.json`, `monteCarloSimulation.js`, `ripplePropagation.js`) into LangGraph ReAct agent.
- Accepts `shockNode`, `shockDirection`, and `magnitude`.
- Runs 1,000 Monte Carlo iterations to compute sector probabilities and 90% confidence intervals [p5, p95].
- Registered in `src/tools/index.js` and exposed via LangChain Tool Bridge.

### 4. Technical Architecture Documentation
- Created and sanitized `FINPILOT_PROJECT_STATUS_AND_ARCHITECTURE.md` with 10 spacious, standard Mermaid diagrams covering all tiers, ReAct execution loops, memory engines, and pipelines.

---

## 📊 Tool Registry (20 Tools Total + 1 Virtual Tool)

| # | Tool ID | Category | Primary Function |
|---|---------|----------|------------------|
| 1 | `sip-planner` | Calculation | Monthly SIP calculations & goal target requirements |
| 2 | `emi-calculator` | Calculation | Loan EMI, amortisation schedule, prepayment savings |
| 3 | `goal-planner` | Calculation | Feasibility timeline and required savings for targets |
| 4 | `health-engine` | Analysis | 0–100 composite wellness score across 5 financial pillars |
| 5 | `portfolio-analyzer` | Analysis | Asset allocation breakdown, equity/debt ratio, diversification |
| 6 | `tax-planner` | Calculation | Old vs New Indian Tax Regime comparison & deductions |
| 7 | `risk-analyzer` | Analysis | Psychometric risk tolerance profiling & asset targets |
| 8 | `budget-analyzer` | Analysis | 50/30/20 budget breakdown & expense optimization |
| 9 | `cash-flow-analyzer` | Analysis | 12-month future cash flow projections with inflation |
| 10 | `retirement-planner` | Calculation | Retirement corpus calculation & post-retirement inflation |
| 11 | `insurance-analyzer` | Analysis | HLV term life and family health cover adequacy |
| 12 | `knowledge-engine` | Knowledge | Conceptual Indian personal finance Q&A (ELSS, PPF, SGB) |
| 13 | `market-intelligence` | Knowledge | Macroeconomic indicators, RBI repo rates, Nifty sectors |
| 14 | `scenario-simulator` | Calculation | What-if scenario comparison between financial choices |
| 15 | `web-search` | Knowledge | Live DuckDuckGo search for current market rates and news |
| 16 | `causal-ripple-simulator` | **Causal Analysis** | **PCRE Monte Carlo multi-hop shock propagation** |
| 17 | `get-user-profile` | Live Database | Reads real-time salary and expenses from MongoDB |
| 18 | `get-user-goals` | Live Database | Reads real-time active financial goals from MongoDB |
| 19 | `get-user-portfolio` | Live Database | Reads real-time investment holdings from MongoDB |
| 20 | `get-financial-health` | Live Database | Reads real-time health score metrics from MongoDB |
| *V* | `request_interactive_input` | Generative UI | Emits JSON schema for frontend inline form rendering |

---

## 🐛 Recent Bugs & Fixes
1. **Mermaid Diagram Parser Errors**:
   - **Bug**: Section 2.3 sequence diagram in `FINPILOT_PROJECT_STATUS_AND_ARCHITECTURE.md` failed to render due to unescaped curly braces `{}` and quotes.
   - **Fix**: Replaced with standard Mermaid syntax and converted raw `\n` linebreaks to `<br/>`.
2. **UserRepository Default Export**:
   - **Fix**: Provided backward-compatible `class UserRepository` default export in `src/db/userRepository.js` while maintaining named exports for single-user mode.
3. **Next.js Soft Navigation JWT Cookie Hang**:
   - **Fix**: Replaced `router.push('/dashboard')` with `window.location.href = '/dashboard'` in login and onboarding pages.

---

## 🚀 Immediate Next Steps
1. **PCRE Experimental Backtesting (Study 1)**:
   - Run `node src/lib/pcre/runExperiments.js` to backtest the 12-node causal graph against 3 historical Indian market shock events (2022 RBI Rate Hikes, 2022 Crude Oil Surge, 2023 FII Outflows).
2. **Study 2 (Human Evaluation)**:
   - Validate perceived trust and clarity of Monte Carlo probabilistic explanations vs. deterministic point predictions per `PCRE_Research_Spec.md`.
3. **Draft PCRE Research Paper (v1.0)**:
   - Draft Sections 1–10 following the locked specification in `PCRE_Research_Spec.md`.
4. **Interactive Causal Visualizer (Optional Frontend Enhancement)**:
   - Build an interactive SVG/Canvas node graph in `/dashboard` displaying the 12 macro/sector nodes and animated ripple propagation.
5. **Continuous Verification**:
   - Run `npm run build` to verify zero regression across all 31 Next.js routes.
