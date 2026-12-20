# GrowingTogether — Living TODO & Ecosystem Roadmap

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

- [ ] **Configuration-driven relationship registry** (no hardcoded family tree or gender/structure assumptions):
  - Support any configured life shape (e.g., grandparents, parents, siblings, childhood friends, best friend, partner/spouse, children, mentors, colleagues).
  - Fields: stable ID, display label/role, optional join year / start date, optional preserved-memory year/date, optional shared-moment link, visibility scope (`owner` vs. `family`), active/archived state.
  - Works equally well for a single person, a couple, or a multi-generation family (e.g., parents → daughter/son → spouse → grandchildren).
- [ ] **Procedural WebGL2 / Canvas "Life Threads" renderer** (shared core with `YUTORI/universe/`):
  - Vertical upward flow of cosmic time; the signed-in person (`You`) travels as a quiet warm-gold thread.
  - Each configured relationship enters at its real configured start year, gently weaves alongside in curved harmonic arcs, and continues upward through the present.
  - Past/concluded relationships remain softly preserved below as gentle fading starlight traces — honoring memory with warmth and dignity.
  - Distant background stars drift slowly with living time regardless of interaction; scrubbing the timeline moves smoothly across years/ages without freezing ambient stars.
- [ ] **Ethical & child-safety guardrails:**
  - **Never** predict, estimate, or display death dates or fake remaining lifespans.
  - Future time is represented strictly as open, unscripted possibility (or an optional, clearly labeled reflective perspective for adults only).
  - Hide reflective mortality framing in child-safe views; keep child views focused on warm `Shared_Moments` memories and care.
- [ ] **Interactive depth:**
  - Hover/focus any thread to highlight its connected `Shared_Moments` memories and dates.
  - Click a glowing memory node on a thread to open the actual journal entry directly (never duplicate notes into graphics buffers).
  - Pair with quiet, optional gratitude prompts (*"Who would you like to thank or spend real time with today?"*).

## Phase 2 — Ecosystem Connection & Visual Upgrade
- [ ] Upgrade `src/Galaxy.html` from its basic 112-star 2D canvas backdrop to the shared lean procedural WebGL2 nebula + particle layer from `YUTORI/universe/` (soft blue-universe palette, adaptive DPR, mobile safe).
- [ ] Extend the optional **owner-only** `UniverseSky` bridge emission (`memoryDates[]` + privacy-safe `careDueSoon: boolean` — **zero** child names, notes, or medical text) so `YUTORI`'s daily pulse reflects family presence cleanly.
- [ ] Support allowlisted read-only deep-link intents from `YUTORI` (e.g., opening `Memories` or creating a new `Shared_Moments` draft for a date) while preserving GrowingTogether's own auth checks.
- [ ] Keep `Ask Lumi` / future Gemini assistance optional, evidence-grounded, approval-gated, and supportive of real-world learning and kindness — never replacing human connection.

## Phase 3 — Open Release & Verification Gates (Carried Forward)
- [ ] Verify real parent and child Google accounts on a private staging copy (confirm strict child isolation and owner-only bridge consent).
- [ ] Add full-history Memory Sky filtering and archival once backed by a validated data contract (no fabricated records).
- [ ] Complete keyboard modal focus trapping, focus return, and screen-reader testing across all 6 views.
- [ ] Test actual iOS Safari & desktop Chrome rendering, frame pacing, reduced motion, and battery impact; measure first-content latency before tuning defaults.
- [ ] Keep `npm test`, `npm run validate`, `node scripts/build-demo.mjs`, and `tests/browser-shell.mjs` passing after each phase.
