# Specification: Glass-Box Financial Intelligence & Hybrid Artifact Workspace

**Status**: ready-for-agent  
**Context**: FinPilot AI — Agentic Financial Decision Intelligence System  
**Glossary Reference**: `GLOSSARY.md`  
**ADR Reference**: `docs/adr/0007-glass-box-transparency-architecture.md`  

---

## Problem Statement

Retail investors and academic evaluators hesitate to rely on generative AI for financial decisions because existing platforms operate as opaque "black boxes." When retail users receive financial projections or recommendations, they cannot inspect where the underlying numbers came from, which tools performed the arithmetic, whether macroeconomic assumptions were validated, or how reliable the advice is. Furthermore, academic examiners penalize financial AI projects for lacking novelty and failing to justify user trust when the system appears identical to conventional chatbots.

---

## Solution

FinPilot transforms from an opaque conversational assistant into a **Glass-Box Financial Intelligence** system. Every analysis reveals its inner reasoning loop, tool execution states, and data provenance directly inside the AI Workspace. 

The system pairs **Active Trust** (Cursor-style real-time step execution badges and a composite confidence score) with **Passive Trust** (a Claude-style collapsible reasoning trace and Perplexity-style inline numbered provenance citations). For high-dimensional macroeconomic reasoning, the system generates an interactive **Causal Ripple Map**—an animated Directed Acyclic Graph (DAG) visualizing shock propagation through market sectors into user holdings—rendered in a responsive **Hybrid Interactive Artifact Panel** (50/50 split canvas on desktop, bottom sheet on mobile). Secondary showcase modules (Goals, Portfolio, Financial Health) are explicitly demarcated as preview prototypes, ensuring academic scrutiny focuses strictly on the AI Workspace.

---

## User Stories

1. As a retail investor, I want to see real-time tool execution badges as the AI processes my query, so that I know the system is actively consulting live databases and computational models rather than generating arbitrary text.
2. As a retail investor, I want to see a collapsible reasoning trace block on every AI response, so that I can inspect the intermediate deliberation steps and hypotheses without cluttering my reading view.
3. As a retail investor, I want to see the exact execution duration and number of tools invoked in the collapsed trace summary, so that I have immediate visibility into the analytical depth of the response.
4. As a retail investor, I want inline numbered citation pills (e.g., `[1]`, `[2]`) attached to key financial figures, so that I can verify the authoritative origin of every number.
5. As a retail investor, I want to hover over or tap any citation pill to view an interactive card showing the underlying tool name, raw output values, and timestamps, so that I do not have to leave my conversational context to audit the facts.
6. As a retail investor, I want to see an overall confidence indicator on every financial report, so that I understand whether the advice is based on verified personal data or generic assumptions.
7. As a retail investor, I want to see an explanation breakdown of the confidence score, so that I know what additional data I could provide to improve calculation certainty.
8. As a retail investor, I want to view an interactive Causal Ripple Map when macroeconomic events occur, so that I can understand multi-hop cause-and-effect relationships rather than simple surface-level correlations.
9. As a retail investor, I want the Causal Ripple Map to visually animate the shockwave traveling from macroeconomic root nodes (e.g., crude oil, repo rate) to affected market sectors and finally into my specific portfolio holdings, so that the risk exposure feels tangible and intuitive.
10. As a desktop user, I want the Causal Ripple Map and complex financial models to render in a persistent 50/50 split canvas on the right side of my screen, so that I can cross-reference the visual DAG alongside the conversational explanation.
11. As a desktop user, I want to close or reopen the Interactive Artifact Panel at any time, so that I can reclaim full conversational screen real estate when desired.
12. As a mobile user, I want the Interactive Artifact Panel to slide up smoothly as an Apple-style bottom sheet, so that complex financial DAGs remain fully legible and touch-friendly on 360px viewport devices without window scroll drift.
13. As a retail investor, I want to interact with nodes in the Causal Ripple Map to inspect specific sector elasticity weights and Monte Carlo confidence intervals, so that I can drill into specific sector sensitivities.
14. As an academic examiner, I want to review the complete audit trail of data sources, tool invocations, and simulation parameters, so that I can verify the mathematical rigor and empirical validity of the system.
15. As an academic examiner, I want secondary pages (Goals, Portfolio, Financial Health) to clearly display "Preview • Future Scope" badges and academic disclaimers, so that evaluation criteria remain focused on the novel AI Workspace decision engine.
16. As a retail investor, I want historical chat sessions to preserve full execution traces, citations, and artifacts when reloaded, so that past financial audits remain verifiable over time.

---

## Implementation Decisions

