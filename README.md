# Growing Together

**A Journey of Care, Discovery & Possibilities**

Growing Together is a mobile-friendly family life tracker built with Google Apps Script and Google Sheets. The workbook remains the source of truth; screens, sources, fields, forms, charts, and settings are driven by the `APP CONFIG` worksheet.

The product is designed to help parents notice meaningful moments, support care, create opportunities for exploration, and preserve memories—not to turn childhood into a checklist or competition.

## Experience modernization

The shell follows FINORA's desktop/mobile geometry (1024px breakpoint, 236px/74px sidebar, full-width mobile navigation, compact header and shared Quick Add / Lumi dock), while retaining the Growing Together color system. APP CONFIG remains authoritative for screens, forms, defaults and privacy/AI controls. Mobile navigation scrolls within its own bar when configured screens exceed available space.

See [Family Universe experience roadmap](docs/FAMILY_UNIVERSE_EXPERIENCE.md) for the design direction and release gates.

## Deployment troubleshooting: source code appears on the page

Server source files (`.gs`) must be created as **Script** files in the Apps Script editor, never as HTML files. The client files `Index.html`, `Styles.html`, `Galaxy.html`, and `JavaScript.html` must be created as **HTML** files. Keep their base names exactly as listed. `Index` is the web entry template; do not paste server source into any HTML file.

If raw Security source appears in the browser, check the deployed project rather than only GitHub. Restore files from one consistent revision, save, use the web app test deployment to confirm startup, then edit the existing web app deployment and choose **New version**. Open the deployment's `/exec` URL, not a raw source or editor URL. Preserve the private workbook binding, existing access settings and script properties.

The server validates required backend modules, the entry template and allowed HTML partials. Startup errors show a safe stage reference (GT-START-01 through 07), recovery steps and missing Script filenames where applicable; raw exception details stay in Apps Script Executions. GT-START-05 identifies invalid/missing HTML partials by filename. The loader validates original HTML source using HtmlTemplate.getRawContent() rather than a potentially normalized HtmlOutput fragment. Restore the named file if validation still fails. GT-START-01 indicates a missing or invalid backend module: restore the named file's complete source even if the filename already appears in the editor. A correct filename alone does not establish a valid module. Restore files from a consistent main revision and redeploy.

## Startup performance

The initial request loads the configured first screen, not external wisdom or every other screen. Daily wisdom is fetched independently after the initial render and updates only its card. Remaining screens prefetch after a short yield. HTML partials are validated once per shell render, and contiguous sheet header/data ranges share a values read while retaining formula metadata. Apps Script Executions logs `GT performance shell_ms`, `initial_config_ms`, `initial_screen_ms` and `initial_total_ms` without record contents; compare real cold and warm startup times before attributing latency to a specific service.

## The Awakening — A Journey Through Light

On first open, the family constellation gathers around a golden Lumi star while the real initial-data request runs. The existing galaxy engine may gently accelerate during this scene; no extra canvas or forced wait is introduced. The headline is revealed at a slow 115 ms per character (70 ms in Gentle mode), followed by a reflective thought with punctuation pauses and a 3.4-second reading hold before the next thought. Tap for the next thought, or disable typewriter / choose the pace in The Awakening settings. Full accessible labels and stable text footprints keep the animation readable. Data arrival, retry, timeout, reduced motion and hidden tabs cancel startup typing immediately; connection status is always shown in full. The same preference and pace also apply to the first dashboard greeting, changing welcome thoughts (with a reading hold) and Lumi's first opening line. Narrative animation is bounded and cancelled on navigation or panel close. Clinical and financial values, actual journal records, alerts and complete AI answers never type out. Motion off uses complete static text; manual thought cycling remains available. If loading is slow, retry is offered after 12 seconds; at 35 seconds the UI returns a recoverable timeout and ignores late callbacks. Screen navigation and manual refresh after startup use compact skeletons. After the first successful render, a decorative Lumi flight moves toward the dock without blocking the dashboard. Settings → Living Universe → The Awakening independently controls cinematic welcome, account greeting, daily thoughts and arrival. Master motion and OS reduced motion override animations. The greeting is a sanitized, optional label derived only from the active Google account with a valid session ticket; it is not a verified real name, never uses the effective owner or sends a full email, and is suppressed when privacy mode is enabled. No workbook schema changes or extra runtime dependencies.

## Living Universe Studio

