# 04: Deep Liquidity & Cash Flow Engine

**What to build:**
Consolidate the overlapping `budget-analyzer` and `cash-flow-analyzer` tools into a single, cohesive `Liquidity Engine`. Evaluates personal cash management by computing 50/30/20 proportions, month-by-month cash surplus/deficit trajectories, emergency cash runway (months of living expenses covered), and cash-crunch vulnerability. Existing tool IDs (`budget-analyzer`, `cash-flow-analyzer`) are preserved as transparent backward-compatible aliases.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Create deep `LiquidityEngine` module encapsulating 50/30/20 categorization, cash-flow projections, and liquidity runway metrics.
- [ ] Implement facade adapters for `budgetAnalyzer.tool.js` and `cashFlowAnalyzer.tool.js` preserving their existing schemas and response shapes.
- [ ] Register the new consolidated engine in `src/engine/toolRegistry.js` and `src/engine/toolMetadata.js`.
- [ ] Add stress tests asserting that zero income, missing expense categories, or extreme deficit values execute safely with meaningful error diagnostics.
