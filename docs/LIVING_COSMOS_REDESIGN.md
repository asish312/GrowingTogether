# Growing Together — Living Cosmos Redesign

**Product promise:** A Journey of Care, Discovery & Possibilities  
**Design direction:** Living Cosmos — Fluid Constellations & Organic Discovery  
**Status:** Approved design and implementation brief  
**Implementation target:** Existing Google Apps Script + Google Sheets application

---

## 1. Executive direction

Transform Growing Together into a calm, premium, emotionally warm family companion with the visual atmosphere of a living blue universe.

The experience combines three visual ideas into one coherent system:

1. **Fluid Dynamics — the atmosphere.** Slow, organic, nebula-like currents and soft luminous gradients create depth and a sense of continuous movement.
2. **Particle Constellation — the interaction.** Small, quietly moving points and occasional connecting lines respond gently to pointer movement and touch.
3. **Blue Universe — the identity.** Midnight blue, indigo, cyan, violet, ice-white stars, a few distant planets and restrained warm-gold highlights establish the visual world.

These are not three competing effects. They are three layers of one visual language.

The app must feel like a thoughtful family space, not a space game, finance terminal, analytics cockpit or children's entertainment product. The universe is an expressive backdrop for real family information. The child and the family's care, memories and choices remain the subject.

**Core principle:** the universe may be alive; the interface must remain calm, clear, useful and trustworthy.

## 2. Product principles — non-negotiable

- Parent support over child scoring. No rankings, leaderboards, streak pressure, performance grades or competitive milestones.
- Preserve the existing Google Sheet as the source of truth.
- Preserve the configuration-driven model. Screens, labels, source mappings, forms, fields, charts and optional settings must not become hardcoded in the UI.
- Preserve all working workflows: navigation, quick add, inline editing, charts, search, grouping, refresh, privacy, family reflections, AI consent gates and data validation.
- Keep health and financial information factual, readable and appropriately private. Never turn clinical measurements or financial figures into decorative particle signals.
- Meaningful charts and timelines remain first-class content. Never remove a useful visualization merely to simplify the page.
- Mobile-first usability, with a genuinely useful desktop layout. Do not scale a narrow phone screen to fill a laptop.
- Animation is enhancement, never a prerequisite for understanding or using the app.
- No unnecessary framework, runtime dependency, external asset host, bundler or build step.
- Prefer small, purposeful changes over a broad rewrite of the backend.

## 3. Current architecture and boundaries

The current repository is a Google Apps Script web app backed by a Google Sheets workbook.

| Area | Current responsibility | Redesign rule |
|---|---|---|
| Index.html | HTML shell and shared UI includes | Evolve the shell and semantic layout; preserve required element hooks |
| Styles.html | Responsive styling and component presentation | Rebuild the visual system and layout carefully |
| JavaScript.html | Client state, rendering, navigation, forms and charts | Redesign the client experience while retaining all existing behavior |
| Code.gs | Apps Script web endpoints and authorization entry points | Do not replace or weaken |
| AppConfig.gs | APP CONFIG parsing, defaults and registry | Keep configuration-driven behavior |
| DataService.gs | Screen payloads, analytics, quotes and writes | Preserve data contracts; change only when a verified UI requirement needs it |
| SpreadsheetRepository.gs | Sheet access, header mapping, caching and write support | Preserve |
| Security.gs | Authorization and privacy enforcement | Preserve and test |
| AiService.gs | Optional provider-neutral AI and consent gates | Preserve; AI remains optional and disabled by default |
| AppUtils.gs | Shared server utilities | Preserve |
| Tests.gs | Apps Script diagnostics and write-test helpers | Preserve |
| scripts/validate.mjs | Static validation and syntax checks | Extend only when needed; keep npm test passing |
| appsscript.json | Apps Script runtime, scopes and deployment configuration | Preserve existing required scopes and execution policy |
| Workbook sample | Template/reference workbook | Preserve; never replace with live personal data |

The client currently has five principal destinations: **Home, Care, Explore, Future and Journal**. The existing screen and source registries remain the authority for which screens and data are enabled. Do not assume that a screen has a fixed set of workbook columns or records.

### What is in scope

- Reimagine the visual design, navigation, responsive composition, animation system, loading experience, empty states, transitions, and information hierarchy.
- Refactor client-side code where doing so is necessary to make the redesigned experience maintainable.
- Introduce a small, self-contained ambient animation engine if it improves the result.
- Add or adjust configuration settings only when genuinely required, with backward-compatible defaults and safe handling of older workbooks.
- Improve accessibility, performance and visual regression checks.