Settings → Appearance offers ten instant-preview palettes (Midnight Galaxy, Aurora Dream, Purple Nebula, Celestial Gold, Deep Ocean, Frosted Daylight, Enchanted Forest, Rose Dawn, Pure Obsidian and Black Starlight), with optional time-of-day selection using the configured family time zone. Settings → Living Universe independently selects Galaxy, Cosmic Fluid, Constellation, Aurora Waves, Fireflies, Planetary Journey or Silent Universe, and controls intensity, speed, particles, pointer response, shooting stars, performance and master motion. The shared workbook defaults remain in Privacy & Advanced; these new visual preferences persist only in the current browser. The single Canvas 2D renderer provides stylized effects, not a physical fluid simulation. OS reduced motion and hidden-tab gates take precedence. No new Apps Script file types or workbook columns.

## The Living Galaxy

A reusable Canvas 2D engine creates a moving spiral galaxy, depth particles, light trails, shooting stars, and mouse-responsive depth. Choose Quiet, Balanced or Immersive in Settings → App & Visuals. Mouse effects, meteors and master motion can be switched off. The renderer pauses when hidden or reduced motion is requested. Journal's Memory Sky uses actual recent saved moments, not simulated milestones. Read the [Family Universe experience roadmap](docs/FAMILY_UNIVERSE_EXPERIENCE.md) for configuration and acceptance gates.

## Key Capabilities

- **Midnight Blue Living Sky & Frosted Daylight**: Dark mode uses adaptive twinkling stars, subtle aurora and frosted cards; light mode uses a warm ivory, sage and gold aesthetic. Motion pauses for hidden tabs, light mode, or reduced-motion preferences.
- **Responsive Desktop & Mobile Shell**: Persistent desktop sidebar and mobile bottom navigation with touch-friendly controls and portrait-friendly charts.
- **Journey Constellation**: Interactive home map connecting Care & Growth, Explore & Skills, Future & Horizon, and Journal & Wins.
- **Stage 1 Living Companion (`Lumi`)**: Daily priorities, little wins, appreciation prompts, personal rules, reflections, consistency tracking, rotating English welcomes, and daily Bhagavad Gita wisdom.

## Architecture

- **Google Apps Script** serves the web app and validates all reads and writes.
- **Google Sheets** stores the family workbook and the dynamic `APP CONFIG` registry.
- **AppConfig.gs** loads screens, sources, fields, forms, charts, and feature settings.
- **SpreadsheetRepository.gs** reads and writes by header name, protects formula columns, and uses execution-level caching.
- **DataService.gs** assembles screen payloads and analytics.
- **Security.gs** enforces the configured access list, stores each user's privacy-mode preference, redacts configured personal data, and sanitizes writes.
- **AIAdvisor.gs** provides optional Gemini support with explicit consent, exact source and field allowlists, bounded context, and privacy checks.
- **JavaScript.html / Styles.html** render the responsive client.

## AI companion

AI is optional and disabled by default. It is an additive parent-support feature; the tracker continues to work without an AI provider or API key.

Supported providers include Gemini Interactions API, OpenAI Responses API, and Anthropic Messages API. AI can help with family reflections, play and exploration ideas, and summaries of explicitly approved tracker records. It must not diagnose, prescribe, interpret clinical measurements, predict a child's future, rank the child, or impose goals and streaks.

### Privacy gates

AI requests are rejected unless both settings are enabled:

- `AI_ENABLED = TRUE`
- `AI_EXTERNAL_PROCESSING_CONSENT = TRUE`

The request context is restricted by `AI_ALLOWED_SOURCE_KEYS` and `AI_CONTEXT_FIELDS`, which specify exact source keys and headers. Only configured fields are sent; sensitive and identifying fields are excluded automatically. Health-related and financial sources require separate inclusion settings. AI responses are not written back to the workbook, and API keys are never stored in the spreadsheet.

See [docs/AI_INTEGRATION.md](docs/AI_INTEGRATION.md) for provider and privacy details.

## Setup

