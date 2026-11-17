# Research: Elevating FinTech Preview Features to Production-Grade Utility

**Date:** November 17, 2026  
**Context:** FinPilot AI Architectural Review & Preview Feature Upgrade  
**Objective:** Formulate a rigorous, production-grade roadmap to transform FinPilot's secondary "Preview • Future Scope" modules (Goals, Portfolio, Health, Reports) from cosmetic showcase interfaces into high-utility, trustworthy, and actionable decision-support tools.

---

## 1. Primary Sources & Industry Benchmarks

### 1.1 Copilot Money (AI & Mac/iOS FinTech)
- **Primary Source Observation:** Copilot Money separates live intelligence into high-frequency cash tracking and low-frequency macro portfolio tracking.
- **Core Mechanism:** Investment portfolios are tracked through automated live balance estimates and sector/asset allocations, but the primary user retention driver is **actionable intelligence**: identifying deviations from target asset allocations and flagging cash-flow constraints.
- **Preview/Beta Pattern:** Early-access features (like intelligent recurring spend detection) provide immediate interactive utility and in-app feedback pills without disabling basic editing capabilities.

### 1.2 Monarch Money (Goal-Based Personal Wealth Architecture)
- **Primary Source Observation:** Monarch Money models Goals not as isolated countdown meters, but as **first-class balance sheet liabilities/allocations**.
- **Core Mechanism:**
  1. **Account & Holding Association:** A goal can be explicitly mapped to designated accounts/holdings (e.g., Emergency Fund mapped to Liquid/FD; Retirement mapped to Equity MFs).
  2. **Dynamic Trajectory & Shortfall Forecasting:** Rather than static target dates, the system computes the exact completion date under current monthly contributions ($t = \frac{\text{Target} - \text{Current}}{\text{Monthly Contribution}}$) and highlights the surplus/deficit gap.
  3. **Debt vs. Savings Bifurcation:** Differentiates between wealth accumulation goals and debt payoff milestones (avalanche vs. snowball).

### 1.3 SaaS Feature Engineering & Production-Readiness Standards (LaunchDarkly, Mixpanel)
- **Primary Source Observation:** Labeling a feature as "Preview" or "Beta" in a production environment does not excuse mock data, severed feedback loops, or non-functional controls.
- **Key Tenets for Production-Grade Preview Features:**
  1. **Zero Fake State (Anti-"Empty Pen"):** Every control, button, and slider must either mutate actual database state with transaction atomicity or compute live mathematical outputs.
  2. **Single Source of Truth (SSOT):** Calculations displayed on dashboard pages must be mathematically identical to the outputs returned by backend AI tools (`healthScore.js`, `tvmEngine.js`, `liquidityEngine.js`).
  3. **Preserve Reversibility & Guardrails:** Include preview telemetry pills, clear confirmation dialogs, and non-destructive simulation modes ("What-If" preview vs. permanent execution).

### 1.4 Monthly Financial Reviews & Executive Reporting (Monarch Money & Copilot "Wrapped")
- **Primary Source Observation:** Leading financial platforms never present an empty black void to the user on the Reports or Reviews page.
- **Core Mechanism:**
  1. **Instant Baseline Dossier:** The current month’s executive review is always auto-computed from active balance sheet telemetry (Net Worth, Savings Rate, Portfolio Return, Top Goal Momentum, and Action Items) so that zero-click value is delivered immediately on page load.
  2. **Visual Executive Grid:** Combines card-based KPI summaries (Total Capital, Monthly Savings, Portfolio P&L) with structured Markdown deep-dives.
  3. **Print & PDF Styling:** Uses dedicated high-contrast typography and print stylesheets to produce institutional-grade executive reports rather than raw browser page dumps.

### 1.5 Account Settings & Personalization Architecture
- **Primary Source Observation:** Settings in an intelligent FinTech app are the **foundation of truth** for all automated advisors, not a cosmetic form.
- **Core Anti-Patterns Uncovered in FinPilot Settings:**
  1. **Silent API Loading Failures:** `Promise.all` catching errors silently left profile inputs completely blank and memory trapped in an infinite loading spinner (`Loading memory...`).
  2. **Phantom Settings (Empty Pens):** The currency dropdown allowed selecting USD/EUR/GBP, but the entire platform hardcoded `₹` (INR), creating a disconnected placebo control.
  3. **Missing Statutory Settings:** Tax regime (Old vs. New Section 115BAC) was missing from the UI despite being implemented in `taxPlanner.tool.js`.
  4. **AI Memory Black Box:** Memory sections had no manual override, editing, or seed buttons, making it impossible for users to inspect or test how memory updates alter AI reasoning.

---

## 2. Forensic Codebase Audit of Existing "Preview" Features in FinPilot

| Module | File | Current Status & Limitations | Production Upgrade Path |
| :--- | :--- | :--- | :--- |
| **Goals** | `app/dashboard/goals/page.jsx` | Marked `PREVIEW • FUTURE SCOPE`. Has manual Add Goal, Add Funds, and SIP execution. Lacks TVM inflation adjustment, dynamic milestone forecasting, and asset class binding. | Integrate `tvmEngine.js` for dynamic completion forecast & required SIP solver; link goals to asset class recommendations; add 1-click "Stress Test in AI Workspace". |
| **Portfolio** | `app/dashboard/portfolio/page.jsx` | Marked `PREVIEW • FUTURE SCOPE`. Has Rebalance and SIP execution, but holdings use manual current prices; lacks live market synchronization despite `liveMarketClient.js` existing. | Add `⚡ Refresh Live Market Prices` using `liveMarketClient.js` (Yahoo Finance / AMFI MFAPI); add portfolio sector exposure breakdown matching the 12-node PCRE DAG; add 1-click "Run Causal Shock Analysis". |
| **Financial Health** | `app/dashboard/health/page.jsx` & `healthScore.js` | Marked `PREVIEW • FUTURE SCOPE`. Has 4-pillar score and trajectory, but **liquid cash (`profile.cashBalance`) is omitted from Emergency Fund calculation**, and 6-month trajectory is a static synthetic loop (`healthScore - i * 3`). | Fix liquid cash omission in emergency score calculation; record authentic historical health snapshots in MongoDB; add interactive "What-If Health Simulator" slider card. |
| **Monthly Reports** | `app/dashboard/reports/page.jsx` | Shows an empty black void when no reports exist; manual cron button lacks error feedback; unstyled print output. | Auto-synthesize current month baseline dossier on first view; add visual KPI summary cards; provide reliable fallback report generation and toast feedback. |
| **Settings & Profile** | `app/dashboard/settings/page.jsx` | Silent load failures leave blank inputs; infinite spinner on memory; cosmetic currency dropdown; missing Tax Regime & Age fields. | Fortify profile & memory hydration with error boundaries and offline fallback defaults; remove phantom currency toggle; add Tax Regime (Old/New Section 115BAC) & Age/Profession; add interactive Memory Editor with sample seeds. |

---

## 3. Architectural Design Invariants

1. **Balance Conservation Law (ADR 6):** Any portfolio trade or goal contribution must continue to strictly respect the virtual cash ledger (`profile.cashBalance`).
2. **SSOT Domain Calculation (ADR 5):** The mathematical engines (`healthScore.js`, `tvmEngine.js`, `liquidityEngine.js`, `liveMarketClient.js`) remain pure functions shared by both REST API endpoints and LangGraph AI tools.
3. **Glass-Box Grounding (ADR 7):** Preview features must maintain transparent links to the AI Workspace, enabling users to click from any card into a glass-box reasoning session.