### What is out of scope unless a real defect is found

- Replacing Google Sheets or Apps Script.
- Rewriting authentication, authorization, privacy, AI provider integrations or data-write logic for aesthetic reasons.
- Changing workbook sheet names, columns, formulas, validation rules or data meanings.
- Adding a database, React/Vue/Svelte, a CSS framework, WebGL engine or dependency-heavy animation package.
- Generating invented child details, fake health values, fake memories or fabricated financial projections.
- Removing screens, charts, quick actions, source mappings or working features to reduce visual density.

## 4. Visual identity and design tokens

### 4.1 Palette

Use a layered deep-space palette. These are starting tokens, not permission to scatter arbitrary colors through components.

| Token | Starting value | Usage |
|---|---|---|
| Cosmic base | #070B1B | Deepest page background |
| Midnight surface | #0D1530 | Main app surface and large panels |
| Nebula surface | #121E3D | Elevated surfaces and glass panels |
| Indigo depth | #25265A | Subtle atmospheric gradients |
| Aurora blue | #4F8DFF | Primary interactive accent |
| Luminous cyan | #63D9F2 | Fine highlights and active states |
| Soft violet | #9B8CFF | Secondary atmospheric highlight |
| Starlight | #EAF2FF | Main text and bright focal points |
| Moonlight | #AAB8D2 | Secondary text |
| Warm constellation gold | #F2CD83 | Rare meaningful emphasis and warmth |
| Success | #83D5B0 | Positive state |
| Caution | #F2C879 | Caution state |
| Danger | #F08D9A | Error state |

Use opacity, gradients and tonal surfaces to build depth. Do not use every accent in every component. Warm gold should be an occasional counterpoint, not a competing primary color.

### 4.2 Surface and typography

- Use restrained translucent surfaces with readable contrast. Glassmorphism must not reduce text clarity.
- Keep cards visually quiet: subtle borders, low-contrast elevation, consistent radius and purposeful spacing.
- Separate major content groups through layout and hierarchy, not a stack of differently colored cards.
- Use a modern system font stack unless repository constraints justify a bundled font. Do not add font downloads as a runtime dependency.
- Use tabular numerals for dates, measurements, counts and currency.
- Make labels, units, dates, source context and status explicit wherever information could otherwise be misread.
- Provide clear focus-visible states, semantic headings, keyboard operation and accessible names for icon-only controls.

### 4.3 Theme behavior

- Dark cosmic mode is the primary designed experience.
- Light mode should feel like a quiet dawn sky: pale mist-blue surfaces, clear navy text, restrained blue accents and a little warm sunlight.
- Do not implement light mode as a mechanical inversion of dark mode.
- Preserve the existing theme toggle and persisted preference behavior.
- Ensure charts, forms, badges, overlays, navigation and loading states all use the same design tokens.

## 5. Detailed experience map and screen layouts

### 5.1 Global application shell

**Desktop composition**

~~~text
┌────────────────────────────────────────────────────────────────────────────┐
│ Brand / Growing Together       Current context       Privacy  Theme  Sync  │
├───────────────┬────────────────────────────────────────────────────────────┤
│               │                                                            │
│  HOME         │  Page title + short contextual description                 │
│  CARE         │  ┌──────────────────────────────────────────────────────┐  │
│  EXPLORE      │  │ Screen-specific hero / key context                    │  │
│  FUTURE       │  └──────────────────────────────────────────────────────┘  │
│  JOURNAL      │                                                            │
│               │  Primary content in a deliberate responsive grid          │
│               │  ┌────────────────────────┐  ┌─────────────────────────┐   │
│               │  │ Main content / chart   │  │ Supporting information │   │
│               │  └────────────────────────┘  └─────────────────────────┘   │
│               │                                                            │
│               │  Full-width timelines, records and detailed sections      │
│               │                                                            │
├───────────────┴────────────────────────────────────────────────────────────┤
│ Ambient background remains behind content; it never covers interactions   │
└────────────────────────────────────────────────────────────────────────────┘

Desktop intent: persistent, compact side navigation; content gets the space.
~~~

**Mobile composition**

