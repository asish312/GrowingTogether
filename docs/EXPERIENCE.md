# The Living Universe

**Live Fully. Love Deeply. Grow Gently.**

This is the current experience guide. The older [Family Universe roadmap](FAMILY_UNIVERSE_EXPERIENCE.md) and [Living Cosmos redesign](LIVING_COSMOS_REDESIGN.md) describe design history and proposed features, not a release checklist.

## A personal sky

Black Starlight is the default dark palette, including the initial HTML shell. A configured light default uses Frosted Daylight. Explicit browser palette choices take precedence; the optional Follow time of day schedule remains unchanged. Reset device appearance returns to the configured light/dark default. The light/dark shortcut returns to Black Starlight on the dark side.

Settings → Appearance offers ten palettes. Settings → Living Universe independently controls Galaxy, Cosmic Fluid, Constellation, Aurora Waves, Fireflies, Planetary Journey and Silent Universe, with intensity, speed, particles, star sparkles, pointer effects, shooting stars, performance profile, glass and master motion. The shared Canvas 2D engine renders stylized effects, not physical simulation. Reduced-motion and hidden-tab controls take precedence.

The Awakening includes an optional welcome, typewriter, daily thought and Lumi arrival. It follows actual startup rather than imposing a fixed wait. Slow loading offers a retry; timeout returns a recoverable error. Data values and important alerts are never typed out. Gentle section guidance highlights up to three visible headings once per page entry without scrolling or changing focus.

## Connected experiences

The shell uses a collapsed desktop icon rail, responsive mobile navigation and Quick Add and an optional Lumi dock. Together combines the greeting, care reminders, Next Actions, Daily Oxygen, priorities, Little Wins, constellation and today's chapter. Family Overview holds detailed summaries and records. Non-urgent reminders are disclosed on demand; urgent reminders remain visible.

Daily Oxygen's optional adult rituals follow the family time zone: Awaken 05–10, Nourish 10–12, Refuel 12–15, Reconnect 15–20, Reflect otherwise. Marks reset daily and stay on the browser, with no shared history or score. One act of care is an invitation, not a requirement. Configure visibility and individual rituals in Settings → Family Guide.

Child identity comes from the existing profile cell, and the optional account display label comes only from the active Google account if available. It is not a verified real name. Visual privacy hides these personalization surfaces. Custom workbook names and subtitles are respected. Experience labels can be disabled in Family Guide without altering stable screen IDs.

Manual card folding preserves section choices. Optional idle folding defaults off and excludes essential care and record sections. The Journey Constellation uses real record summaries, and Memory Galaxy uses recent saved memories. Progress bars use actual denominators; memory totals are counts. Financial projections are illustrative, not guarantees.

## A quiet companion

Local story and Lumi features work without Gemini. External reflection is optional and on demand; see [AI integration](AI_INTEGRATION.md). For the principles behind Daily Oxygen, the Empty Box and Thumbs-Up Jar, see [Family Philosophy](FAMILY_PHILOSOPHY.md).

## Connected Universe

Find or Ask Lumi is the shared entry point (Ctrl/Cmd+K). Find searches enabled experiences, forms, settings and safe primary labels from loaded records only; no external requests. Ask prepares an editable draft for explicit submission. Attention lists current reminders; review never resolves a record. Floating Lumi defaults on for new device preferences; Intelligence & Lumi controls Living Star, Classic and Minimal identity and independent assistant motion. Together preferences hide optional home sections, never essential care or next actions. Daily Oxygen has a state-linked orbit; Memory Galaxy displays one interactive star per recent saved memory. Weekly Reflection in Lumi uses only loaded recent journal entries and browser-local wins/reflections, with scope labelled. Existing chart and roadmap contracts remain intact.

### Release acceptance and limits

This pass deliberately retains the existing compact server write receipt and cache invalidation contract. A confirmed save reconciles via a full configuration refresh; selective invalidation and durable cross-session idempotency are not implemented. An uncertain save is not automatically retried; inspect the workbook before reopening the form. Companion workbook sync shows explicit success or unconfirmed feedback. Dialog focus restoration and keyboard navigation are implemented, but real-device, screen-reader and full browser acceptance remain required. New visualizations are Daily Oxygen Orbit and Memory Galaxy; existing Vitality, Possibilities and Journey charts are retained. No new sheet schema, automated builds or provider permissions were introduced.


## Intelligent Rhythm and quick access

