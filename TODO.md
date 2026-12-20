# GrowingTogether — Living TODO & Ecosystem Roadmap

> **START HERE (Fresh Session Handoff — no chat history needed)**
> - **Branch & sync:** `main` synced with `origin/main` (last code commit `81eb4af`, ideas queued in `b1db0d9`).
> - **Next code task:** Build **Phase 1.5 — "Living Human Threads"** (below): (1) fix top-left title clipping in fullscreen `Life Threads`, (2) add role/configurable `temperament` motion + distinct glowing thread heads + interactive pluck spring physics in `src/Journal.html`, (3) add real `Shared_Moments` light bridges & comeback ripples, (4) optional chapter marks (`Joy` / `Setback-Lesson` / `Comeback` kintsugi knots).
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

## Phase 1.5 — "Living Human Threads" (Queued Design Ideas · Do Next)

Goal: make each Life Thread feel like a real, imperfect, warm, playful human — **without** cartoons, fake scores, or guilt-inducing streaks. All motion stays pure procedural, lightweight, and child-safe.

- [ ] **Fix minor top-left clipping** in fullscreen `Life Threads` (`"Life Threads"` title & `"Fictional sample"` subtitle clipped slightly at left/top edge on zoomed/mobile viewports — tighten safe-area padding in `src/Journal.html`).
- [ ] **Build #1 — Living Personality Motion + Pluckable Strings + Distinct Thread Heads:**
  - Role-based/configurable optional `temperament` (`Calm`, `Playful`, `Curious`, `Steady`, `Adventurer`) in `FAMILY_MEMBERS` / `localStorage`:
    - `Child`: lighter, bouncier rhythm + 1–2 playful orbiting mini-sparks around head.
    - `Parent` / `Grandparent`: slower, steadier warm lantern sway.
    - `Friend`: gentle organic sway, drifts slightly apart in quiet years, curves closer on shared memories.
    - Honored/concluded (`memoryYear`, adult-only): calm steady lantern resting at its memory year, shedding occasional upward dust motes on hover.
  - Interactive **harp-string pluck physics**: tap/drag across any thread → gentle damped vibration + 2–3 tiny starlight sparks (optional subtle harmonic chime only if sound is opted in).
- [ ] **Build #2 — Real `Shared_Moments` Light Bridges & Comeback Ripples:**
  - Delicate glowing arcs connecting threads on years with real shared moments (settling as tiny dual-star nodes); never invented for empty years.
  - **Recovery ("Bounce Light") ripple:** a warm upward light pulse along the thread whenever a real `"try"` / `"comeback"` / `"restart"` / `"win"` entry is recorded — celebrates returning, never punishes gaps.
  - **Arrival ripples:** when a new person joins (`Partner`, `Child`), thread emerges as a spark with a gentle welcoming wave across nearby threads.
- [ ] **Build #3 — Optional Chapter Marks (`Joy` · `Setback / Lesson` · `Comeback`):**
  - Graceful **kintsugi knot / subtle golden loop** on years where a user logs a setback or lesson learned (hover reveals real note & takeaway; never red/broken/shameful).
  - Floating warm **lantern sparks** (restrained, not confetti) on joyful milestone stars.
  - Quiet unrecorded gaps simply render softer/translucent (*"Quiet year"*), never dead or failed.
  - Tap thread head for a 1-line real trace from logs (*"Last shared moment · ..."* or *"Favorite lesson"*).
- [ ] **Guardrails:** zero fabricated emotions/failures, zero member rankings/scores; `child` view keeps playful motion, bridges, pluckable strings, and comeback ripples while hiding `memoryYear`, hard adult reflections, and mortality framing.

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
