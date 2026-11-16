# 03: True Desktop 2-Column Split Grid & Mobile Sheet Transitions

**What to build:**
A responsive workspace layout that transforms into an authentic 50/50 two-column grid on desktop (≥1024px) when a visual artifact is active, keeping the conversational stream completely visible and interactive beside the artifact canvas without window scrolling, while providing a fluid bottom sheet on mobile (<1024px).

**Blocked by:** 01 (Prefactor & Design Token Cleanup)

**Status:** completed

- [x] Refactor `app/dashboard/workspace/page.jsx` so that when `activeArtifact` is open on desktop (≥1024px), the container transitions to `display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);`.
- [x] Ensure the left column maintains independent message scrolling (`.ws-messages`) and pins the action input bar (`.ws-input-bar`) to its bottom edge with zero overlap.
- [x] Ensure the right column renders `ArtifactPanel.jsx` in-place within the grid rather than as a fixed overlay obstructing the chat.
- [x] Preserve Apple-style bottom-sheet modal behavior on mobile (<1024px) with smooth touch drag-down closing.
- [x] Enforce strict 100vh viewport locking (`overflow: hidden`) on both desktop and mobile modes with `window.scrollY === 0`.