~~~text
┌────────────────────────────────┐
│ GT  Growing Together   ◉  ◐  ↻ │
├────────────────────────────────┤
│                                │
│ Screen title / contextual text │
│                                │
│ ┌────────────────────────────┐ │
│ │ Hero / child journey pulse │ │
│ └────────────────────────────┘ │
│                                │
│ ┌──────────────┐ ┌────────────┐ │
│ │ Insight      │ │ Insight    │ │
│ └──────────────┘ └────────────┘ │
│                                │
│ ┌────────────────────────────┐ │
│ │ Primary chart / timeline   │ │
│ └────────────────────────────┘ │
│                                │
│ Supporting sections and lists │
│                                │
├────────────────────────────────┤
│  Home   Care   Explore   More   │
└────────────────────────────────┘

Mobile intent: compact header, clear vertical flow, reachable bottom navigation.
~~~

Rules:
- Desktop should use an intentional max-width content region with a left navigation rail; avoid a stretched phone layout.
- On mobile retain an accessible bottom navigation with a compact More/overflow treatment if all configured destinations cannot fit.
- The visible destinations must be derived from the configured screen registry. Do not hardcode five nav buttons.
- Keep the page content scrollable independently from the shell where appropriate.
- Respect safe-area insets on mobile.
- Keep quick add reachable but do not let it obscure the final list row or bottom navigation.
- Use responsive breakpoints based on available width, not device-name assumptions.
- For narrow widths, stack panels and keep charts readable; never clip chart axes or labels merely to preserve a grid.

### 5.2 Home — Our Universe

**Purpose:** Give parents a calm, useful understanding of the family's current journey and what may need attention.

Suggested content order:
1. A welcoming hero with a natural greeting, child stage/age context when permitted, and the product promise.
2. A concise family journey summary drawn from actual configured data.
3. Important upcoming care items or time-sensitive reminders when actual source records support them.
4. A small number of meaningful insights or counts linking to their source screens.
5. One selected growth visualization or timeline when available and relevant.
6. Family appreciation / little wins, without scores or streaks.
7. Optional AI companion only when enabled, consented and available.
8. Additional configured Home sections, preserving existing records and actions.

Visual treatment:
- Use a gentle nebula halo or small orbital focal motif within the hero, not a huge illustration that pushes useful information below the fold.
- A constellation motif may visually connect the Home shortcuts, but it must not encode sensitive child or health data.
- Use meaningful empty states instead of fake KPIs.
- Do not show zero, blank or fabricated metrics as if they are meaningful.
- Allow parents to reach care, journal and discovery information quickly.

### 5.3 Care — Growing with Care

**Purpose:** Make practical care tracking trustworthy, calm and easy to scan.

Include existing configured content such as:
- Immunisation schedule and completion status.
- Upcoming and overdue care actions where supported by dates and status.
- Growth checkups and historical measurements.
- Growth charts and benchmark/reference overlays where currently available.
- Health history, care notes and relevant guidance records.

Visual treatment:
- Use a calm blue/ice-white clinical information hierarchy, with status colors only when they communicate an actual state.
- Use a clear next-due/last-recorded summary only when the underlying data exists.
- Keep measurement units, dates, age context, reference labels and data-source context visible.
- Keep charts legible at phone width. Allow horizontal scrolling only when genuinely required and signal it accessibly.
- A subtle star-line timeline may connect dated events; it must never replace the tabular details or clinical labels.
- Do not visually imply a diagnosis, prediction or clinical recommendation.
- AI must not interpret measurements or replace a clinician.

### 5.4 Explore — A World of Discovery

**Purpose:** Present opportunities to discover, learn, play and build capabilities without making them mandatory targets.

Include currently configured exploration content such as:
- Skills and activities.
- Education and learning ideas.
- Culture, nature and world discovery.
- Life skills.
- Digital and AI literacy.
- Mindful living and family experiences.

Visual treatment:
- A constellation or map-like grouping can show broad domains as connected areas of discovery.
- Nodes are navigation/grouping cues, not scores or levels.
- Use the existing search and group-by behavior.
- Make filtering and browsing intuitive; retain source-record detail and edit actions.
- Present suggestions as invitations, not assignments.
- Do not imply that a child must complete every activity or progress through a fixed sequence.

### 5.5 Future — Possibilities Ahead

**Purpose:** Help parents plan responsibly while keeping the child's future open.

Include currently configured content such as:
- Education planning and opportunity timelines.
- Long-term financial planning records and projections.
- Investment or savings ledgers if present in the workbook.
- Important documents and administrative milestones.
- Age-related eligibility or opportunity references.

Visual treatment:
- A calm horizon/orbit motif may frame a timeline of future possibilities.
- Clearly distinguish confirmed facts, user-entered assumptions and illustrative estimates.
- Show currency, date, assumptions and source labels.
- Never present projections as promises or forecasts with certainty.
- Do not let cosmic decoration obscure numbers, dates, documents or action controls.
- Keep financial and identifying information subject to the existing privacy controls.

