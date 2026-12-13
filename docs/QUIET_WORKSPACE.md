# Quiet workspace refinement — 13 December 2026

Reference: FINORA-Living-World main `138b0054ef597cd30f2cf9dc495edbdc45f4e00d`; Growing Together base `7c45f758f22d8a39c9aa62b644a60b0294f2896b`. The FINORA command palette, categorized settings and dedicated AI composer are the interaction references, not its financial logic.

## Changes
- Search: ranked local results, grouped quick destinations, contextual question drafts, and fixed non-scrolling mode controls. Search never sends a request. Existing privacy, keyboard and routing rules stay in force.
- Ask Lumi: dedicated welcome and prompt cards, scrolling conversation, persistent composer, explicit new conversation, collapsed reflections and wins. Existing assistant server contracts remain unchanged; no additional family record fields are sent. No autonomous writes.
- Settings: a category landing page, zero opened settings panels by default; existing direct links and settings forms remain. Family Guide no longer repeats Together preferences.
- Together: natural card heights, less visually dominant reminder panel, preserved Daily Oxygen orbit, records, actions and charts.
- Existing Black Starlight default, optional companion, device preferences and shared settings are preserved.

## Acceptance
Run npm test and browser-shell tests across phone and desktop, including keyboard navigation, settings back navigation, search clipping, assistant composer visibility, AI off, privacy mode and reduced motion. Verify the deployed Apps Script app independently before calling it production-ready. The first pass changes shared interaction surfaces rather than rewriting all six domain views; examine each domain with real usage and synthetic data before further redesign.
