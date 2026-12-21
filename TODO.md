# GrowingTogether — Now & Next

**Role:** **WHY** — family care, vaccines/checkups, shared moments, and **Family Sky** (`Life Threads` + Guiding Stars).
**Verify locally:** `node scripts/build-demo.mjs && node scripts/validate.mjs && node tests/journal.test.cjs && node tests/companion.test.js && node tests/public-demo.test.mjs`
**Boundaries:** Google Sheets stays source of truth · Strict parent vs. child isolation (children never see `memory_year`, mortality framing, `FINORA`, or adult `YUTORI` habits) · No fake records, rankings, or predicted death dates · Core family circle only (mention friends in moment notes).

## Now (what we have)
- Core family care dashboard (`Immunisation Schedule`, `Growth & Checkups`, `Smart Brief & Best Dates`, `MASTER TIMELINE`, `DOCUMENTS & IDENTITY`, inline `UPDATE` modal + `Open Google Sheet ↗`).
- Pitch-dark **Family Sky** (`src/Journal.html`): flowing silk ribbons for the core family circle, pure 4-point Golden Guiding Stars for remembered loved ones (adults only, no year-axis clutter), clickable ribbons with *Kintsugi* fade-and-return golden mend seam, 3-button moment card (`Child_Guide`-driven), confirmed-save congratulation banner, glowing capsule tags on real logged moments, and legend.
- Sheet-driven `Child_Guide` practices (`src/FamilyJournal.gs`): `readFamilyJournal()` reads columns `C:D` live from the workbook so every button message and congratulation updates from Google Sheets with zero code edits.
- **Our Living Light** on `Together` (`src/JavaScript.html`): real-data lights, Guiding Star canopy with descending blessing motes (strictly hidden for `child`/privacy), `✶ Family Sky` button, and collapsed `How everything connects` guide.
- Instant calm defaults (`lumiArrival: false`, `typewriter: false`, `idleFold: false`), primary sky picker simplified to `Living Galaxy` & `Silent Universe` (extras tucked in disclosure), core-family-only defaults in `Family Sky`.
- Unified role-scoped `+ Add` capture drawer, `FAMILY_MEMBERS` sheet registry + `Shared_Moments` + `Life_Chapters` backend, and owner-only `worldPulse_('family')`.
- Fictional public demo live locally and on GitHub Pages.

## Next (what we will build)
1. **Go live on the real workbook** — initialize `FAMILY_MEMBERS` (core family only, 3–6 people), `Shared_Moments`, and `Child_Guide`; deploy matching `src/` to Apps Script; test parent & child accounts on real devices.
2. **Merge overlapping capture flows into one** — unify `Thumbs-Up Jar`, `Empty Box`, `Daily Oxygen`, and `Focus Notes` into a single `+ Keep a moment` flow (`Gratitude · Memory · Win`).
3. **Simplify navigation (`6 → 4` tabs)** — `Together` · `Care` · `Plan` · `Family Sky` (remove duplicate split between `Memories` and `Journey`).
4. **Consolidate overlapping sky canvases** — keep 1 calm backdrop canvas behind the app + 1 fullscreen `Family Sky`; retire unused `Story of growth` biology slideshow / cell-to-tree loader once approved.
5. **Physical phone & accessibility pass** — touch targets, keyboard modal focus trapping/return, reduced motion, and light/dark contrast.
