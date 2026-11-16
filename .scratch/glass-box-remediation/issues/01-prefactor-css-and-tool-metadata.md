# 01: Prefactor & Design Token Cleanup (Artifact CSS & Tool Metadata Registry)

**What to build:**
Centralize all artifact styles and responsive sheet layouts into the repository's CSS custom property system, and establish a single source of truth for tool metadata that eliminates scattered switch cascades and primitive string matching.

**Blocked by:** None (can start immediately)

**Status:** completed

- [x] Remove inline `<style jsx global>` from `ArtifactPanel.jsx` and transfer responsive modal/sheet and canvas layout rules into `app/globals.css`.
- [x] Establish `src/engine/toolMetadata.js` defining title, icon, category, action summaries, and confidence weight contributions per tool.
- [x] Replace sequential `if (toolName === ...)` cascades in `langGraphOrchestrator.js` (`extractToolSummary`, `computeConfidence`) with direct lookups against the tool metadata registry.
- [x] Export typed tool constants or enum mappings to resolve primitive obsession across tool callers.