### 1. Data Contract & Execution Envelope Expansion
- The orchestrator service will intercept the full message sequence of the agentic loop, preserving intermediate tool messages and assistant deliberation.
- The chat response and session storage envelope will expand from simple text to include:
  - `toolsUsed`: Array of tool execution records with tool names, input arguments, execution status, and human-readable action summaries.
  - `sources`: Deterministically indexed manifest of tool outputs (`id`, `title`, `tool`, `data`, `timestamp`) matching the `[1]`, `[2]` citation markers.
  - `reasoningTrace`: Step-by-step log of model hypotheses, tool selection rationales, and intermediate calculation summaries, accompanied by timing metadata.
  - `confidence`: Composite reliability object containing a percentage score, tier classification (`High`, `Moderate`, `Preliminary`), data sufficiency deductions, and a natural language confidence summary.
  - `artifact`: Optional high-dimensional visualization payload (e.g. Causal Ripple DAG data) triggering the side canvas.

### 2. Dual-Metric Confidence Heuristic
- Base score computed via deterministic data sufficiency rules:
  - Valid portfolio holdings loaded: +20 points
  - Live financial health profile loaded: +20 points
  - Real goal parameters loaded: +15 points
  - PCRE Monte Carlo simulation executed (≥ 1,000 runs): +20 points
  - Default/assumed tax regime or bracket applied: -15 points
  - Missing cash balance or emergency runway: -10 points
- Final score blended with model uncertainty self-assessment and capped between 30% and 98%.

### 3. Frontend Trust Layer Components
- **Cursor-style Execution Stepper**: Real-time animated status chips showing active tool execution phases during processing, transitioning to a collapsed summary upon completion.
- **Claude-style Collapsible Reasoning Trace**: Styled container with subtle border and toggle header (`Deliberated for X.Xs — Y tools invoked`), expanding into a clean chronological step list.
- **Perplexity-style Citation Badges**: Custom React Markdown renderer replacing `[N]` text patterns with interactive citation pills with popover cards showing raw tool facts.
- **Confidence Meter Badge**: Visual tag in the message header indicating confidence level with an info tooltip explaining data completeness.

### 4. Hybrid Viewport & Causal Ripple Map
- **Layout Split**: Viewport transforms to a 2-column grid on desktop (`1024px+`) when an artifact is active: 50% conversational stream, 50% artifact canvas.
- **Mobile Responsive Drawer**: Viewport below `1024px` renders the artifact as an animated bottom sheet modal with smooth gesture dismissal.
- **Causal Ripple DAG Renderer**: Pure SVG/CSS animated graph displaying the 12-node topology, directed edges with flow animations, node status coloring (shock origin in amber, positive impact in emerald, negative impact in crimson), and user holding links.

### 5. Academic Scoping & Defense Banners
- Subtle header pills (`Preview • Future Scope`) and academic footnotes added to Goals, Portfolio, and Health views, cross-referencing thesis chapter sections to preemptively resolve evaluation questions.

---

## Testing Decisions

### What Makes a Good Test
- Tests must verify external behavioral contracts, data schemas, and UI rendering rather than internal framework implementations.
- Zero mock tests for mathematical formulas: calculations (EMI, tax, PCRE DAG, Monte Carlo) must produce mathematically verifiable results.

### Modules to Test
1. **Agentic Data Extraction & Envelope Contract**:
   - Verify that running a multi-tool query produces valid `toolsUsed`, indexed `sources`, chronological `reasoningTrace`, and bounded `confidence` properties.
2. **Citation Injection & Normalization**:
   - Verify that tool outputs map cleanly to citation indices without missing identifiers or malformed brackets.
3. **Causal Graph Propagation Contract**:
   - Verify that the Causal Ripple Simulator emits complete graph topological data (shock node, affected sectors, confidence intervals, edge connections) compatible with the artifact renderer.
4. **Interactive Viewport Contract**:
   - Verify that desktop and mobile viewport containers preserve 100vh locking without window-level scroll leakage when the artifact panel is toggled.

### Prior Art
- Existing automated test suites: `scripts/test-type-safety.js` (64/64 tests passing) and `scripts/test-agent-execution.js` (end-to-end LangGraph execution).

---

## Out of Scope
- Direct broker order routing or automated SEBI trading execution (SEBI advisory boundary).
- Live bank account aggregator API credentials (simulated via local master user cash ledger).
- Arbitrary custom user-drawn DAG authoring (causal graph topology is pre-calibrated to 12 macro/sector nodes).

---

## Further Notes
- Adheres strictly to the Anti-"AI Slop" vector iconography invariant and the 100vh viewport-locked conversational layout invariant codified in `.agents/AGENTS.md`.
