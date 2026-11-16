# 01: Slash Command Skills Palette with Antigravity-Style Hover Cards

**What to build:**
Build an interactive slash-command autocomplete menu (`/`) in the Conversational Workspace (`/dashboard/workspace`). When the user types `/`, a floating palette docks above the input bar showing available research skills. Typing filters skills in real-time. Hovering or navigating over a skill displays an Antigravity-style floating card showing its icon, title, category, and multi-line operational explanation. Selecting a skill inserts its template into the input bar.

**Blocked by:** None (can start immediately).

**Status:** completed

- [x] Create `src/engine/researchSkillsRegistry.js` defining the 6 high-value research skills with titles, descriptions, icons, categories, and guided prompt templates.
- [x] Implement floating slash menu popup in `app/dashboard/workspace/page.jsx` triggered when the user types `/`.
- [x] Implement real-time search filtering as the user types after `/`.
- [x] Implement Antigravity-style floating hover/focus preview card (`.ws-slash-card`) displaying full description and guidance.
- [x] Implement keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`) and click-to-select behavior.