Quick Add lives in the header (compact + on mobile); Lumi is the only floating shortcut, enabled by default for new device preferences. Existing saved off preferences remain off; enable under Settings → Intelligence & Lumi. Find retains its local search and contextual Ask mode. Living Universe defaults to Intelligent Rhythm (05–08 Cosmic Fluid, 08–12 Firefly Dreams, 12–16 Living Constellation, 16–20 Aurora Waves, 20–05 Living Galaxy) in the configured family time zone. Daily Surprise advances through six animated backgrounds once per family date; Manual freezes the current scene and allows choosing any background, including Silent Universe. Legacy non-default manual scenes are preserved. Black Starlight and optional palette automation are independent. Motion controls, quiet view and Awakening are disclosed separately; the existing canvas and reduced-motion safeguards remain. No workbook schema or AI provider changes.

### Continuous universe across the shell

The single fixed canvas extends underneath the desktop navigation rail, sticky header and mobile bottom navigation. With glass enabled, the sidebar uses a palette-derived translucent tint without backdrop blur. The loaded sticky header and mobile navigation use opaque palette surfaces to prevent text bleed; startup hides the chrome entirely. The brand badge and Lumi dock follow the selected palette. Glass off intentionally restores solid surfaces for legibility. No additional canvas or animation loop is introduced.


### Story-first opening and reading surfaces

Startup is a full-viewport Awakening without incomplete navigation or header controls. Its actual request/retry/timeout behavior is unchanged. Once loaded, sticky header and mobile navigation use opaque palette-derived backgrounds so scrolling record text can never show through them. The sidebar remains sky-tinted in glass mode. Together is organized into three chapters: Be here today, Make room for life, Our growing world. Urgent reminders stay visible; other reminders disclose on demand. Next actions and Daily Oxygen have compact live summaries, and their detailed cards, reflective cards and analytical cards begin folded; manual opening is remembered during navigation/refresh and search results remain open. Journey's active chapter remains readable. No workbook changes or extra AI requests.

### Quiet navigation and useful Lumi

Desktop navigation is fully hideable and remembers its state; the header menu restores it, with a single gliding active indicator inspired by FINORA-Living-World main 138b0054. Mobile navigation remains available. Lumi can be dragged within the visible content area; position is browser-local and resettable in Intelligence & Lumi. Its motion obeys existing reduced-motion and assistant preferences. Local suggestions use the current experience and loaded action/reminder counts, not invented insights; only generic editable question drafts are sent on explicit submission. Search and assistant dialogs fit their content and viewport. CI uses the pinned Ubuntu runner's installed Chrome to avoid unnecessary external package repository failures.

### Clear Immunisation Schedule, Living Horizon & Natural Sky

- **Visit-Grouped Immunisation Schedule:** Care now highlights overdue visits and the next scheduled vaccination visit together (showing every vaccine due at the same Age Stage and date with route badges, countdown dates, and direct Log Dose controls), followed by filterable Age-Stage visit cards across all scheduled doses without the 30-row list truncation.
- **Data-Driven Atmosphere, Horizon & Constellation Path-Isolation:** Inspired by FINORA-Living-World, a subtle ambient atmosphere (`unknown`, `attention`, `watch`, `healthy`, `calm`) and lower Living Horizon rim respond to local care/privacy state while pausing in silent/reduced-motion/overlay states. Selecting or focusing a Journey Constellation star highlights its connected paths.
- **Natural Sky & Auto Day/Night Appearance:** Inspired by YUTORI, Living Universe adds a local-clock Natural Sky mode (twilight/solar gradient and lunar phase without location permissions or network calls), paired with an Auto day & night palette option in Appearance Studio.
- **Hybrid Schedule Sync, 1-Tap Completion & Family Perspectives:** Superseded, conditional, and skipped alternate vaccine tracks no longer block upcoming active doses. Single-tap completion (`✓ Done` / `✓ Mark All`) updates editable non-formula dates safely without overwriting formula columns and supports quick Undo toasts plus a 1-screen **Clinic Visit** bundle (vaccines + weight/height checkup), partial vaccine detail editing (Place/Doctor, Brand, Batch, Notes without blocking unfilled fields), and WhatsApp brief / `.ics` export. Home surfaces a **Done Today** summary of everything completed or logged on today's date in the workbook. Clicking **Ask Lumi** carries the exact selected item context into Lumi, surfaces live Gemini API-key/consent status with a 1-click consent activation action, and pairs with cross-sheet date predictions (**Smart Brief & Best Dates**), a 5-ritual **Family Living Studio** with an interactive star jar SVG, per-user preference syncing via Apps Script `UserProperties`, data-driven `GTGalaxy` startup particle bursts and orbital accents, smooth popup entrance transitions, a grouped minimalist header toolbar, and a **Family Member Perspective** switcher (`Parent`, `Mother`, `Father`, `Grandparent`, `Aunt / Uncle`, `Child`, `Caregiver`).
