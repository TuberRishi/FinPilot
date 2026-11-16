# Glass-Box Transparency and Hybrid Artifact Architecture

## Context
Standard consumer financial assistants (Zerodha Nudge, Groww GR-1, Cleo AI, Copilot Money) operate as black boxes or external wrappers, concealing internal deliberation, tool selections, and source provenance. Retail investors and academic examiners distrust generative AI in financial decision-making due to ungrounded hallucinations, lack of mathematical auditability, and hidden calculation logic.

## Decision
FinPilot adopts a **Glass-Box Financial Intelligence** architecture featuring:
1. **Full Trace Preservation**: LangGraph orchestrator captures intermediate `ToolMessage` outputs and deliberation steps, returning a structured execution timeline rather than raw strings.
2. **Dual-Tier Trust Layer**:
   - *Active Trust*: Composite confidence heuristic (deterministic data completeness rules + model self-evaluation) and Cursor-style tool execution status badges.
   - *Passive Trust*: Collapsible Claude-style reasoning trace and Perplexity-style inline provenance citations (`[1]`, `[2]`) linked to verified database holdings, statutory tax slabs, and Monte Carlo outputs.
3. **Hybrid Workspace Viewport**:
   - Conversational stream remains inline-first and mobile-responsive.
   - Complex outputs (PCRE Causal Ripple Maps, multi-horizon scenario models) emit an interactive trigger that opens a persistent right-side Interactive Artifact Panel.
4. **Interactive Causal Ripple Map**:
   - PCRE simulations render as an animated SVG/Canvas DAG showing multi-hop shock propagation from macroeconomic root nodes to user portfolio holdings.
5. **Showcase Scoping**:
   - Standalone dashboard tabs (Portfolio, Goals, Financial Wellness) receive explicit "Preview / Future Scope" metadata tags, concentrating evaluative focus strictly onto the AI Workspace.

## Consequences
- Elevates FinPilot above all Indian and global retail fintech platforms in academic novelty and mathematical explainability.
- Requires updating the chat response envelope and session storage schema to preserve tool outputs, citations, and confidence metrics.
- Unlocks a concrete 3-minute viva defense demonstration centered on a macro shock ripple simulation.
