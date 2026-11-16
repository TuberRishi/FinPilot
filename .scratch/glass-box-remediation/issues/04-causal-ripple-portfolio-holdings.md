# 04: Causal Ripple Map Portfolio Holding Links & Shock Propagation

**What to build:**
An end-to-end macroeconomic risk graph that maps the shockwave all the way from macro drivers (e.g. crude oil, interest rates) through intermediate market sectors and down into the user's specific stock/mutual fund portfolio holdings, rendering linked leaf nodes with estimated asset impacts and interactive inspection.

**Blocked by:** 03 (True Desktop 2-Column Split Grid & Mobile Sheet Transitions)

**Status:** completed

- [x] Update `causalRippleSimulator.tool.js` (and `langGraphOrchestrator.js`) to cross-reference user portfolio holdings from MongoDB (`src/db/portfolioRepository.js`), linking active holdings to matching sector categories.
- [x] Calculate individual holding shock impacts based on sector elasticity and asset allocation weight.
- [x] Extend the SVG graph renderer in `CausalRippleMap.jsx` to render user holding leaf nodes connected by directed edges from parent sector nodes.
- [x] Add distinct leaf iconography, impact percentage badges (emerald for positive, crimson for negative), and interactive click handlers to inspect holding-level causal details.