### 5.6 Journal — Memories That Shine

**Purpose:** Preserve family memories and reflect on meaningful moments.

Include configured content such as:
- Family memories and milestones.
- Photos or image references where supported by workbook data.
- Capabilities, challenges and things newly experienced.
- Parent reflections and little wins.

Visual treatment:
- A chronological memory constellation or connected timeline can be the signature visual.
- Each memory should remain a readable record with its date, title and details.
- Use warm starlight/gold sparingly for selected meaningful moments.
- Do not invent memories, image thumbnails or emotional interpretations.
- Make adding a memory simple and mobile-friendly.
- Never pressure parents to record daily or maintain a streak.

### 5.7 Quick add, edit, forms and overlays

- Preserve every existing configured quick-entry and update form.
- Use a mobile bottom sheet and a suitably sized desktop dialog/popover.
- Keep labels, required-field indicators, validation messages and confirmation behavior clear.
- Maintain safe keyboard/focus behavior, Escape dismissal where suitable, and focus return to the invoking control.
- Never silently change a form's target source or writable fields.
- Preserve duplicate-submission protection and server-side write validation.
- Privacy mode must continue to mask personal data in every relevant view and overlay.

## 6. Living Cosmos animation system

### 6.1 Composition

Use one shared ambient scene, rendered behind the application content:

~~~text
Z-INDEX / LAYER ORDER

Top       Modals, menus, forms, tooltips, focus rings
          Header, navigation, buttons and interactive content
          Cards, charts, tables, lists and text
          Optional low-opacity decorative planetary silhouettes
          Particle constellation canvas (pointer-events: none)
          Fluid-inspired gradients / nebula texture
Bottom    Cosmic base background
~~~

The canvas must be decorative and use pointer-events: none. Pointer/touch events are observed through a safe listener on the relevant application surface; they must never block native scrolling, text selection, buttons or form interaction.

### 6.2 Fluid Dynamics — slow atmospheric movement

Create a flow-field-inspired movement, not a heavy full fluid simulation.

- Use a few broad, softly blurred gradients or low-resolution animated fields.
- Let the light move slowly in curved, organic paths.
- Create a sense of flowing currents rather than visible smoke or fast waves.
- Avoid high-frequency flicker, hard edges, strong contrast and constant color cycling.
- Pointer proximity may softly bend or displace the local current.
- The effect should be visible mostly in negative space and at the edges of content.

### 6.3 Particle Constellation — restrained interactivity

- Use a modest adaptive particle count based on viewport size and performance.
- Particles drift slowly with varied but bounded velocities.
- Connect only nearby particles, with short, faint lines; never draw a dense network across the entire screen.
- A pointer can gently repel or attract nearby points; keep the force subtle and temporary.
- A tap can create a short-lived expanding ripple or glow.
- Particles return smoothly to their normal motion.
- Avoid stars passing directly over dense text, charts, form fields or important controls.
- Do not encode private records, medical values, financial amounts or child status as individual nodes.

### 6.4 Planets and distant stars

- Use a few small, distant planetary silhouettes or orbital glows as rare visual anchors.
- Keep them low contrast, slow and mostly stationary or gently drifting.
- Never make planets bounce, spin rapidly, chase the pointer or compete with text.
- Do not use a full-screen galaxy photograph as a permanent background; it will reduce readability and feel static.
- Use CSS gradients and simple drawing where possible instead of shipping large background images.

### 6.5 Context-aware motion

Data-driven animation should only call attention to a real change:
- Newly saved memory: a small, brief star illumination near the Journal destination or relevant memory section.
- Newly added timeline item: a short, subtle highlight on the actual new record.
- Growth chart: animate the existing chart line/points into view, without distorting values or axes.
- Upcoming care item: a restrained status pulse on the actual reminder, not a persistent flashing alert.
- Navigation: a quiet shift of the active constellation accent, not a dramatic scene transition.

Do not animate an entire screen every time a user changes tabs. Avoid motion that could suggest a value has changed when it has not.

### 6.6 Performance and accessibility requirements

