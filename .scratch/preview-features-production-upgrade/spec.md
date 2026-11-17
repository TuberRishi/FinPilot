# Specification: Production-Grade Preview & Anti-Empty-Pen Upgrade

**Feature:** `preview-features-production-upgrade`  
**Status:** Approved via Grilling Rounds 1–3  
**Architecture Record:** [ADR 8: Production-Grade Preview and Anti-Empty-Pen Architecture across Secondary Modules](file:///c:/Users/Tuber/OneDrive/Documents/College Project/.agents/architecture_decisions.md)

---

## 1. Executive Summary
Transform all secondary dashboard modules (**Settings**, **Reports**, **Health**, **Goals**, **Portfolio**) from cosmetic, disconnected, or error-prone "preview" placeholders into high-utility, robust, production-grade systems backed by live MongoDB persistence, SSOT mathematics, and the LangGraph Glass-Box Copilot.

---

## 2. Tracer-Bullet Tickets & Dependency Graph

```mermaid
flowchart TD
    T1["Ticket 1: Settings Hydration & AI Memory Dashboard"]
    T2["Ticket 2: Reports Zero-Empty State & Visual KPI Grid"]
    T3["Ticket 3: Health Engine Liquid Cash Fix & What-If Sandbox"]
    T4["Ticket 4: Goals Dynamic TVM Milestone Forecasting"]
    T5["Ticket 5: Portfolio Live Market Sync & Sector Exposure"]
    V["Verification: Type Safety + Build + Cleanliness"]

    T1 --> T2
    T1 --> T3
    T3 --> T4
    T4 --> T5
    T2 --> V
    T3 --> V
    T4 --> V
    T5 --> V
```

---

## 3. Detailed Ticket Specifications

### Ticket 1: Settings Hydration, Statutory Controls & AI Memory Dashboard
- **Target Files:** `app/dashboard/settings/page.jsx`, `app/api/profile/route.js`, `app/api/memory/route.js`, `src/db/userRepository.js`, `src/db/memoryRepository.js`
- **Requirements:**
  1. **Defensive Hydration:** Ensure `fetch('/api/profile')` and `fetch('/api/memory')` never fail silently. Fall back to seeded `master_user` defaults (`DEFAULT_PROFILE`, `DEFAULT_MEMORY`) if MongoDB is slow or unseeded, preventing blank inputs and infinite spinners.
  2. **Eliminate Phantom Controls:** Remove the non-functional Currency dropdown. Replace with verified jurisdiction badge: `INR (₹) • Indian Tax & Regulatory Framework (SEBI / ITD)`.
  3. **Statutory Financial Settings:** Expose Tax Regime selector (`Section 115BAC Revised New Regime (Default)` vs `Old Regime`) and `Age` / `Profession` fields. Wire updates through `updateUserProfile()`.
  4. **Interactive Memory Dashboard:** Replace the infinite loading spinner with categorized memory cards (`Overview`, `Income & Expenses`, `Goals`, `Investments`, `Tax Situation`, `Preferences`, `Life Events`). Add:
     - `+ Add/Edit Memory Fact` modal.
     - `⚡ Seed Realistic Sample Memory` button (instant testability).
     - `🗑️ Clear Memory` action.

### Ticket 2: Reports Zero-Empty State, Baseline Dossier & Visual KPI Grid
- **Target Files:** `app/api/reports/monthly/route.js`, `app/api/cron/generate-report/route.js`, `app/dashboard/reports/page.jsx`, `app/globals.css`
- **Requirements:**
  1. **Zero-Empty State:** If `listMonthlyReports()` returns empty, automatically synthesize a deterministic **Baseline Monthly Dossier** for the current month from live database telemetry (Net Worth, Monthly Savings, Portfolio Returns, Goal Progress, Health Grade) and return it immediately.
  2. **Visual Executive Grid:** At the top of the report, display 4 executive KPI cards:
     - Total Net Worth (with Cash + Portfolio breakdown)
     - Monthly Savings Surplus (with savings rate %)
     - Portfolio Performance (overall return % and invested capital)
     - Financial Health Grade (status pill and score)
  3. **Resilient Report Generation:** Enhance `generateReport()` with explicit toast states (`Generating with Gemini AI...`, `Success`, or clear error message with deterministic fallback).
  4. **Institutional Print CSS:** Format `@media print` rules so "Export PDF" yields a clean, high-contrast executive summary report without navigation artifacts.

### Ticket 3: Health Score Engine (Emergency Fund Liquid Cash Fix & What-If Sandbox)
- **Target Files:** `src/lib/finance/healthScore.js`, `app/dashboard/health/page.jsx`
- **Requirements:**
  1. **Emergency Fund Liquid Cash Fix:** Update `calculateHealthScore()` in `src/lib/finance/healthScore.js` to include `profile.cashBalance || 0` in `liquidAssets`. A user with ₹1,50,000 cash balance must be credited with that liquid capital.
  2. **Modern Badge:** Update header badge from `PREVIEW • FUTURE SCOPE` to `BETA PREVIEW • LIVE DATA`.
  3. **Interactive "What-If" Health Sandbox:** Add a client-side slider card to `/dashboard/health` allowing the user to test:
     - Adjusting Monthly Expenses (₹10,000 to ₹1,00,000)
     - Adjusting Liquid Cash Buffer (₹0 to ₹5,00,000)
     - Real-time recalculation of the 4-pillar score on the fly.
     - "Apply Changes to Profile" button to optionally save updated parameters to MongoDB.

### Ticket 4: Goals Dynamic TVM Milestone Forecasting
- **Target Files:** `app/dashboard/goals/page.jsx`
- **Requirements:**
  1. **Modern Badge:** Update header badge from `PREVIEW • FUTURE SCOPE` to `BETA PREVIEW • LIVE DATA`.
  2. **Dynamic TVM Feasibility Solver:** For every active goal, calculate projected completion date using current monthly requirement (`monthlyReq`) and remaining gap (`target - current`):
     - If deadline is set, compare projected date vs deadline date.
     - Render status badge:
       - 🟢 **On Track** (projected $\le$ deadline)
       - 🟡 **At Risk** (projected $>$ deadline, with required monthly increase $+₹X/\text{mo}$)
       - 🔵 **Pacing** (no deadline set, display estimated completion in $N$ months)
  3. **AI Workspace Deep-Link:** Add an "Analyze Strategy in AI Workspace" button to each goal card that navigates to `/dashboard/workspace?query=...` with pre-filled context.

### Ticket 5: Portfolio Live Market Sync & Sector Shock Exposure
- **Target Files:** `app/api/portfolio/sync-prices/route.js`, `app/dashboard/portfolio/page.jsx`
- **Requirements:**
  1. **Live Market Price Sync API:** Create `POST /api/portfolio/sync-prices`. Matches holding names/tickers against `liveMarketClient.js` (Yahoo Finance for equities/indices, AMFI MFAPI for mutual funds). Updates `current` and `returnPct` in MongoDB atomically. Unlisted assets remain untouched with a `Manual / Unlisted` tag.
  2. **Modern Badge:** Update header badge to `BETA PREVIEW • LIVE DATA`.
  3. **Header Action:** Add `⚡ Sync Live Market Prices` button with live spinner and feedback toast.
  4. **Sector Shock Exposure Card:** Display percentage distribution across the 6 major Indian sectors (Energy, IT, Banking/Finance, Auto, FMCG, Pharma) mapped to the Causal Ripple DAG, with a 1-click **"Stress Test in AI Workspace"** button preloading `/causal-shock`.

---

## 4. Verification & Quality Assurance Gate
- **Type Safety Test Suite:** Update `scripts/test-type-safety.js` with new assertions for health score cash inclusion, TVM milestone feasibility, price sync resilience, and baseline report synthesis.
- **Next.js Production Build:** `npm run build` must cleanly compile all 37+ routes with zero warnings.
