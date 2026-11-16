# 06: Multi-Hop Counterfactual Research Pipeline

**What to build:**
Implement an autonomous counterfactual financial research pipeline within the LangGraph orchestrator (`langGraphOrchestrator.js`). When evaluating comparative decisions (e.g. "Prepay ₹45L home loan vs invest in Nifty 50"), the orchestrator automatically formulates dual competing hypotheses (Path A vs Path B), executes parallel stochastic and deterministic projections using the deep TVM, Liquidity, and Tax engines, computes the year-by-year net worth delta curve, identifies the exact crossover inflection point, and emits a structured Executive Due Diligence Dossier with Glass-Box citations `[1]`, `[2]`.

**Blocked by:** Ticket 04 (Deep Liquidity & Cash Flow Engine), Ticket 05 (Deep Time-Value-of-Money Compounding Engine).

**Status:** ready-for-agent

- [ ] Implement counterfactual trajectory modeling function calculating year-by-year net worth divergence and inflection point $t^*$.
- [ ] Inject research prompt directives into `FINPILOT_BASE_PROMPT` instructing the agent on structured Executive Dossier synthesis (Thesis, Evidence Table, Tail-Risk, Execution Steps).
- [ ] Connect the output to the workspace split-panel canvas for rich interactive comparison.
- [ ] Verify end-to-end execution with full provenance traces and zero unhandled exceptions.