- Prefer Canvas 2D and CSS gradients. Do not add WebGL or a third-party particle engine unless a measured need justifies it.
- Maintain one animation loop and one canvas instance, not one loop per card or screen.
- Handle devicePixelRatio carefully and cap the effective render resolution on high-density devices.
- Resize via a debounced/resolution-aware handler and clean up listeners.
- Pause or substantially reduce animation when the page is hidden or the app is backgrounded.
- Provide low-motion and off settings. Honor prefers-reduced-motion automatically.
- Keep an adaptive low-power mode for small/slow devices.
- Do not create animation timers that accumulate after navigation or repeated initialization.
- Aim for a stable 30–60 fps when active on capable devices, but degrade gracefully instead of burning battery to hit a number.
- Avoid continuous expensive blur/filter operations across large full-screen layers.
- Ensure text and controls meet readable contrast requirements on top of every background state.
- The app must remain fully usable when the canvas fails, is unsupported, is disabled or is paused.

## 7. Loading, transitions and empty states

### Loading experience

- Use a quiet cosmic glow and a few slowly appearing stars.
- Loading copy should be reassuring, short and factual: for example, “Gathering your family’s journey…”
- Do not fake progress percentages or show an endless high-energy animation.
- Keep the retry/error path available and understandable.
- When data arrives, transition the content in gently; avoid content jumps where possible.

### Screen transitions

- Use short opacity/position transitions with restrained distance.
- Preserve scroll and navigation expectations.
- Respect reduced motion by removing nonessential transitions.
- Never delay an action or data response just to finish an animation.

### Empty states

- Explain what the section is for and whether data is not yet recorded, unavailable or disabled.
- Offer a relevant configured quick action where available.
- Do not seed fake examples into live user views.
- Do not make missing data look like failure or parental neglect.

## 8. Configuration and maintainability

- Continue using APP CONFIG as the source of screen, source, field, form, chart and screen-order configuration.
- New cosmetic settings must have safe defaults so older workbooks continue to work.
- Consider optional settings only if they solve a real use case, for example:
  - COSMIC_EFFECTS_ENABLED
  - COSMIC_EFFECTS_INTENSITY (OFF / LOW / BALANCED)
  - THEME_MODE (DARK / LIGHT / SYSTEM), only if compatible with existing theme behavior
- Do not add settings just to expose every particle parameter. Keep tuning constants internal unless a family user genuinely needs to control them.
- If settings are added, update the configuration parser/defaults, setup/sync behavior, documentation and tests consistently.
- Keep the rendering engine isolated from the data layer.
- Keep visual components independent of spreadsheet column names. Use existing server payload metadata and registries.
- Avoid large inline HTML strings growing further. If a small refactor makes component rendering clearer, perform it carefully and validate the output.
- Keep dependencies and deployment steps minimal. This is an Apps Script HtmlService application, not a conventional SPA build pipeline.

## 9. Implementation phases and deliverables

### Phase 0 — Baseline and inventory

1. Read the complete repository and this document.
2. Map all current client functions, navigation paths, forms, chart renderers, state, CSS selectors, server endpoints and payload shapes.
3. Identify required DOM IDs and CSS hooks used by JavaScript.
4. Run npm test before changes and record the baseline.
5. Identify confirmed dead code, duplicate styles, unused images or dependencies. Do not infer that a file is disposable from its name alone.

**Deliverable:** implementation inventory and baseline test result.

### Phase 1 — Design system and responsive shell

1. Introduce centralized color, spacing, typography, radius, elevation and motion tokens.
2. Redesign the application shell for desktop and mobile.
3. Implement responsive side navigation on wide screens and compact bottom navigation on mobile.
4. Preserve configured screen order and enablement.
5. Implement dark cosmic mode and coherent dawn-inspired light mode.
6. Check accessibility, contrast, keyboard and safe-area behavior.

**Deliverable:** coherent application framework with navigation working.

### Phase 2 — Ambient scene engine

1. Add one isolated, reusable Canvas 2D scene.
2. Implement slow flow-field-inspired particle motion and subtle constellation links.
3. Add optional pointer/touch ripples without blocking user interactions.
4. Add adaptive quality, visibility pause, resize handling, cleanup and reduced-motion behavior.
5. Add graceful fallback and an explicit low/off setting.
6. Measure performance on a realistic phone viewport and desktop.

**Deliverable:** production-conscious ambient environment.

### Phase 3 — Home dashboard

1. Redesign the Home hero and family journey summary.
2. Improve the hierarchy of care reminders, useful insights and configured sections.
3. Preserve growth charts, family appreciation and navigation links.
4. Integrate optional AI only under existing availability, privacy and consent rules.
5. Remove redundant visual repetition, not useful data.

**Deliverable:** fully working new Home screen.

### Phase 4 — Remaining destinations

Redesign Care, Explore, Future and Journal using the screen specifications above. Preserve each destination's configured data, filters, search, charts, quick actions and edits.

