# Feature Specification: Autonomous Financial Research & Deep Decision Engine

## Problem Statement

Users trying to make major financial decisions (e.g., prepaying a home loan vs. investing in equity, stress-testing retirement against inflation, or choosing optimal tax regimes under Finance Act 2024) currently face several friction points:
1. **Shallow, fragmented calculator tools**: Users are forced to manually invoke separate EMI calculators, SIP planners, and tax tables, and manually stitch the numbers together.
2. **Lack of counterfactual reasoning**: The system provides one-off arithmetic outputs rather than comparing competing financial paths over time (e.g. Net Worth Trajectory Path A vs Path B with crossover inflection points).
3. **Outdated static benchmark data**: Market intelligence relies on static hardcoded returns rather than live, zero-cost, verifiable primary market feeds (NSE/BSE, AMFI NAVs, RBI macroeconomic rates).
4. **Superficial suggestion prompts**: Predefined prompt chips present elementary math queries rather than complex, high-stakes decision scenarios that showcase true research capabilities.

## Solution

Transform FinPilot from a collection of isolated financial calculators into an **Autonomous Financial Research & Deep Decision Engine**:
1. **Deep Engine Consolidation**: Consolidate shallow tools into deep, cohesive financial modules (a unified Liquidity Engine and a unified Time-Value-of-Money Compounding Engine) with backward-compatible facades.
2. **Zero-Cost Live Financial Data Layer**: Integrate 100% free, keyless primary sources (Yahoo Finance query adapter, open AMFI mutual fund NAV API, and statutory Finance Act 2024 tax tables).
3. **Counterfactual Decision Pipeline**: Introduce a structured multi-hop research pattern that automatically evaluates competing financial hypotheses, models net-worth divergence year-by-year, and synthesizes structured Executive Due Diligence Dossiers.
4. **Research-Grade Suggestion Architecture**: Deploy high-conviction decision prompts that immediately demonstrate multi-tool orchestration, causal shock simulation, and tax arbitrage.

## User Stories

1. As a retail investor with an existing home loan, I want to compare prepaying ₹45L principal against investing the equivalent amount in a Nifty 50 index fund, so that I can maximize my long-term post-tax net worth.
2. As a wealth researcher, I want to see a year-by-year crossover timeline showing exactly when equity returns overtake real estate interest savings, so that I understand my opportunity cost.
3. As a portfolio holder, I want to simulate simultaneous macroeconomic shocks (e.g., a 50 bps RBI repo rate hike combined with a 15% crude oil spike), so that I can see the combined impact across my banking, auto, and energy holdings.
4. As a salaried individual, I want to compare my tax liability under Finance Act 2024 New Regime vs Old Regime factoring Section 80C, Section 80CCD(1B) NPS, and Section 24(b) home loan deductions, so that I choose the optimal tax scheme.
5. As an aspiring early retiree, I want to stress-test my ₹1.5L/month living expenses against a 6.5% inflation shock and sequence-of-returns risk, so that I know my safe withdrawal rate.
6. As a family planner, I want to calculate my emergency cash runway and 4-pillar financial health score under a 6-month zero-income scenario, so that I can ensure adequate cash buffer.
7. As a privacy-conscious user, I want all real-time market and mutual fund data to be fetched using zero-cost, keyless open endpoints without submitting credit cards or personal credentials.
8. As a workspace user, I want high-conviction suggestion pills pinned above the chat bar, so that I can trigger advanced research workflows with one click.
9. As a financial advisor, I want the research engine to produce structured executive dossiers (thesis, deterministic evidence table, tail-risk analysis, execution steps), so that I can present clear recommendations to clients.
10. As a software engineer maintaining the codebase, I want existing tool identifiers (`sip-planner`, `goal-planner`, `budget-analyzer`) to remain fully functional via alias adapters, so that no existing integrations or historical chat transcripts break.

## Implementation Decisions

### Decision 1: Deep Liquidity Engine
- Combine `budget-analyzer` and `cash-flow-analyzer` into a cohesive `Liquidity Engine`.
- The engine consumes monthly income, fixed obligations, variable spending, and savings, simultaneously returning:
  - 50/30/20 statutory budget breakdown.
  - 12-month forward cash-flow and runway projections.
  - Cash crunch threshold detection and emergency fund adequacy rating.
