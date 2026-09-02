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
