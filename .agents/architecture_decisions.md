# Architecture Decision Records (ADR)

This file tracks major architectural pivots and the rationale behind them. Before questioning the absence of a standard feature (like auth or a multi-tenant DB), read this document.

## ADR 1: Shift to Single-User Mode (Master User)
**Date:** August 2026
**Context:** The project initially explored multi-tenant authentication. However, building out login, password reset, JWT management, and multi-tenant database isolation was consuming too much time and distracting from the core goal: building advanced financial AI.
**Decision:** All user operations now default to a hardcoded `master_user`.
**Consequences:** 
- Simplified the entire database layer (`src/db/`).
- Allowed rapid development of the Dual-Tier Memory system and AI features.
- If we ever need to scale, we will need to re-implement tenant IDs across all collections.

## ADR 2: Dual-Tier Memory Architecture
**Date:** August 2026
**Context:** The AI needed to remember user details (income, goals, risk) across multiple sessions without the user repeating themselves.
**Decision:** Implemented a two-tier system:
1. **Short-term memory**: Injected into the system prompt for immediate context.
2. **Long-term memory**: A ChatGPT-style memory repository (`memoryRepository.js`) that extracts and saves facts into a JSON object (sections: Overview, Goals, Portfolio, etc.) stored in MongoDB.
**Consequences:** The AI is highly personalized, but we must ensure the extraction prompt accurately updates/overwrites old facts so memory doesn't become contradictory.

## ADR 3: Pivot from TimeFM to Predictive Causal Reasoning Engine (PCRE)
**Date:** August 2026
**Context:** The initial research idea was to fine-tune TimeFM (a time-series foundation model) on Indian financial data. This was deemed too simple/standard.
**Decision:** We are pivoting to integrate Causal Graphs (PCRE). Financial decisions require understanding *cause and effect* (e.g., "If I take this loan, how does the EMI affect my retirement corpus?"), not just historical correlation.
**Consequences:** Requires building a causal reasoning layer, likely integrating with the Scenario Simulator, and representing financial flows as a Directed Acyclic Graph (DAG).

## ADR 4: ChatGPT-Style Viewport Lock for Conversational Workspaces
**Date:** September 2026
**Context:** The conversational AI workspace (`/dashboard/workspace`) was behaving like a document page with outer layout scrolling. The shared `<Footer />` pushed total height beyond `100vh`, causing the entire window to scroll, the input box to float with a gap above the bottom edge, and the drawer navigation button to center awkwardly within the 800px chat column instead of anchoring to the screen margin.
**Decision:** All conversational workspaces must strictly adhere to a 100vh viewport-locked application architecture:
1. **Dynamic Route Footer Suppression**: Conditionally omit `<Footer />` in `app/dashboard/layout.jsx` when on `/dashboard/workspace`, backed by CSS selector `body:has(.ws-container) .dashboard-footer { display: none !important; }`.
2. **Strict Viewport Lock (`overflow: hidden`)**: Outer layout containers and `<main>` are locked to `100vh` without page scrolling (`window.scrollY === 0`). Scrolling is confined exclusively to the internal message stream (`.ws-messages`).
3. **Flush Input Docking**: The input dock (`.ws-input-bar`) is permanently pinned to `bottom: 0` on desktop and flush above the bottom navigation bar on mobile (`bottom: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom, 0px))`).
4. **Edge-Anchored Topbar Navigation**: Controls such as the session drawer toggle (`[☰]`) and new chat button (`[✎]`) are decoupled from the centered chat column and pinned to the far top-left (`left: 20px` desktop, `left: 12px` mobile), matching standard ChatGPT and Claude layouts.
**Consequences:** Seamless, app-like chatting experience across desktop and mobile with zero page drift, sticky input bar, and clear independent message scrolling.

## ADR 5: Single Source of Truth (SSOT) Domain Services
**Date:** October 2026
**Context:** The `/api/health` REST endpoint and the AI Copilot's `get-financial-health` tool were calculating financial wellness scores independently with divergent pillar counts and mathematical formulas. This resulted in contradictory outputs between the dashboard UI and conversational answers.
**Decision:** Extracted the core business logic into a centralized, pure domain service: `src/lib/finance/healthScore.js`. Both the REST API route (`app/api/health/route.js`) and the LangGraph tool bridge (`src/tools/dbTools.js`) import and execute this canonical implementation.
**Consequences:**
- Guarantees 100% mathematical consistency across all client interfaces and AI outputs.
- Clean separation of concerns between HTTP transport, agent tool contracts, and domain business calculations.