1. Open the Google Sheet that contains the family workbook.
2. Open **Extensions → Apps Script** and push the contents of `src/` with `clasp push`.
3. Enable the manifest in Apps Script project settings and use `src/appsscript.json`.
4. Set `DEFAULT_SPREADSHEET_ID` in Script Properties if the script is not bound to the workbook.
5. Run `setupAppConfig_()` for a new workbook, or `syncMissingAppSettings_()` for an existing configuration.
6. Optional: set `ALLOWED_USERS` in Apps Script Project Settings → Script Properties to comma-separated Google account emails. If the property is absent or blank, the app adds no email restriction and the Google deployment's access policy still applies. A nonempty list enables account restriction; invalid lists, unreadable properties, unverified identities and unlisted accounts are denied in restricted mode. Any old APP CONFIG allowlist row is ignored; migrate any intended restrictions to Script Properties.
7. Keep deployment access private for real family records. For multi-user testing, use a synthetic workbook, deploy to execute as the user accessing the app, require signed-in Google users, and grant each tester appropriate Sheet access. Do not enable anonymous access to real family records. The repository manifest remains owner-only; changing access is a deliberate deployment decision.

### Future role-based access

If role-based layouts are introduced, permissions must be enforced by server-side data and mutation checks, not merely by hiding navigation. A simple role mapping (owner, caregiver, viewer) can be added after the access model and test workbook are validated. Roles are not implemented in the current release.
8. Re-authorize the project when Google requests updated scopes.

### Enable AI only when ready

Add the provider API key to Apps Script Script Properties, configure a provider and model, set exact source and field allowlists, and review the provider's privacy and billing terms. Only then enable external-processing consent and AI. Run `dryRunAiConfiguration()` before using the AI feature.

## Diagnostics and verification

- `dryRunAllConfigurations_()` checks workbook configuration and mapped sources without inserting data.
- `dryRunAiConfiguration()` validates AI settings without calling a provider or reading child records.
- `runAllTests_()` includes a quick-entry insert/verify/cleanup test; it is disabled unless Script Property `ENABLE_DESTRUCTIVE_TESTS` is exactly `true`. Enable only on a disposable synthetic workbook; row-index cleanup is unsafe if rows are moved by other editors.
- There is no compilation/build step and no automatic GitHub Actions workflow. Run `npm test` and `npm run validate` manually for offline regression and source checks. Optional browser checks: `npm install --no-save --no-package-lock playwright@1.56.1`, `npx playwright install chromium`, then `node tests/browser-shell.mjs`.

## Workbook sample

The committed workbook is a sample/template export, not the live family workbook. Keep live child and family records in the private Google Sheet connected to Apps Script. Do not commit identifiable family data to Git history.

## Interface redesign

The **Living Cosmos — Fluid Constellations & Organic Discovery** redesign, including specifications, animation architecture, implementation phases, and acceptance criteria, is documented in [docs/LIVING_COSMOS_REDESIGN.md](docs/LIVING_COSMOS_REDESIGN.md).

## Design principles

- Configuration-driven rather than hardcoded screens and fields.
- Existing tracking works when optional features are disabled.
- Parent support over child scoring, pressure, or comparison.
- Explicit authorization, privacy controls, and write validation.
- AI suggestions are optional and never replace professional advice.


## Production deployment checklist

- Keep one consistent source revision. Deploy privately for real records; optional `ALLOWED_USERS` is not a substitute for Google deployment permissions. Never use anonymous or owner-executed public access for real family data.
- Web RPCs require a valid session ticket, including when the email list is absent. Setup and test helpers are editor-only (underscore suffix); destructive test helpers require explicit opt-in on a synthetic workbook.
- Quick-entry writes reserve a short-lived submission token under lock, validate fields before writing, and batch only contiguous approved cells. Formula cells are not rewritten. Multiple range writes are not a database transaction; cache-based duplicate protection is best-effort, not durable exactly-once delivery.
- Run `npm test` and `npm run validate` manually. Deploy a test version, confirm startup, navigation, save/readback on synthetic data, refresh, and access denial with an unlisted account. Record cold/warm execution timings. Real-device checks and Apps Script runtime verification remain required before promotion.

### Black Starlight & quiet cards

Black Starlight is a tenth palette with a pure black base, translucent reading surfaces and softly blooming stars in the shared galaxy renderer. Living Universe controls star sparkles, galaxy glass and optional idle folding (30 seconds to 5 minutes; off by default). Card disclosure buttons preserve existing source-section state and local in-session choices. Idle folding only affects reflective cards, never care reminders, action queues, record sections or charts; it is suspended during dialogs, search, loading, focused reading controls and hidden tabs. The top-right gear is the single Settings entry. The settings dialog uses one scrolling body rather than independently sticky header and tabs.

