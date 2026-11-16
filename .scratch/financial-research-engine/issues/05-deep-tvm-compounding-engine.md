# 05: Deep Time-Value-of-Money (TVM) Compounding Engine

**What to build:**
Unify the compounding arithmetic of `sip-planner`, `goal-planner`, and `emi-calculator` into a universal Time-Value-of-Money (TVM) engine. Solves for any single unknown among Present Value ($PV$), Future Value ($FV$), Periodic Payment ($PMT$), Tenor ($n$), and Rate ($r$), with support for annual step-up percentages, inflation adjustment, and loan amortization schedules. Existing tool IDs (`sip-planner`, `goal-planner`, `emi-calculator`) are preserved as transparent backward-compatible aliases.

**Blocked by:** None (can start immediately).

**Status:** completed

- [x] Implement universal TVM mathematical solver module handling regular and stepped compounding, loan amortization, and real vs nominal rate conversions.
- [x] Implement facade adapters for `sipPlanner.tool.js`, `goalPlanner.tool.js`, and `emiCalculator.tool.js`.
- [x] Connect the unified engine to `src/engine/toolRegistry.js` and `src/engine/toolMetadata.js`.
- [x] Add stress tests asserting numerical precision across boundary conditions ($r=0$, $n=1$, extreme tenors).
