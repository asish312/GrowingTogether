# Growing Together — Architecture

## Design Philosophy

Growing Together separates **workbook integrity**, **experience & personality (Stage 1)**, and **optional AI storytelling (Stage 2)** so the family app stays fast, calm, private, and completely dependable even offline or without an AI key.

```mermaid
flowchart TD
  A[Private Google Sheets Workbook] --> B[SpreadsheetRepository.gs]
  A --> C[AppConfig.gs]
  B --> D[DataService.gs]
  C --> D
  E[Security.gs] --> F[Code.gs Web App & RPCs]
  D --> F
  D --> G[AIAdvisor.gs - Optional Stage 2]
  F --> H[Index.html + Styles.html + JavaScript.html]
  H --> I[Adaptive 24-30 FPS Midnight Blue Sky Canvas]
  H --> J[Journey Constellation & Screen Charts]
  H --> K[Stage 1 Lumi Companion - Priorities, Jar, Empty Box, Reflection]
  G --> K
```

## Module Map (`src/`)

| File | Responsibility |
|---|---|
| `src/Code.gs` | Serves `Index.html` via `HtmlService`, issues per-session tickets, and exposes config-driven RPC endpoints. |
| `src/AppConfig.gs` | Parses `APP CONFIG` blocks (`A`–`F`, Charts, Appreciation), upgrades legacy defaults cleanly, and provides `setupAppConfig()` / `syncMissingAppSettings()`. |
| `src/SpreadsheetRepository.gs` | Reads sheet ranges with header mapping, buffers sheets per execution, protects formula cells, and performs locked `APPEND` / `UPDATE` writes. |
| `src/DataService.gs` | Aggregates screen payloads (`HOME`, `CARE`, `EXPLORE`, `FUTURE`, `JOURNAL`), WHO 50th & financial trajectories, Journey Constellation graph, Stage 1 Lumi Companion context, and daily Bhagavad Gita verses. |
| `src/AIAdvisor.gs` | Optional Stage 2 Gemini Story Advisor (`GEMINI_API_KEY` via Script Properties). Strictly read-only, non-technical, grounded in verified facts and the Personal Philosophy, with deterministic Stage 1 offline fallback. |
| `src/Security.gs` | Enforces `ALLOWED_USERS`, validates web session tickets, redacts personal/ID fields in Privacy Mode, prevents formula injection, and guards against duplicate submissions. |
| `src/Utilities.gs` | IST date formatting, central DOB age calculation, ISO week keys, HTML escaping, and standard API response envelopes. |
| `src/Tests.gs` | Apps Script dry-run, companion/advisor check, and live quick-entry round-trip test + cleanup utilities. |
| `src/Index.html` | Responsive desktop sidebar + mobile 5-tab bottom-nav shell, Living Sky `<canvas>`, Quick Entry modal, and Lumi drawer. |
| `src/Styles.html` | Midnight Blue / Indigo Living Sky (Dark) and Frosted Daylight (Light) theme tokens, frosted glass surfaces, and `prefers-reduced-motion` rules. |
| `src/JavaScript.html` | Adaptive 24–30 FPS sky renderer, interactive Journey Constellation, SVG charts, and Stage 1/2 Companion UI state (`localStorage`). |

## Stage 1 vs. Stage 2 Companion Boundary

- **Stage 1 — Living Companion (`Lumi`)**: Zero external API keys required. Powers context-aware English greetings, 7-day consistency streak, **Today's 2–3 Priorities** (+ Batch List), **Thumbs-Up-in-the-Jar** small & recovery wins, **The Empty Box** relationship prompts *(attributed to J. Allan Petersen)*, **10 Personal Rules to Live By**, **7 Daily Evening Reflection** questions, and the **Daily Bhagavad Gita** blessing.
- **Stage 2 — Gemini Story Advisor (`AIAdvisor.gs`)**: Optional intelligence layer activated only when `GEMINI_API_KEY` is present in Script Properties. Never writes to the workbook and always separates verified workbook facts from story reflections.

## Performance & Accessibility Guardrails

- Ambient sky canvas targets **24–30 FPS** (`~38ms` tick) and adaptively slows down (`~46ms`) if frames exceed budget.
- Zero `touchmove` / `pointermove` listeners on the background canvas so mobile scrolling never stutters.
- Automatically pauses when Light Mode is active, the browser tab is hidden, `prefers-reduced-motion: reduce` is enabled, or the user toggles Living Sky Motion off.
