# Specification: Glass-Box Intelligence & Workspace Remediation

**Status**: ready-for-agent  
**Context**: FinPilot AI — Agentic Financial Decision Intelligence System  
**Glossary Reference**: `GLOSSARY.md`  
**ADR Reference**: `docs/adr/0007-glass-box-transparency-architecture.md`, `ADR 4`  

---

## Problem Statement

Following the initial implementation of the Glass-Box Financial Intelligence architecture, a two-axis code review uncovered critical specification gaps and standards compliance defects. 

Specifically:
1. The Causal Ripple Directed Acyclic Graph (DAG) stops at sector-level impacts and fails to connect shockwaves directly into the user's specific portfolio holdings, leaving the primary user story for personal risk assessment unfulfilled.
2. The desktop workspace employs a fixed-position drawer overlay rather than transforming into a true side-by-side 2-column split canvas, obscuring conversational messages when the visual artifact is active.
3. The real-time execution stepper uses ungrounded synthetic timing delays and abruptly unmounts upon completion instead of collapsing into a persistent summary pill.
4. The confidence scoring algorithm omits spec-mandated penalties for default tax regimes and missing liquidity runways, fails to integrate model self-assessment, and misconfigures score boundaries (`[45, 97]` instead of `[30, 98]`).
5. The artifact component introduces inline global styling (`<style jsx global>`), violating the repository's CSS custom property design system architecture.
6. Tool summarization and confidence calculation rely on scattered switch cascades and primitive string matching, creating maintenance friction.

---

## Solution

Remediate all standards violations and specification gaps across the Glass-Box transparency layer. 

The remediation will:
- Establish a single source of truth for tool metadata, eliminating sequential switch cascades and primitive obsession.
- Migrate responsive artifact layout styles to the global CSS custom property design system.
- Implement an authentic 2-column desktop split grid (`1fr 1fr`) that keeps the conversational stream fully readable while rendering high-dimensional visual artifacts, preserving strict 100vh viewport locking.
- Extend the Causal Ripple DAG to link sector nodes down to individual user portfolio holdings, visually animating shock propagation from macroeconomic root causes to personal asset impacts.
- Align the dual-metric confidence heuristic with exact spec scoring rules (including tax and cash liquidity deductions) and correct `[30, 98]` boundary clamping.
- Connect the live execution stepper to genuine agent processing phases and transition smoothly into a collapsed summary pill upon completion.

---

## User Stories

1. As a retail investor, I want the Causal Ripple Map to display my actual portfolio holdings as child nodes under their corresponding sectors, so that I can see exactly which of my assets are exposed to macroeconomic shocks.
2. As a retail investor, I want to see the animated shockwave pulse travel from the macro shock node through intermediate sectors directly into my holdings, so that the direction and magnitude of risk exposure are immediately intuitive.
3. As a retail investor, I want to click any holding node in the Causal Ripple Map to inspect its individual estimated return impact and sector sensitivity elasticity, so that I can make informed hedging decisions.
4. As a desktop user, I want the workspace to transform into a true side-by-side 50/50 two-column layout when an artifact opens, so that the interactive canvas does not obscure or cover my conversation.
5. As a desktop user, I want the conversation stream and the artifact canvas to scroll independently within their respective columns, so that the overall browser window never scrolls.
6. As a desktop user, I want the chat input bar to remain pinned to the bottom of the conversational column, so that I can ask follow-up questions while examining the visual artifact.
7. As a mobile user, I want the visual artifact to open as a smooth bottom sheet modal with gesture dismissal, so that mobile viewing remains fluid without horizontal clipping.
8. As a retail investor, I want the real-time execution stepper to reflect actual agent lifecycle milestones (evaluating holdings, executing simulations, synthesizing response) rather than artificial timers.
9. As a retail investor, I want the execution stepper to collapse smoothly into a compact summary pill once processing completes, so that it leaves a clean audit trail without visual clutter.
10. As a retail investor, I want the confidence meter to apply transparent point deductions when default tax regimes (-15 pts) or missing cash emergency runways (-10 pts) are present, so that I understand why certainty is penalized.
11. As a retail investor, I want the confidence score to reflect a calibrated percentage between 30% and 98%, so that low-data scenarios receive realistic preliminary ratings rather than inflated minimum scores.
12. As a retail investor, I want to hover over the confidence badge to see the exact positive factors and negative deductions that generated the score.
13. As an academic examiner, I want to audit the mathematical consistency between the personal portfolio database holdings and the rendered leaf nodes in the Causal Ripple DAG.
14. As an academic examiner, I want all styling to strictly follow the centralized design token system, ensuring visual stability and eliminating hydration glitches.

