# 01: Predefined Research Prompt Chips & Dispatch

**What to build:**
Upgrade the suggestion chips pinned above the chat bar in the Conversational Workspace (`/dashboard/workspace`) from elementary math queries to high-conviction financial research and stress-test scenarios. Clicking a chip immediately populates and dispatches the query into the live LangGraph execution pipeline, triggering multi-tool orchestration, causal shock analysis, or tax optimization.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Replace basic arithmetic chips with five decision-grade research prompts (Loan Prepayment vs SIP, RBI 50 bps + Crude 15% shock, Finance Act 2024 tax optimization, FIRE retirement stress-test, 6-month zero-income liquidity runway).
- [ ] Verify that clicking each chip triggers immediate message transmission into `handleSend()`.
- [ ] Maintain responsive horizontal scroll container with smooth touch scrolling and rounded vector pill styling.
- [ ] Confirm no layout shifts or viewport leaks violate the strict 100vh workspace lock.
