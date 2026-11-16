# Feature Specification: Financial Research Skills Engine & Interactive Slash Palette

## Problem Statement

Users making complex financial decisions (e.g. loan prepayment vs. index SIP, retirement sequence-of-returns stress testing, multi-debt payoff optimization, or tax arbitrage under Finance Act 2024) face three distinct limitations in existing systems:
1. **Lack of Discovery & Intention**: Users do not know what advanced research frameworks the AI is capable of running unless they guess the exact wording.
2. **Forced Overhead**: Monolithic systems run heavy multi-hop pipelines on every casual question, slowing down response times and wasting compute on simple conceptual questions.
3. **No Antigravity-Style Skills Interface**: Users lack an interactive slash-command palette (`/`) where they can browse, search, and hover over specialized financial research strategies to see what they do before executing.

## Solution

Build an **Interactive Financial Research Skills System** with dual activation modes:
1. **Slash Command Palette (`/`) with Rich Hover Previews**:
   - Typing `/` in the workspace input bar opens an Antigravity-style floating command palette.
   - Typing filters the list in real-time.
   - Hovering or navigating over any skill reveals a rich floating card showing:
     - Vector glyph icon
     - Skill title & Category badge
     - In-depth explanation of the underlying algorithm, required inputs, and when to use it.
   - Pressing Enter or clicking inserts the skill or launches an interactive query guide.
2. **Autonomous Semantic Triggering**:
   - If the user types a natural question without `/` (e.g., *"Should I prepay my ₹45L loan or invest in Nifty 50?"*), the query classifier automatically detects that it matches the `counterfactual` skill and executes the research pipeline transparently.
3. **Curated High-Value Research Strategies**:
   - `/counterfactual`: Capital Allocation Arbitrage (Debt reduction vs. Equity compounding with Section 24b vs 12.5% LTCG tax drag).
   - `/stress-test`: Macroeconomic Shockwave (RBI Repo Rate + Crude Oil shockwaves on live portfolio holdings via Causal Ripple DAG).
   - `/fire-sim`: Monte Carlo Retirement & Sequence of Returns (1,000 runs testing safe withdrawal rates adapted for Indian inflation).
   - `/tax-optimize`: Statutory Finance Act 2024 Arbitrage (Section 115BAC revised slabs vs Old Regime itemized deductions).
   - `/debt-avalanche`: Accelerated Debt Payoff (Avalanche highest-rate vs Snowball lowest-balance with interest saved).
   - `/liquidity-runway`: Emergency Buffer Horizon (3, 6, 12-month zero-income survival stress test).
4. **Dropped Over-Engineered Fluff (Matt Pocock Discipline)**:
   - Dropped high-frequency options Greeks (Black-Scholes Delta/Vega/Gamma) — SEBI proved 93% of retail traders lose money in F&O.
   - Dropped naïve Markowitz Mean-Variance Optimization (MVO) — recognized as an "error-maximization engine".
   - Dropped multi-factor Fama-French regressions — noisy academic overhead for retail investors.

## User Stories

1. As a workspace user, I want typing `/` at the start of the input bar to open a floating command palette, so that I can see all available research skills without remembering their names.
2. As a workspace user, I want typing letters after `/` (e.g. `/cou`) to filter the skill list in real time, so that I can quickly find the exact strategy I need.
3. As a workspace user, I want hovering over or keyboard-navigating to any skill in the slash menu to reveal a rich floating preview card (title, category badge, and operational description), so that I understand what decision that skill models before selecting it.
4. As a workspace user, I want to use `ArrowUp` and `ArrowDown` keys to navigate the slash menu and `Enter` or `Tab` to select, so that I can execute commands without taking my hands off the keyboard.
5. As a workspace user, I want pressing `Escape` or clicking outside the slash palette to dismiss it immediately, so that it never obstructs regular conversation.
6. As a workspace user, I want selecting a skill from the menu to populate a guided prompt template into the input box with placeholder parameters, so that I can easily customize the figures.
7. As a retail investor asking a natural language question (e.g., *"Should I prepay my ₹45L home loan or invest in Nifty 50?"*), I want the system to autonomously identify that this matches the `/counterfactual` skill and run that research pipeline without requiring slash syntax.
8. As a casual user asking a simple conceptual question (e.g., *"What is an emergency fund?"*), I want the system to respond directly without triggering heavy multi-hop research pipelines, so that simple answers return quickly.
9. As a borrower comparing loan prepayment vs. equity investing, I want the `/counterfactual` engine to model Section 24(b) tax deduction loss against 12.5% LTCG tax drag and output the exact crossover inflection point $t^*$, so that I know when equity compounding overtakes guaranteed debt savings.
10. As a multiple-loan borrower, I want the `/debt-avalanche` engine to compare mathematical Avalanche against psychological Snowball methods, displaying exact interest savings and accelerated debt-free dates.
11. As an Indian taxpayer, I want the `/tax-optimize` skill to compute my tax liability under Finance Act 2024 Section 115BAC revised slabs (₹3L-7L @ 5%, ₹75,000 standard deduction, Section 87A rebate) vs. Old Regime deductions, so that I can legally minimize my direct tax.
12. As an aspiring early retiree, I want the `/fire-sim` skill to run 1,000 Monte Carlo iterations factoring Indian inflation (6.5%) and safe withdrawal rates (2.5%-3.0%), so that I can avoid sequence-of-returns early ruin.
13. As a portfolio investor, I want the `/stress-test` skill to simulate simultaneous RBI repo rate hikes and crude oil spikes on my live MongoDB holdings via the Causal Ripple DAG, so that I understand my sector vulnerability.
14. As an emergency planner, I want the `/liquidity-runway` skill to calculate my cash runway across 3, 6, and 12-month zero-income horizons, so that I know how long my family is financially safe.
15. As a user reviewing research outputs, I want every factual claim and calculation to include Glass-Box citation badges (`[1]`, `[2]`) with interactive source inspection, so that I can verify the mathematical provenance.
16. As an engineer maintaining the codebase, I want existing tool IDs (`sip-planner`, `goal-planner`, `emi-calculator`, `budget-analyzer`, `cash-flow-analyzer`) to continue working through transparent facade wrappers, so that historical chat sessions and tests never break.
17. As an engineer testing under network isolation, I want live market and mutual fund data adapters to fall back gracefully to cached benchmarks without throwing unhandled exceptions.

