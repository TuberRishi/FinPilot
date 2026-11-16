# 03: Interactive Causal Ripple Map & Hybrid Artifact Panel

**What to build:**
The signature academic novelty feature. When a macroeconomic query triggers `causal-ripple-simulator` (e.g. Crude Oil +15%), the system emits a structured DAG artifact that opens the Hybrid Artifact Panel (a 50/50 split canvas on desktop, bottom sheet on mobile). The panel renders an animated SVG DAG visualizing the multi-hop shock propagating from macro root nodes through market sectors to the user's specific stock holdings, with interactive node sensitivity cards.

**Blocked by:** 01-glass-box-envelope.md

**Status:** completed

- [x] Build `CausalRippleMap.jsx` SVG component rendering the 12-node topology with animated ripple pulses on edges
- [x] Implement node status coloring (shock origin in amber, positive in emerald, negative in crimson, user holdings highlighted)
- [x] Build `ArtifactPanel.jsx` supporting 50/50 split canvas on desktop and swipeable bottom sheet on mobile
- [x] Connect `Workspace` to open artifact panel automatically or via inline card click when PCRE simulation triggers