**Deliverable:** all configured destinations redesigned consistently.

### Phase 5 — Interaction polish

- Quick add and edit surfaces.
- Loading, error, retry and empty states.
- Meaningful but restrained data-driven motion.
- Responsive chart treatment.
- Focus, hover, touch, selection and keyboard states.
- Privacy-mode behavior across every screen and overlay.

**Deliverable:** finished interaction system.

### Phase 6 — Validation and delivery

- Run npm test after every meaningful refactor and at completion.
- Run available Apps Script dry-run checks where the connected workbook environment is available; do not claim they ran if only static tests ran.
- Verify every existing navigation destination and configured form.
- Verify create/edit flows only in a safe test workbook or with explicit test records and cleanup.
- Test privacy mode, AI disabled, AI unavailable, AI consented and privacy-enforced states.
- Test current and older APP CONFIG compatibility.
- Test small phone, large phone, tablet and desktop widths.
- Test reduced motion, canvas disabled, tab hidden/resumed and resize behavior.
- Inspect for console errors, duplicate event listeners, orphaned timers and rendering regressions.
- Update README only where necessary to link to this specification and explain the redesign.
- Commit focused changes to the existing **main** branch. Do not create a feature branch or pull request unless explicitly requested.

**Deliverable:** production-ready redesign with verified regression results and a concise change summary.

## 10. Acceptance criteria

The work is not complete merely because it looks visually impressive.

### Visual quality
- The app reads as a premium, calm Living Cosmos experience.
- Fluid atmosphere, particles and planets feel like one design language.
- The visual layer remains behind content and never reduces readability.
- Cards, typography, spacing, navigation and charts are consistent.
- Light mode is intentionally designed rather than inverted.

### Usability
- All five current destinations remain available when enabled by configuration.
- Desktop and mobile use layouts designed for their viewport.
- Every important action is reachable and understandable.
- Search, grouping, chart interactions, quick add, editing and refresh still work.
- Empty, loading and error states remain helpful.

### Data, privacy and safety
- No workbook structure or data meaning changes without a concrete requirement.
- No invented child, care, memory or financial data appears.
- Existing server-side authorization and privacy behavior remain intact.
- AI remains off unless its existing explicit enablement and external-processing consent requirements are met.
- No sensitive information is exposed by animation, labels, debug output or client-side shortcuts.

### Engineering
- Existing Apps Script endpoints and payload contracts are preserved unless a tested compatibility change is necessary.
- No required file is removed.
- No dependency is added without a clear, documented reason.
- Animation has one managed lifecycle and a safe fallback.
- Reduced-motion and low-power behavior work.
- npm test passes.
- The final commit is on main and the commit hash is reported accurately.

## 11. Repository hygiene — remove noise without damaging the project

The goal is a smaller, clearer, more maintainable repository—not an artificially low file count.

Keep all files required to deploy, validate, operate or understand the app. In particular, do not delete:
- Apps Script source files.
- Index.html, JavaScript.html or Styles.html.
- appsscript.json.
- Workbook template.
- AI integration and privacy documentation.
- Tests.gs, scripts/validate.mjs or the CI workflow.
- package.json or any referenced test/validation asset.

Before removing anything:
1. Search all code, documentation, manifests and workflow references.
2. Confirm it is not required by Apps Script file naming, HTML include calls, test tooling or deployment.
3. Confirm it contains no unique configuration, data mapping or documentation.
4. Remove only files proven unused or generated, and explain each deletion.
5. Do not delete or rewrite the workbook template to make the repository look cleaner.
6. Never commit live family data, credentials, API keys, deployment secrets or private exports.

Consolidate documentation rather than creating several overlapping redesign plans. This document is the single redesign specification. Keep the existing AI integration guide because it documents a distinct operational/security concern.

## 12. Detailed Gemini implementation prompt

Copy the prompt below into Gemini after giving it access to this repository. Treat this document as the approved specification, not as optional inspiration.

---

### GEMINI PROMPT — IMPLEMENT THE LIVING COSMOS REDESIGN

You are the lead product designer, senior frontend engineer and quality owner for the **Growing Together** repository:

https://github.com/asish312/GrowingTogether

Your task is to inspect the entire repository, understand how the existing application works, and implement the approved **Living Cosmos — Fluid Constellations & Organic Discovery** redesign described in this document.

This is an implementation task, not a request for another proposal. Do not stop after producing recommendations, mockups or a partial CSS theme. Work through the repository, implement the redesign, test it, clean only proven-unused clutter and commit the completed changes to the existing **main** branch.