### Story-first visual layout

Home combines greeting, date, age and stage; the constellation replaces duplicate pillar summaries when available. Page chapters use short introductions. Appearance, motion and local visual privacy controls live in Settings; refresh and attention remain on the header. Startup typing is faster and holds each thought for nine seconds without blocking the initial render. Roadmap progress uses the actual denominator, and memory totals are counts, not progress scores. Existing SVG charts gain hover/focus interactions and decorative motion using CSS; dark glass surfaces expose more of the existing galaxy. Reduced-motion and master motion controls take precedence.

## Intentional family living

Growing Together supports belonging, empathy, contentment, awareness of the senses, vitality, attention, respectful character, contribution, purpose and reflection. Default experience names are Together, Vitality, Discovery, Possibilities, Memories and Journey. Internal screen keys remain unchanged; custom APP CONFIG display names take precedence, and Family Guide can turn off the experience-name mapping. Daily Oxygen offers five optional adult rituals and one rotating act of care. Settings → Family Guide controls visibility and individual rituals. Daily marks persist only in the current browser for the current family-time-zone date; they are not shared records, scores or streaks. No new workbook columns or AI data collection. See [Family philosophy](docs/FAMILY_PHILOSOPHY.md) for the guiding principles and next steps.

### Final story and navigation polish

Desktop starts with an icon-only navigation rail on every fresh load; expand for the current session. The Home thought aligns left and remains visible longer. Today's chapter is a compact proactive local story from existing payload fields (chapter, recorded memory, gentle invitation), not a second copy of a long generated narrative. Optional Lumi reflection is requested explicitly, replaces its own region and never blocks navigation. Gemini requires both AI_ENABLED and AI_EXTERNAL_PROCESSING_CONSENT, and is disabled for shared privacy mode. External requests no longer include automatically collected workbook context, custom workbook prompts or chat history. Story/domain prompts are generic; chat sends only the explicitly submitted question. Keep personal, medical and financial details out of questions. Existing local record views remain authoritative. Source allowlists are not an external data permission in this version; record-aware external AI requires a separate reviewed implementation. This deliberately narrows the former external AI behavior.

AI reflection and chat now avoid rebuilding the workbook snapshot when a generic external reply succeeds; fallback builds local facts only when needed. Both UI request paths reject stale responses and time out without blocking navigation.

### Family identity and gentle visual guidance

Default tagline: **Live Fully. Love Deeply. Grow Gently.** Existing stock subtitles upgrade in the UI; custom APP_SUBTITLE values are retained. The existing Child Display Name in `SETUP & MASTER DATA!B5` (Settings → Child & Family) supplies the Home journey label and Family Guide dedication. No child name is hardcoded, persisted in browser storage, or read for shared privacy mode. Reload/Refresh reads the latest workbook name; a missing cell falls back to generic family wording. The active Google account may supply a shortened display alias in the greeting and top-right indicator, never the full email, effective owner, or a verified profile name. The personalized greeting preference and visual privacy hide both account displays. Google may not reveal identity in owner-executed deployments; no guessed name is shown. Settings → Living Universe → Gentle section guidance enables a single sequential glow on up to three visible headings at page entry; no scroll, focus stealing, or continuous loop. Master motion, reduced motion, silent background and hidden tabs take precedence.

### Together layout

The daily landing page prioritizes urgent alerts, next actions, Daily Oxygen and family priorities, followed by the family story and wisdom. Desktop pairs actions with the daily rhythm; mobile stacks them. Tap a Daily Oxygen row to mark or undo a device-local ritual for today; the dedicated check indicator shows its state. Family overview is collapsed initially, retaining detailed compass insights, analytics, workbook wins, journey summaries and source records on demand. Existing records, forms, charts and navigation are unchanged.

### Final Together polish

The landing page uses consistent desktop columns, compact action rows, an enlarged constellation and a compact greeting. The reminder summary retains all alert actions. Urgent and unmatched reminders are shown directly, while non-urgent reminders already represented in Next Actions are grouped in a separate collapsed disclosure. Daily Oxygen highlights the current adult ritual using the family time zone (05–10, 10–12, 12–15, 15–20, otherwise reflection); it does not flag missed activities. One act of care lives inside Daily Oxygen when enabled. The fixed desktop dock has reserved horizontal clearance, and mobile has extra scroll clearance. No new records, permissions or dependencies are required.
