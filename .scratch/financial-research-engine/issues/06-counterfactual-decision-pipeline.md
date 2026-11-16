# 06: Research Skills Pipeline & Dual-Mode Activation

**What to build:**
Implement the execution pipeline for the 6 financial research skills inside `langGraphOrchestrator.js` and `queryClassifier.js`. Supports dual activation: (1) Manual explicit slash commands (e.g. `/counterfactual`, `/fire-sim`, `/stress-test`, `/tax-optimize`, `/debt-avalanche`, `/liquidity-runway`) and (2) Autonomous semantic triggering when a natural query expresses a matching decision problem without slash syntax. Emits structured Due Diligence Dossiers with Glass-Box citations `[1]`, `[2]`.

**Blocked by:** Ticket 01 (Slash Command Skills Palette), Ticket 04 (Deep Liquidity Engine), Ticket 05 (Deep TVM Compounding Engine).

**Status:** ready-for-agent

- [ ] Connect `researchSkillsRegistry.js` trigger keywords to `queryClassifier.js` for autonomous intent detection.
- [ ] Implement slash command parser in `langGraphOrchestrator.js` extracting skill commands from incoming prompts.
- [ ] Implement counterfactual trajectory modeling function calculating net-worth delta curves and crossover point $t^*$.
- [ ] Implement debt avalanche vs snowball comparison solver calculating exact interest saved.
- [ ] Connect the output to the workspace split-panel canvas for rich interactive comparison.