#### A. Read before editing

1. Read this complete file: docs/LIVING_COSMOS_REDESIGN.md.
2. Read the complete README and all source files, including server-side Apps Script files, frontend HTML/CSS/JavaScript, manifest, workbook-related documentation, package scripts, tests and CI workflow.
3. Map current rendering functions, global state, DOM IDs, CSS class dependencies, event handlers, navigation, screen configuration, payload contracts, charts, forms, privacy controls and AI integration.
4. Run the existing npm test and record its result before editing.
5. Inspect the current workbook template and configuration expectations only as needed to understand the app. Do not alter the workbook structure or populate it with personal data.
6. Identify any mismatch between this specification and the real repository. The repository's working behavior and this specification both matter; do not make assumptions based only on file names.

#### B. Implementation objective

Build a distinctive, premium family companion with:
- A deep midnight-blue / indigo universe.
- Slow, soft, fluid-inspired atmospheric movement.
- A restrained, interactive particle constellation.
- A few distant planetary forms and subtle stars.
- Clean glass-like surfaces with high text contrast.
- A carefully designed dawn-inspired light theme.
- A true responsive desktop layout and a compact mobile layout.
- Contextual animation that responds to real UI/data events without distracting from care records, charts or family memories.

Combine Fluid Dynamics, Particle Constellation and Blue Universe into one coherent system. Do not implement three unrelated background layers or produce a generic sci-fi game dashboard.

The application title and promise remain:
**Growing Together**
**A Journey of Care, Discovery & Possibilities**

#### C. Preserve all existing behavior

Treat this as a UI and maintainability transformation, not permission to replace the backend.

Preserve:
- Google Apps Script + Google Sheets architecture.
- APP CONFIG-driven screens, sources, fields, forms, charts and display order.
- Current Home, Care, Explore, Future and Journal functionality.
- All configured sources and workbook mappings.
- Quick-add, edit, validation, search, grouping, navigation and refresh behavior.
- Growth charts, chart interactions and meaningful analytics.
- Family reflections, memories and appreciation features.
- Loading, error and retry states.
- Privacy toggle and server-enforced privacy behavior.
- AI provider abstraction, exact source/field allowlists, opt-in and external-processing consent gates.
- Authorization allowlist and fail-closed behavior.
- Existing Apps Script manifest scopes and signed-in-user execution model.
- Existing automated tests and CI validation.

Do not weaken security or make private fields visible in the browser to simplify the UI. Do not enable AI by default. Do not send health, financial or identifying information to an AI provider unless existing explicit configuration and consent rules allow it.

Do not change the workbook schema or data meaning. Do not hardcode screen names, sheet names, headers, child details or example records into production rendering.

#### D. Build the experience, not just the background

Implement the global responsive shell:
- Desktop: compact persistent side navigation and a balanced content region with useful whitespace.
- Mobile: compact header and reachable bottom navigation, with a deliberate overflow approach when configured screens exceed available width.
- Navigation must be generated from enabled APP CONFIG screen definitions.
- Maintain safe-area spacing, keyboard access, focus visibility and touch-friendly controls.

Implement each destination according to this specification:
- Home: welcoming hero, family journey summary, useful care reminders, meaningful insights, relevant charts, family appreciation and optional AI.
- Care: immunisation, upcoming/due status, growth records, charts, units, dates and supporting care history.
- Explore: skills, learning, play, life skills, culture, digital/AI literacy and mindful discovery; preserve search and group-by.
- Future: opportunities, education planning, documents, milestones and financial records/projections with assumptions clearly stated.
- Journal: memories, family reflections, capabilities, milestones and little wins, with a readable chronological memory experience.

Avoid excessive cards. Use clear content hierarchy, purposeful sections and contextual supporting panels. Do not hide meaningful information in decorative interactions.

#### E. Build one responsible ambient animation engine

Prefer a small, isolated Canvas 2D implementation with CSS gradients:
- One shared canvas and one managed animation loop.
- Slow flow-field-inspired particle movement.
- Sparse proximity-based constellation lines.
- Subtle pointer influence and brief touch ripples.
- Low-contrast, distant stars and a few restrained planetary accents.
- Adaptive particle count and render resolution.
- Pause or reduce animation when document visibility is hidden.
- Respect prefers-reduced-motion and provide a low/off mode.
- Clean up listeners and animation resources on teardown/reinitialization.
- Never block pointer, touch, scroll, selection, forms or navigation.
- Canvas must be decorative, behind content and gracefully optional.
- Keep animation away from dense text and important controls.
- Do not use WebGL, a third-party animation library or a new framework unless you can demonstrate a real measured need and explain the trade-off.

