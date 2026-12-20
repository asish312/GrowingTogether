# GrowingTogether — Living TODO & Ecosystem Roadmap

> **START HERE (Fresh Session Handoff — no chat history needed)**
> - **Current work on `main`** · [Phase 1.6 — Living Relationships](#living-relationships) · [Phase 1.5 — Living Human Threads](#living-human-threads). This is the shared progress log for GrowingTogether and YUTORI.
> - **Release checks** · Use separate parent and child accounts on a private staging copy. The public demo uses fictional records. A push does not deploy the private Apps Script app.
> - **Verify locally (no `node_modules` needed):** `node scripts/build-demo.mjs && node scripts/validate.mjs && node tests/journal.test.cjs && node tests/companion.test.js && node tests/public-demo.test.mjs`
> - **Do NOT:** touch `FINORA-Living-World` (frozen `v1.0.0` behind Gate 0), add cartoons/scores/rankings/death dates, break `child` isolation (`Journal.html` must never reference `app-frame`, `living-universe`, `getInitialAppData`, or `askCompanionAdvisor`), or hardcode URLs/workbook IDs.

**Product:** Growing Together — A Journey of Care, Discovery & Possibilities  
**Role in YUTORI Ecosystem:** **WHY** — how well we should live, care for family, preserve shared moments, and remember how precious limited time is.  
**Last updated:** 2026-12-20

Read this alongside [FAMILY_UNIVERSE_EXPERIENCE.md](docs/FAMILY_UNIVERSE_EXPERIENCE.md), [QUIET_WORKSPACE.md](docs/QUIET_WORKSPACE.md), and [YUTORI/docs/WORLDS.md](../YUTORI/docs/WORLDS.md).

## Non-negotiable boundaries
- Google Sheets stays the sole source of truth. Preserve schema, screen registry, formula protection, authorization, and opt-in AI gates.
- Strict parent vs. child privacy separation: child accounts see only authorized `Shared_Moments` and never receive `FINORA` financial signals or adult `YUTORI` habits.
- No child rankings, guilt-inducing streaks, medical interpretation by AI, fabricated memories, or morbid death-date countdowns.
- Pure procedural visuals only — calm, minimal, clutter-free, optional motion (`prefers-reduced-motion` respected).

---

## Phase 1 — "Life Threads" Constellation Visualization (New Flagship Direction)

Inspired by parallel rising light-threads in cosmic time — **rebuilt procedurally** so every person logged in can appreciate how limited and interconnected our time together is, and choose gratitude, kindness, and presence while we have the light.

- [x] **Configuration-driven relationship registry** (no hardcoded family tree or gender/structure assumptions):
  - Implemented inside `<life-threads>` (`src/Journal.html`): add/remove/restore any circle member (`label`, `role`, `startYear`, optional `memoryYear` adult-only, protected `You` thread). Stored in `localStorage` (`GT_DEMO_STORAGE` in public demo; no unrequested Sheet writes).
  - Works equally well for a single person, a couple, or a multi-generation family.
- [x] **Full-screen ambient `Life Threads` sky + 1-click Zen overlay** (upgraded inside `src/Journal.html`):
  - Single-loop fixed ambient `<canvas id="gt-life-threads-sky">` glows softly behind the whole app (`opacity: 0.42`, no competing labels).
  - Compact `Life Threads sky → Full screen` strip inside `Our moments` opens a `100vw × 100vh` Zen overlay (`z-index: 9998/9999`, solid cosmic backdrop, `Close · Esc`, `Replay`, scrubber, adult-only `Configure`, zero ghosting).
  - Verified live `0` console errors across ambient strip, parent/child toggle, and fullscreen mode (`companion`, `journal`, `public-demo`, `validate`, `build-demo` all passing).
- [x] **Ethical & child-safety guardrails (verified live):**
  - **Zero** predicted/estimated death dates or fake remaining lifespans.
  - `Try child view` hides `Configure threads`, hides `memoryYear` input, suppresses concluded/mortality framing, and switches to warm child-safe caption (`"Growing side by side — every shared moment shines along our threads."`).
- [x] **Interactive memory stars & thread hover tooltips (verified live `0` console errors):**
  - Hovering any thread displays its tooltip (`Name · Role (startYear – memoryYear/present)`).
  - Clicking a glowing cyan `Shared_Moments` star opens the `Shared moments · YEAR` popover with that year's real entries (live memory array only — never duplicated into storage/URLs).
  - Solid `#02040a` fullscreen backdrop (`z-index: 9998/9999`) verified zero ghost text behind threads.
- [x] **Universal row editing, workbook link, first-run member choice & clearer ambient sky:**
  - `openInlineEdit()` now synthesizes typed update forms (date/textarea/text) for **every writable sheet tab** — including `IMMUNISATION_SCHEDULE` dates/status/brand/notes — even without a dedicated `APP CONFIG` `UPDATE` form row (formulas and locked `🔒` columns remain protected by `DataService.gs:updateSourceRecord_`).
  - `Code.gs:getInitialAppData` now returns safe parent-only `spreadsheetUrl` with an **`Open Google Sheet ↗`** button in **Settings → App**.
  - Added non-blocking first-time *"Who is using this device?"* banner (`gt.memberChosen.v1`) on `Together` — asks once, remembers selection (`Mom`, `Dad`, `Grandparent`, `Child`).
  - Boosted ambient `Life Threads` background visibility (`opacity: 0.78`, richer golden halo & starlight stroke alpha).
- [x] **Scalable Multi-Family `FAMILY_MEMBERS` Sheet Registry (Step A — backend + UI + privacy tests):**
  - Added backward-compatible `FAMILY_MEMBERS` reader/writer/soft-archive inside `src/FamilyJournal.gs` (`member_id`, `display_name`, `role`, `joined_year`, `memory_year`, `thread_color`, `can_see_yutori`, `can_see_finora`, `active`). Authorization stays strictly in Script Properties (`ALLOWED_USERS` / `FAMILY_*_USERS`).
  - Auto-creates tab cleanly on first explicit parent write; returns `{ configured: false, members: [] }` when absent (zero breakage on existing workbooks).
  - Enforces strict child isolation: `child` throws on `saveFamilyMember` / `archiveFamilyMember`, and `readFamilyMembers` strips `memory_year`, `can_see_yutori`, and `can_see_finora`. `can_see_finora` is forced `false` for `child` rows even if passed by caller.
  - Wired `<life-threads>` (`src/Journal.html`) to sync directly with `FAMILY_MEMBERS` (plus custom hex `thread_color` support) while keeping seamless `localStorage` fallback in demo/unconfigured mode.
  - Verified with automated tests in `tests/journal.test.cjs` + `companion.test.js` + `public-demo.test.mjs` + `validate.mjs` + `build-demo.mjs` (`EXIT=0`).
- [x] **One Family Home Unified `+ Log` Drawer (Step B — role-scoped + all tabs + ecosystem links):**
  - Upgraded `openQuickAdd()` inside `src/JavaScript.html` so **`+ Add`** becomes a unified role-scoped **Family Log** drawer: current screen's forms first, collapsible **`All family logs (N more)`** across every configured `APP CONFIG` tab, and adult-only **One Family Home** footer (`✦ Life Threads`, `Switch view`, `Open Sheet ↗`, and HTTPS-validated `YUTORI ↗` / `FINORA ↗` links read strictly from `#living-universe[data-links]`, never hardcoded).
  - Strictly child-safe: `child` view filters forms via `isChildSafeForm()` (blocks financial/medical/vaccine/config forms) and hides external world links and spreadsheet shortcuts.
- [x] **Owner-Only Family Life Pulse Publisher (Step C):**
  - Added `worldPulse_(world, collect)` in `src/Security.gs` (gated strictly by `WORLD_SYNC_EMAIL`) and wired `worldPulse_('family', () => ({ careDueSoon }))` in `src/DataService.gs` using verified `immOverdue` / `immSummary` (zero child names, notes, or medical details).
  - Verified with automated unit tests in `tests/companion.test.js` (`testOneFamilyHomeLogDrawerAndPulse`) alongside `journal.test.cjs`, `public-demo.test.mjs`, `validate.mjs`, and `build-demo.mjs` (`EXIT=0`).
- [x] **Per-member `Life Threads` color picker (`src/Journal.html`):**
  - Added `<input id="in-color" type="color">` inside `Configure → Add` so every person can choose a distinct hex thread color stored in `FAMILY_MEMBERS` (or `localStorage` fallback). Verified live (`"Aunt Mira"` `#f59e0b`, `0` console errors).
- [x] **Ambient background readability & mobile nav polish (`81eb4af`):**
  - Calmed ambient `Life Threads` sky behind cards (`opacity: 0.22`, `alphaScale: 0.42`, radial edge mask), kept full vivid brightness + instant opaque `#02040a` backdrop in **Full screen**, solidified dark card surfaces (`rgba(10, 16, 30, 0.88)` / `starlight: 0.90`), suppressed overlapping 2D aurora ribbons when WebGL2 is active, fixed preview `Source` link contrast, and stopped `"Possibilities"` from wrapping in the mobile bottom bar. Verified live at `430×900` (`0` console errors).
- [ ] **Remaining Multi-Family Milestones:**
  - Verify live parent/child Google accounts on private staging workbook and confirm `FAMILY_MEMBERS` tab creation & sync.

<a id="living-relationships"></a>
## Phase 1.6 — Living Relationships

**2026-12-20 · 6 of 6 features implemented · Public demo deployed · Private rollout pending** · [Fictional demo](https://asish312.github.io/GrowingTogether/)

- [x] **Thread Perspective** · Tap a head or select a person in Explore. Other threads fade. A dated list leads to the actual entries on the selected thread.
- [x] **Memory Constellation** · Choose a second person under “With” or tap their head after View sky. Only events linked to both people draw a bridge. Tap the gold midpoint to revisit a year. All threads clears the selection. Only loaded journal pages are included.
- [x] **Life chapters** · Parents can create, rename or archive shared date ranges. Show in sky opens just those moments. The optional Life_Chapters tab is created on the first explicit save.
- [x] **A day like today** · Find entries with the same calendar date in earlier years using the workbook time zone. Check earlier moments searches another 250 rows on demand.
- [x] **Gratitude lights** · Use Thank someone to leave a shared note for one active member. A gold light appears on their thread. No second participant is inferred.
- [x] **Living seasons** · Explore → Sky follows the local clock and date. Switch hemispheres or return to Classic. This device preference needs no location access.

### Verification

- [x] [Perspective and pair checks](https://github.com/asish312/GrowingTogether/actions/runs/50644173463) passed in Chrome and the demo deployed from [484241c](https://github.com/asish312/GrowingTogether/commit/484241cee4ceafbd137376b3ed9d35fbea361e36). Covered both demo roles, empty pairs, year filtering and return to the full sky.
- [x] [Chapter and anniversary checks](https://github.com/asish312/GrowingTogether/actions/runs/50644505693) passed and [7857261](https://github.com/asish312/GrowingTogether/commit/78572610805da02371f649176c44d3087b61df6b) deployed. Includes both date boundaries, earlier pages, shared ranges and child-safe history.
- [x] [Gratitude and recipient checks](https://github.com/asish312/GrowingTogether/actions/runs/50644863675) passed after the isolated Chrome fixture was served as UTF-8. [f63e8f8](https://github.com/asish312/GrowingTogether/commit/f63e8f88a336e2a6fbc02aa4c8c54079aef35186) and [7985f0e](https://github.com/asish312/GrowingTogether/commit/7985f0e6ffbbf6cb758d5dde2b25e8e93d7693ec) deployed together.
- [x] [All checks and deployment](https://github.com/asish312/GrowingTogether/actions/runs/50644986877) passed for [527c3b7](https://github.com/asish312/GrowingTogether/commit/527c3b7eff5162d934ec8d6414654f68eb3b801c). Chrome checked the rendered canvas colors at a fixed time in both hemispheres and verified Classic mode. The full run includes the Node suites, public build, validation and story shell at 320, 390, 1024 and 1440 px.
- [x] [YUTORI handoff](https://github.com/asish312/YUTORI/commit/c75b88de90a758aab3085686eebc02d4fcefd15c) points to this log. Family notes, chapters and recipient IDs stay in GrowingTogether. No changes to FINORA.
- [ ] On a private staging copy, install the matching frontend and backend together. Use separate parent and child accounts to verify chapter creation, recipient validation, account switching and workbook-local anniversary dates. See [journal setup](docs/FAMILY_JOURNAL.md).
- [ ] On physical phones, verify touch, zoom, reduced motion and long lists in both portrait and landscape before production rollout.

---

<a id="living-human-threads"></a>
## Phase 1.5 — Living Human Threads

**2026-12-20 · All 7 implementation items complete · Public demo deployed · 2 manual checks open**

[Try the fictional demo](https://asish312.github.io/GrowingTogether/) · [Feature commit](https://github.com/asish312/GrowingTogether/commit/10c7ce75187a1194a2ca8320f2f4966f1bc74743) · [Unlinked pulse fix](https://github.com/asish312/GrowingTogether/commit/59fe1eee6cbfc479ecda2fd3aec9a90063a72695) · [YUTORI handoff](https://github.com/asish312/YUTORI/commit/747452165d1455c57f337b69ce7c5a03592d742a)

Open **Our moments → Full screen**. Try a drag across the sky or select a year from **Explore**. For a new bridge, use **Add a moment → Link people or mark a chapter** and choose both people.

GrowingTogether owns the family journal and visualization. YUTORI links here for progress and continues to receive only the existing consented signals. FINORA stays frozen. [Usage and workbook compatibility](docs/FAMILY_JOURNAL.md#living-human-threads).

### What changed

- [x] **Fullscreen layout** uses the visible viewport, safe-area insets and measured header and footer space. The title and fictional sample notice have room to wrap. Configure scrolls independently.
- [x] **Motion** includes five optional temperaments, role defaults, orbiting sparks, warm lanterns, friend drift, adult-only resting lights and hover dust. Tap or sweep to pluck a string. Motion follows both device and app preferences. No audio was added.
- [x] **Real connections** use an explicitly chosen pair of active members on a shared moment. One arc per pair per year. Unlinked history remains visible without guessing who participated. Earlier pages join the sky as they load.
- [x] **Arrival and recovery** use an expanding wave on joining and a warm pulse on confirmed attempts, comebacks, restarts and wins. Replay follows recorded years. Quiet years stay soft. Without a personal thread, unlinked pulses stay on the shared star so no one is credited by position.
- [x] **Optional chapters** add joy sparks and gold lesson loops. The shared note remains shared. Only parents can write and receive lesson marks and takeaways. Child accounts keep the playful interactions.
- [x] **Explore** opens a year or person by keyboard or touch. A head tap shows the latest applicable entry in the loaded pages. No synthetic memories, scores or inferred outcomes.
- [x] **Storage** accepts both legacy sheet layouts. Only an explicit annotated save extends Shared_Moments with F–I. A custom temperament adds J to FAMILY_MEMBERS. The registry is excluded from dashboard sources. The public adapter keeps demo edits in memory.

### Verification and handoff

- [x] Checked the assembled inline scripts and ran companion and journal assertions in a V8 harness. Added regression cases for old clients, header changes, invalid pairs, archived people, formula input, retries and child redaction.
- [x] [GitHub Actions](https://github.com/asish312/GrowingTogether/actions/runs/50641212643) passed the companion, journal and public adapter suites, validation, demo build, Chrome tests and GitHub Pages deployment. The story shell ran at 320, 390, 1024 and 1440 px. The 320 px thread test covered the heading, reduced motion, saved temperament, journal form, bridges, lesson privacy, child switch, drag and the unlinked pulse.
- [ ] Verify on a private staging workbook with separate parent and child accounts. Check the optional columns, parent-only takeaway, a retry and the existing owner-only bridge. Leave production untouched until verified.
- [ ] Check pinch zoom, notches, touch targets, reduced motion and sustained frame pacing on physical phones.

---

## Phase 2 — Ecosystem Connection & Visual Upgrade
- [x] Upgraded `src/Galaxy.html` with pure-procedural WebGL2 volumetric FBM nebula (`MODE_COLS` per background, 0.42× offscreen pass throttled inside single `draw()` loop, context-loss safe, cleaned up on `destroy()`, seamless 2D fallback for older browsers/tests).
- [x] Extended the optional **owner-only** `UniverseSky` bridge emission (`memoryDates[]` + privacy-safe `careDueSoon: boolean` — **zero** child names, notes, or medical text) in `src/Security.gs` + `src/DataService.gs` (`86068e7`).
- [x] Added allowlisted `?intent=` deep-link routing (`memories` → `JOURNAL`, `care` → `CARE`, `review`/`future` → `FUTURE`, `explore` → `EXPLORE`, `roadmap` → `ROADMAP`, child-safe restricted) and synced upgraded multi-world **Rewind** SVG timeline (`Habit` / `Memory` / `Win` lanes) into `src/Index.html` (leaving `FINORA` untouched behind Gate 0).
- [ ] Keep `Ask Lumi` / future Gemini assistance optional, evidence-grounded, approval-gated, and supportive of real-world learning and kindness — never replacing human connection.

## Phase 3 — Open Release & Verification Gates (Carried Forward)
- [ ] Verify real parent and child Google accounts on a private staging copy (confirm strict child isolation and owner-only bridge consent).
- [ ] Add full-history Memory Sky filtering and archival once backed by a validated data contract (no fabricated records).
- [ ] Complete keyboard modal focus trapping, focus return, and screen-reader testing across all 6 views.
- [ ] Test actual iOS Safari & desktop Chrome rendering, frame pacing, reduced motion, and battery impact; measure first-content latency before tuning defaults.
- [ ] Keep `npm test`, `npm run validate`, `node scripts/build-demo.mjs`, and `tests/browser-shell.mjs` passing after each phase.
