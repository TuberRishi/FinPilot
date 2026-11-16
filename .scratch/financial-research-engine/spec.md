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

1. As a workspace user, when I type `/` in the input bar, I want a floating command menu to appear listing all available financial research skills, so that I can easily discover capabilities without guessing prompts.
2. As a workspace user, when I hover over any skill in the slash menu, I want a detailed hover card to appear showing its description, category, and what decision it helps me make, just like in Antigravity.
3. As a workspace user, when I select a skill (e.g. `/counterfactual`), I want it to pre-populate a guided prompt template in the input box, so that I can quickly customize the numbers.
4. As a retail investor asking a natural query ("Should I prepay my home loan or invest in mutual funds?"), I want the AI to automatically detect the `counterfactual` strategy and execute it without forcing me to type a slash command.
5. As an investor with multiple debts, I want to run `/debt-avalanche` to compare mathematical Avalanche against psychological Snowball and see the exact interest saved and debt-free date.
6. As a salaried professional, I want to run `/tax-optimize` to see whether the new Finance Act 2024 slabs beat my Old Regime deductions factoring my 80C, NPS, and home loan.
7. As an early retiree, I want to run `/fire-sim` to test my corpus survival across 1,000 stochastic market runs with Indian inflation assumptions.

## Implementation Decisions

### Decision 1: Interactive Slash Command Component
- Built into `app/dashboard/workspace/page.jsx` as an absolute floating palette docked above the input bar.
- Listens to input changes: triggers when `/` is typed at position 0 or after space.
- Supports keyboard navigation: `ArrowUp`, `ArrowDown`, `Enter`, `Escape`.
- Renders floating preview card on hover (`.ws-slash-card`).

### Decision 2: Skill Definition Registry
- Centralized registry `src/engine/researchSkillsRegistry.js` declaring:
  - `id`: unique slug (e.g., `counterfactual`, `fire-sim`, `stress-test`)
  - `name`: human-readable label (e.g., `Counterfactual Arbitrage`)
  - `icon`: Material Symbols vector icon
  - `category`: tag (e.g., `Decision Strategy`)
  - `summary`: 1-line concise description
  - `description`: multi-line rich explanation
  - `promptTemplate`: guided template string
  - `triggerKeywords`: regex/keyword array for autonomous auto-triggering

### Decision 3: LangGraph Orchestrator Integration
- Intercepts messages starting with `/` and binds the corresponding research skill context.
- Falls back to query classifier semantic matching for plain English queries.

## Testing Decisions
- Test keyboard navigation (`ArrowDown`, `Enter`, `Escape`) and text filtering.
- Test that selecting a skill populates the input correctly.
- Test that autonomous query classification correctly maps natural questions to the corresponding research skill.
- Test that each research skill executes cleanly with 0 crashes.