---

## Implementation Decisions

### 1. Tool Metadata Registry & Single Source of Truth
- Consolidate tool display titles, icons, categories, action summaries, and confidence weight contributions into a centralized tool descriptor registry.
- Replace repeated `if (toolName === ...)` switch cascades in the orchestrator with direct lookups against this descriptor registry.
- Standardize tool identifiers as typed constants to eliminate mixed-casing primitive obsession.

### 2. Styling System Harmonization
- Remove all `<style jsx global>` tags from the artifact component.
- Move all artifact panel dimensions, split-screen transitions, and responsive sheet rules into `app/globals.css` using existing CSS custom properties (`--bg-surface`, `--border-subtle`, `--radius-md`).

### 3. Desktop 2-Column Split Viewport Architecture
- When an artifact is active on screens with viewport width ≥ 1024px:
  - The workspace container transitions to a CSS grid with two equal columns: `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);`.
  - The left column houses the message stream and pinned input dock; the right column houses the interactive artifact canvas.
  - The entire window preserves `overflow: hidden` and `height: 100vh` adherence, with internal scroll containment.
- On screens < 1024px, the artifact mounts as an animated bottom sheet modal with drag-down dismissal.

### 4. Causal Ripple Graph Topology Extension
- The Causal Ripple Simulator will accept user portfolio holdings and map eligible holdings into leaf nodes under matching sector categories (e.g., Banking, Auto, Energy, Tech).
- The DAG data payload will include:
  - Macro root shock node
  - Sector transition nodes with elasticity weights
  - User holding leaf nodes with individual asset impact calculations
  - Directed edge definitions connecting Macro → Sector → Holding
- The SVG graph renderer will lay out holding nodes with distinct leaf iconography, impact badges, and node click detail popovers.

### 5. Dual-Metric Confidence Heuristic Alignment
- Implement exact spec scoring weights:
  - Base starting score: 40 points
  - Live portfolio holdings loaded: +20 points
  - Financial health profile loaded: +20 points
  - Active goal parameters loaded: +15 points
  - Causal Monte Carlo simulation executed (≥ 1,000 runs): +20 points
  - Deterministic financial calculation executed: +10 points
  - Default tax regime or bracket applied: -15 points deduction
  - Missing cash balance or emergency runway: -10 points deduction
  - Parameter assumption keywords detected: -6 points deduction
- Score strictly clamped between `30%` and `98%`.
- Classification tiers:
  - `High`: ≥ 80%
  - `Moderate`: 65% – 79%
  - `Preliminary`: 30% – 64%

### 6. Execution Stepper Lifecycle State Machine
- Refactor the execution stepper to accept explicit lifecycle phases:
  - `idle`: Unmounted
  - `processing`: Active animated stepper cycling through active operational phases
  - `completed`: Smooth collapse into a compact summary tag showing execution time and tool count

---

## Testing Decisions

### What Makes a Good Test
- Tests must verify external behavioral contracts, data boundaries, and responsive layouts rather than internal component implementation details.
- Calculations (confidence score math, DAG elasticity propagation, holding shock distributions) must be verified with exact arithmetic checks.

### Modules to Test
1. **Confidence Heuristic Engine**:
   - Verify that missing profile data or default tax deductions lower the score predictably.
   - Verify boundary clamping enforces `[30, 98]` under extreme edge conditions.
2. **Causal Graph Holding Linkage**:
   - Verify that simulated macro shocks correctly produce holding leaf nodes connected to parent sectors.
3. **Responsive Split Viewport**:
   - Verify that desktop layouts transition to 2-column grid without window scroll leakage (`window.scrollY === 0`).
4. **Execution Stepper State Transition**:
   - Verify proper transition from active processing to completed collapsed state.

### Prior Art
- Unit and type safety suite: `scripts/test-type-safety.js`
- End-to-end agentic execution suite: `scripts/test-agent-execution.js`

---

## Out of Scope
- Custom user-authored DAG node creation or arbitrary edge editing.
- Live brokerage API order execution.
- Multi-user authentication migration (single-user `master_user` remains invariant).

---

## Further Notes
- Strictly preserves the Anti-"AI Slop" vector iconography invariant and the 100vh viewport-locked conversational layout rule codified in `.agents/AGENTS.md`.
