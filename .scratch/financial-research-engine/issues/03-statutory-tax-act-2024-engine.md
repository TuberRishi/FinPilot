# 03: Statutory Finance Act 2024–25 Tax Engine

**What to build:**
Upgrade the deterministic tax calculation tool (`tax-planner`) to implement the full statutory changes enacted under the Union Budget Finance Act 2024–25 for FY 2024–25 (AY 2025–26). Accurately calculates New Regime (Section 115BAC revised slabs: 0-3L 0%, 3-7L 5%, 7-10L 10%, 10-12L 15%, 12-15L 20%, >15L 30%, enhanced salaried standard deduction of ₹75,000, Section 87A rebate) vs Old Regime with full 80C, 80CCD(1B) NPS, and 24(b) home loan interest deductions.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Implement revised Finance Act 2024 Section 115BAC tax slab calculations.
- [ ] Incorporate updated standard deduction of ₹75,000 for salaried employees under the New Regime.
- [ ] Provide side-by-side Old vs New Regime delta analysis with optimal scheme recommendation and marginal tax bracket indicator.
- [ ] Write unit assertions in `scripts/test-type-safety.js` testing ₹7L, ₹10L, ₹15L, and ₹25L income test fixtures against official CBDT tax tables.
