# 01: Glass-Box Execution Envelope (Trace, Grounding & Citations)

**What to build:**
End-to-end data extraction and rendering of verified facts. The LangGraph agent loop intercepts intermediate `ToolMessage` outputs and deliberation, collects an indexed `sources` manifest (`[1]`, `[2]`), computes a composite confidence score, persists this in the session history, and renders interactive Perplexity-style citation pills with hoverable data popovers in the chat bubble.

**Blocked by:** None (can start immediately)

**Status:** completed

- [x] `src/engine/langGraphOrchestrator.js` extracts intermediate tool outputs, execution logs, and deliberation steps from `result.messages`
- [x] Implement dual-metric confidence calculation (rule-based data completeness + model self-evaluation)
- [x] System prompt instructs Gemini to use `[1]`, `[2]` citation markers for tool-derived numbers
- [x] `app/api/chat/route.js` and `sessionRepository.js` preserve `sources`, `reasoningTrace`, and `confidence` in the response and database
- [x] `app/dashboard/workspace/page.jsx` renders Perplexity-style citation pills that show underlying tool facts on hover