Keep the animation subtle. The app should look finished and remain usable even when animation is completely disabled.

#### F. Data-driven motion must be truthful

Use animation only to reinforce actual interface events:
- A saved memory may briefly illuminate its real Journal entry.
- A newly added timeline item may receive one restrained highlight.
- Growth charts may animate their existing data into view.
- An upcoming care item may receive a gentle status emphasis.

Never fabricate progress, records, health values, projections or memory events. Never encode personal or sensitive information into particle positions, labels or visual effects. Do not use motion to imply a measurement or status has changed when it has not.

#### G. Configuration and backward compatibility

Keep the existing APP CONFIG model. If a cosmetic preference is genuinely necessary, add a safe default and make sure existing workbooks continue to load without requiring a manual migration. If you add settings, update all relevant defaults, setup/sync handling, documentation and tests.

Do not expose dozens of particle tuning values. Keep nonessential animation constants inside the animation module. The app must work with an older APP CONFIG sheet and with cosmic effects disabled.

#### H. Repository hygiene

The user asked to remove unnecessary clutter, not essential project files.

- Inspect references before deleting any file.
- Remove only assets, code or documentation that are conclusively unused, duplicated or generated.
- Do not delete core Apps Script files, the workbook template, AI/security documentation, tests, package scripts or CI.
- Do not replace the README with a redesign-only document; add a concise link to this specification and preserve operational setup instructions.
- Avoid adding multiple overlapping design-plan files.
- Do not add a dependency merely for convenience.
- Do not commit credentials, keys, private family data, live exports or deployment secrets.
- Report every deletion and why it was safe.

#### I. Test continuously and at the end

Run npm test before editing and after each major refactor. Extend scripts/validate.mjs with focused assertions for new functionality where appropriate, but do not create brittle tests that only check arbitrary CSS wording.

Validate:
1. JavaScript syntax and HTML/script parsing.
2. All existing security/privacy/AI assertions remain valid.
3. Configured navigation destinations render and can be reached.
4. Quick-add and edit surfaces still use configured forms and server endpoints.
5. Search, grouping, refresh and chart interactions remain functional.
6. Growth chart axes, labels and values remain readable.
7. Privacy mode masks data across Home, all screens, forms and overlays.
8. AI disabled/unavailable/consented states behave according to existing gates.
9. Older configuration defaults remain compatible.
10. Canvas disabled, reduced-motion, low-power and hidden-tab cases work.
11. Resizing and repeated navigation do not create duplicate animation loops, timers or listeners.
12. No new console errors, missing assets, dead controls or broken IDs.
13. Mobile, tablet and desktop layouts remain readable and usable.

Run Apps Script workbook dry-run functions only when the connected Apps Script environment is actually available. Do not claim live workbook tests were run if you only ran static repository tests. Do not run destructive write tests against a live family workbook.

If browser preview or screenshot tooling is available, inspect actual Home, Care, Explore, Future and Journal at phone and desktop widths. Fix visible issues before declaring completion.

#### J. Git workflow and completion

- Work directly on the existing **main** branch as requested.
- Do not create a feature branch or pull request.
- Inspect git status and current HEAD before editing.
- Keep commits focused and descriptive.
- Do not overwrite unrelated concurrent changes.
- Commit only after tests pass and the final diff has been reviewed.
- Report the final commit hash and changed files.
- Report tests actually run and their outcomes.
- Report files deleted and the evidence that they were unused.
- Clearly disclose any work that could not be tested or completed.

#### K. Definition of done

The task is complete only when:
- The visual design is recognizably the approved Living Cosmos direction.
- All five existing app destinations and existing workflows remain functional.
- Desktop and mobile layouts are intentionally designed.
- Ambient effects are subtle, adaptive, accessible and optional.
- Data, privacy, authorization and AI safeguards remain intact.
- No essential repository files have been removed.
- No unnecessary framework or heavy dependency has been introduced.
- npm test passes.
- The final changes are committed to main.
- The completion report includes the commit hash, test evidence, change list, deletion list and known limitations.

**Do not respond with another high-level plan instead of implementing. Inspect, design, implement, test, review and commit.**

---

## 13. Final direction

Growing Together should feel like a quiet universe that is slowly opening alongside a child's life. Its beauty should invite parents in; its structure should help them act; its records should preserve what matters.

**The stars are the atmosphere. The family journey is the story.**
