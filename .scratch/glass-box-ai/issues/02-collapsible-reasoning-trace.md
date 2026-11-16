# 02: Collapsible Reasoning Trace & Active Execution Stepper

**What to build:**
The dynamic visual trust layer in `Workspace`. During query execution, an animated Cursor-style stepper displays real-time progression through tool states (`🔍 Reading live portfolio... ⏳` → `✅`). On completed messages, a Claude-style collapsible header (`⚡ Deliberated for 2.4s — 3 tools invoked [Expand Trace]`) lets users expand and audit the chronological reasoning steps, hypotheses, and execution timings.

**Blocked by:** 01-glass-box-envelope.md

**Status:** completed

- [x] Build Cursor-style animated execution stepper for active processing states in `Workspace`
- [x] Build Claude-style collapsible reasoning trace container (`TrustTrace.jsx`) with deliberation duration and tool counts
- [x] Render step-by-step reasoning chronology with intermediate agent thoughts and tool interactions
- [x] Display composite confidence meter badge on AI message headers with breakdown tooltip