- Retain existing `budget-analyzer` and `cash-flow-analyzer` tool definitions as lightweight routing facades.

### Decision 2: Deep TVM Compounding Engine
- Unify `sip-planner`, `goal-planner`, and `emiCalculator` into a universal Time-Value-of-Money (TVM) engine.
- Mathematically solves for any unknown variable among Present Value ($PV$), Future Value ($FV$), Periodic Payment ($PMT$), Tenor ($n$), and Rate ($r$), with optional inflation indexation and annual step-up percentages.
- Retain existing tool IDs as backward-compatible facade wrappers.

### Decision 3: Zero-Cost Live Data Providers
- **Live Equities & Benchmarks**: Integrate a zero-cost, keyless Yahoo Finance client fetching real-time quotes for Nifty 50 (`^NSEI`), Sensex (`^BSESN`), Gold (`GC=F`), and NSE ticker symbols.
- **Mutual Fund NAVs**: Integrate the open AMFI community API (`MFAPI.in`) to look up live scheme NAVs, fund houses, and 1y/3y/5y historical performance with zero credentials.
- **Direct Tax Engine**: Update statutory slabs according to CBDT Finance Act 2024–25 (Section 115BAC revised slabs up to ₹15L+, standard deduction increased to ₹75,000, Section 87A rebate up to ₹7,00,000 taxable income).

### Decision 4: Counterfactual Research Strategy Pipeline
- Define a specialized research agent pattern within the ReAct loop:
  - **Hypothesis Formulation**: Automatically extracts Path A vs Path B from natural language questions.
  - **Dual Deterministic Run**: Runs deterministic TVM and tax tools across both branches.
  - **Trajectory Delta & Crossover Calculation**: Computes year-by-year net worth delta and calculates inflection point $t^*$.
  - **Dossier Synthesis**: Emits findings with source provenance citations `[1]`, `[2]` and risk disclosure notes.

### Decision 5: Predefined Research Prompt Chips
- Replace elementary arithmetic chips in the conversational workspace with five high-conviction decision prompts:
  1. `"Prepay ₹45L home loan vs invest in Nifty 50: Which yields higher net worth?"`
  2. `"Simulate a 50 bps RBI rate hike & 15% crude oil shock on my portfolio"`
  3. `"Optimize tax under Finance Act 2024: Compare New vs Old Regime with 80C & NPS"`
  4. `"Stress-test my retirement for a ₹1.5L/mo lifestyle with 6.5% inflation"`
  5. `"Analyze emergency cash runway & liquidity health score if income halts for 6 months"`

## Testing Decisions

- **Good Test Standard**: Test external behavioral contracts and arithmetic invariance across edge cases, not internal intermediate variables.
- **Modules Tested**:
  - `LiquidityEngine`: Verify 50/30/20 proportions, deficit detection under negative cash flow, and runway computation across zero and malformed inputs.
  - `TvmEngine`: Verify mathematical equivalence with standard financial formulas ($FV$, $PMT$, amortization), step-up compounding, and boundary conditions.
  - `LiveMarketBridge`: Verify keyless quote fetching with graceful fallback to cached benchmarks during offline or rate-limited environments.
  - `TaxEngine`: Verify exact tax liability calculation matching Finance Act 2024 statutory tables for ₹5L, ₹7L, ₹10L, ₹15L, and ₹25L income brackets.
- **Prior Art**: The existing automated test suite in `scripts/test-type-safety.js` (80 assertions passing).

## Out of Scope

- Real money order placement or broker trade execution (FinPilot remains strictly read-only financial intelligence).
- Paid subscription API keys (Bloomberg, FactSet, Reuters, Morningstar Premium).
- Multi-user authentication migration (remains single-user `master_user`).

## Further Notes

- All changes adhere to the 100vh viewport locking rule, glass-box provenance citations `[1]`, `[2]`, and the Anti-AI-Slop vector iconography invariant.
