# 02: Dual-Metric Confidence Heuristic Alignment & Boundary Hardening

**What to build:**
A fully calibrated confidence engine that strictly enforces spec scoring weights, applies explicit negative deductions for default assumptions or missing liquidity, integrates model self-assessment, and guarantees scores are bounded within `[30, 98]`.

**Blocked by:** 01 (Prefactor & Design Token Cleanup)

**Status:** completed

- [x] Align base weights in `computeConfidence()`: Base starting score 40; +20 portfolio; +20 health profile; +15 goals; +20 Monte Carlo (≥ 1,000 runs); +10 deterministic arithmetic calculation.
- [x] Implement explicit negative deductions: -15 points for default tax regime/bracket; -10 points for missing cash balance or emergency runway; -6 points for model parameter assumption markers.
- [x] Enforce strict score boundary clamping to `[30, 98]` (replacing `[45, 97]`).
- [x] Expose positive factors and negative deductions in the confidence payload and display them clearly in `CitationPill`/confidence hover popover on `/dashboard/workspace`.
- [x] Add unit verification tests in `scripts/test-type-safety.js` validating the boundary clamp and deduction math.
