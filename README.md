# Growing Together

**A Journey of Care, Discovery & Possibilities** — a config-driven Google Apps Script family companion connecting child health, curiosity, memories, future planning, and everyday life philosophy inside a calm, living digital space.

## Key Capabilities

- **Midnight Blue Living Sky & Frosted Daylight**:
  - **Dark Mode**: Deep midnight-blue / indigo sky with adaptive **24–30 FPS** twinkling stars, subtle aurora curtains, faint constellation threads, and frosted translucent glass cards.
  - **Light Mode (Frosted Daylight)**: Warm ivory, forest sage, and subtle gold editorial aesthetic with zero canvas overhead.
  - Automatically pauses motion when the tab is hidden, Light Mode is active, or `prefers-reduced-motion` is enabled.
- **Responsive Desktop & Mobile Shell**:
  - **Desktop (`>= 900px`)**: Persistent sidebar, 2-column hero + **Journey Constellation**, 4-column KPI strip, and side-by-side analytical charts.
  - **Mobile (`< 900px`)**: Floating 5-tab bottom navigation, comfortable `44px+` touch targets, and portrait-friendly charts.
- **Journey Constellation**: Interactive star map on `HOME` linking **Care & Growth**, **Explore & Skills**, **Future & Horizon**, and **Journal & Wins**.
- **Stage 1 Living Companion (`Lumi`)**:
  - **Today's 2–3 Priorities** + Batch List (*Finish What You Start* & *Set Daily Priorities*).
  - **Thumbs-Up-in-the-Jar** (*Our Little Wins* + one-tap recovery wins).
  - **The Empty Box Philosophy** *(attributed to J. Allan Petersen)* appreciation prompts & deposits.
  - **10 Personal Rules to Live By**, **7-Question Daily Reflection**, **7-Day Consistency Strip**, English rotating welcomes, and **Daily Bhagavad Gita** wisdom.
- **Stage 2 Gemini Story Advisor (`src/AIAdvisor.gs`)**: Optional `GEMINI_API_KEY`-powered family storyteller strictly separated from Stage 1 and strictly read-only on workbook data.

## Repository Structure

```text
GrowingTogether/
├── src/
│   ├── appsscript.json
│   ├── Code.gs
│   ├── AppConfig.gs
│   ├── SpreadsheetRepository.gs
│   ├── DataService.gs
│   ├── AIAdvisor.gs
│   ├── Security.gs
│   ├── Tests.gs
│   ├── Utilities.gs
│   ├── Index.html
│   ├── Styles.html
│   └── JavaScript.html
├── tests/
│   ├── companion.test.js
│   └── fixtures/
│       └── workbook-fixture.json
├── docs/
│   ├── architecture.md
│   └── data-contract.md
├── .clasp.json
├── package.json
└── README.md
```

## Quick Start & Verification

### 1. Run Offline Automated Verification (Zero Google Sheet Required)
```bash
npm test
```
Executes `node tests/companion.test.js` to validate Apps Script syntax, `HtmlService` scriptlets, `AppUtils`, `Security`, `AppConfig`, `DataService` payloads, `AIAdvisor` Stage 1 fallback, and responsive/accessible UI contracts.

### 2. Deploy to Google Apps Script
1. Open your bound/connected Google Apps Script project (or set your `scriptId` in a local `.clasp.json` and run `clasp push`).
2. Copy all files from `src/` into the Apps Script project (`Code.gs`, `AppConfig.gs`, `SpreadsheetRepository.gs`, `DataService.gs`, `AIAdvisor.gs`, `Security.gs`, `Utilities.gs`, `Tests.gs`, `Index.html`, `Styles.html`, `JavaScript.html`, and `appsscript.json`).
3. Run `syncMissingAppSettings()` (or `setupAppConfig()` on a fresh sheet) inside Apps Script.
4. Run `runAllTests()` in `Tests.gs` to verify live sheet configuration and quick-entry round-trip safety.
5. *(Optional Stage 2 AI)* Add `GEMINI_API_KEY` to **Project Settings → Script Properties** to enable Gemini story briefs and Q&A inside **Lumi**.