## ADR 6: Virtual Cash Ledger & Balance Conservation Law
**Date:** October 2026
**Context:** Financial features operated as disconnected islands: users could buy stocks or make goal contributions without debiting an actual bank or cash balance, creating capital out of thin air. Furthermore, separate modules competed for the same user surplus without collision detection.
**Decision:**
1. **Virtual Bank Account**: Introduced a `cashBalance` field (default ₹1,50,000) on the user profile in `src/db/userRepository.js` and an atomic transaction helper `adjustCashBalance(amount, action)`.
2. **Transaction Balance Conservation**:
   - Portfolio BUY debits cash; SELL credits cash (with proportional profit booking).
   - Goal deposits and monthly SIP runs debit cash.
3. **Net Worth Realism**: Net Worth calculation is unified across the application as `totalCurrentPortfolioValue + cashBalance`.
4. **Budget Collision Detection**: Added cross-module capacity validation (`totalGoalSIPs + totalPortfolioSIPs > monthlySavings`) with prominent warning banners on Goals and Portfolio pages.
**Consequences:**
- Eliminates the "thin air" dilemma, grounding the app in realistic financial accounting.
- Sets the stage for real Open Banking / Account Aggregator integration.

## ADR 7: Glass-Box Transparency and Hybrid Artifact Architecture
**Date:** November 2026
**Context:** Retail investors and academic examiners distrust generative AI financial advice due to black-box hallucinations and unverifiable claims. Competitors (Zerodha, Groww, Cleo, Copilot Money) conceal tool interactions, reasoning steps, and causal dynamics.
**Decision:**
1. **Glass-Box Engine**: LangGraph orchestrator preserves full intermediate execution history (tools called, tool outputs, reasoning steps, and confidence evaluation) and returns it in the API payload.
2. **Dual-Tier Trust Layer**:
   - Active: Composite confidence heuristic badge (data completeness + LLM uncertainty self-check) and Cursor-style tool execution progress badges.
   - Passive: Collapsible Claude-style reasoning trace and Perplexity-style inline provenance citations (`[1]`, `[2]`).
3. **Hybrid Viewport & Causal Ripple Map**:
   - Conversational stream remains inline-first; complex multi-hop PCRE outputs unlock a persistent right-side Interactive Artifact Panel rendering an animated SVG/Canvas DAG.
4. **Showcase Scoping**: Secondary dashboard pages (Portfolio, Goals, Health) receive explicit "Preview / Future Scope" tags to protect evaluation during capstone defense.
**Consequences:**
- Positions FinPilot with unparalleled academic novelty and verifiable trust.
- Requires schema expansion on session and chat response layers to support structured execution steps.

## ADR 8: Production-Grade Preview and Anti-Empty-Pen Architecture across Secondary Modules
**Date:** November 2026
**Context:** Secondary pages (Portfolio, Goals, Health, Reports, Settings) carried "Preview / Future Scope" tags or suffered from "empty pen" behaviors—such as silent loading failures, blank states requiring manual cron triggers, disconnected phantom settings (e.g. cosmetic currency options), and missing statutory fields (Tax Regime). Users and evaluators rightfully demand that even preview features must be genuinely usable, persistent, and grounded in production-grade utility.
**Decision:**
1. **Zero-Empty State Principle**: No dashboard route may render an empty void or passive placeholder. Reports must auto-synthesize an active Current Month Executive Dossier from live MongoDB telemetry on first load.
2. **Defensive Hydration & Memory Transparency**: Settings must never fail silently. It provides resilient fallback defaults, eliminates phantom currency controls in favor of Indian regulatory frameworks, exposes statutory Tax Regime (Section 115BAC New vs Old) & Age settings, and provides full interactive visibility and seeding for the AI Long-Term Memory.
3. **SSOT Mathematical Parity**:
   - Health score engine (`healthScore.js`) explicitly includes liquid cash (`profile.cashBalance`) in Emergency Fund calculation.
   - Goals integrates `tvmEngine.js` for dynamic milestone completion forecasting and shortfall recommendations.
   - Portfolio integrates `liveMarketClient.js` for on-demand live market price synchronization and sector exposure mapping.
4. **BETA PREVIEW • LIVE DATA Branding**: Replaces defensive "Future Scope" disclaimers with an active early-access contract grounded in verified live math and database persistence.
**Consequences:**
- Eliminates cosmetic illusions and broken workflows across all 5 dashboard views.
- Fully harmonizes UI data with the LangGraph Copilot's reasoning context.
- Maintains single-user architectural simplicity while behaving like an institutional-grade wealth app.