## Implementation Decisions

### Decision 1: Interactive Slash Command Component
- Built into the workspace chat interface as an absolute floating palette docked above the input bar.
- Listens to input changes: triggers when `/` is typed at position 0 or after space.
- Supports keyboard navigation: `ArrowUp`, `ArrowDown`, `Enter`, `Escape`.
- Renders floating preview card on hover (`.ws-slash-card`).

### Decision 2: Skill Definition Registry
- Centralized registry `src/engine/researchSkillsRegistry.js` declaring:
  - `id`: unique slug (e.g., `counterfactual`, `fire-sim`, `stress-test`)
  - `name`: human-readable label (e.g., `Counterfactual Arbitrage`)
  - `icon`: Material Symbols vector icon
  - `category`: tag (e.g., `Strategic Research Engine`)
  - `summary`: 1-line concise description
  - `description`: multi-line rich explanation
  - `promptTemplate`: guided template string
  - `triggerKeywords`: regex/keyword array for autonomous auto-triggering

### Decision 3: LangGraph Orchestrator Integration
- Intercepts messages starting with `/` and binds the corresponding research skill context.
- Falls back to query classifier semantic matching for plain English queries.

### Decision 4: Consolidated Deep Modules
- **Deep Liquidity Engine**: Combines 50/30/20 budget analysis and 12-month forward runway projections into one cohesive module with backward-compatible facades for `budget-analyzer` and `cash-flow-analyzer`.
- **Deep TVM Compounding Engine**: Combines compounding, loan amortization, and step-up SIP arithmetic into a universal Time-Value-of-Money solver with backward-compatible facades for `sip-planner`, `goal-planner`, and `emi-calculator`.

### Decision 5: Zero-Cost Live Data Providers
- `yahoo-finance2` keyless public query client for Indian equities and market benchmarks (`^NSEI`, `^BSESN`, `GC=F`).
- Open AMFI community API (`MFAPI.in`) for mutual fund scheme daily NAVs with zero credentials.
- Finance Act 2024 statutory tax engine implementing Section 115BAC revised slabs.

## Testing Decisions

### Proposed Testing Seams
To keep the codebase reliable and maintainable, we declare **two high-level testing seams**:
1. **The Orchestration Seam (`classifyQuery` & `langGraphOrchestrator`)**:
   - Highest non-UI seam.
   - Tests that slash commands (`/counterfactual`, `/fire-sim`) and natural language inputs correctly bind to the expected research strategy.
   - Tests that tool calls, confidence scores, and citation source manifests are generated with valid type-safe schemas.
2. **The Deep Module Calculation Seam (`toolRegistry.invoke(toolId, input)`)**:
   - Mathematical invariance seam.
   - Tests arithmetic correctness (e.g. TVM equations, Finance Act 2024 tax slabs, debt avalanche amortization, Monte Carlo failure boundaries) across edge cases, negative values, and network fallbacks.

- **What Makes a Good Test**: Test external behavioral outputs, mathematical invariance, and error resilience under stress; never test private internal loop variables.
- **Prior Art**: The existing automated test suite in `scripts/test-type-safety.js` (80 assertions passing).

## Out of Scope

- Real money trading execution or broker account order routing (FinPilot remains strictly read-only financial intelligence).
- Paid institutional terminal feeds (Bloomberg, FactSet, Reuters).
- High-frequency options Greeks or speculative derivatives analysis.
- Multi-user authentication migration (remains single-user `master_user`).

## Further Notes

- Strict adherence to the 100vh viewport locking invariant (`overflow: hidden`), Glass-Box provenance citations `[1]`, `[2]`, and the Anti-AI-Slop vector iconography invariant.
