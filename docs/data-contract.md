# Growing Together — Data Contract

## 1. Workbook & `APP CONFIG` Contract

Growing Together reads all configuration dynamically from the `APP CONFIG` sheet without hardcoding cell coordinates for data rows:

- **Block `A. APP SETTINGS`**: Key-value runtime settings (`APP_NAME`, `APP_SUBTITLE`, `DOB_SHEET`, `DOB_CELL`, `TIME_ZONE`, `DATE_FORMAT`, `CURRENCY_SYMBOL`, `CACHE_TTL_SECONDS`, `DEFAULT_THEME`, `HIDE_PERSONAL_DATA`, `DAILY_QUOTE_ENDPOINT`, `WELCOME_MESSAGES`, `ALLOWED_USERS`, `LITTLE_WINS_ENABLED`, `LITTLE_WINS_TITLE`, `COMPANION_ENABLED`, `AI_ENABLED`, `AMBIENT_SKY_ENABLED`).
- **Block `B. SCREEN REGISTRY`**: Maps `Screen Key` (`HOME`, `CARE`, `EXPLORE`, `FUTURE`, `JOURNAL`), `Display Name`, `Icon Key`, `Enabled`, `Display Order`, `Description`.
- **Block `C. SOURCE REGISTRY`**: Maps each `Source Key` to a worksheet (`Source Sheet Name`), `Header Row`, `First Data Row`, `Primary Field Header`, and `Write Mode` (`READ_ONLY`, `APPEND_ONLY`, `UPDATE_ONLY`).
- **Block `D. FIELD REGISTRY`**: Defines per-column visibility, display label, field type (`text`, `textarea`, `date`, `number`, `currency`, `select`, `boolean`), `Editable`, `Sensitive`, `Required`, and `Options` (comma-separated dropdown choices so forms work even before rows exist).
- **Block `E. QUICK ACTION REGISTRY`**: Declares approved `APPEND` and `UPDATE` forms (`ADD_MEMORY`, `LOG_EXPLORATION`, `LOG_SMALL_WIN`, `RECORD_CHALLENGE`, `RECORD_INVESTMENT`, `LOG_HEALTH_VISIT`, `RECORD_VACCINE`, `LOG_GROWTH_CHECKUP`, `UPDATE_DOCUMENT`, `COMPLETE_MILESTONE`, `UPDATE_FINANCIAL_ACCOUNT`, `LOG_MINDFUL_PRACTICE`, `ADD_COMPANION_ENTRY`).
- **Block `F. STATUS / DISPLAY REGISTRY`**: Maps status values (`Done`, `Due Soon`, `Overdue`, `Upcoming`, `Completed`, `Enjoying`, etc.) to UI tones (`success`, `warning`, `danger`, `info`, `neutral`).

## 2. Central DOB & Formula Protection

- Central Date of Birth is read from `SETUP & MASTER DATA!B6` (configurable via `DOB_SHEET` / `DOB_CELL`).
- Columns containing spreadsheet formulas (`_formulaColumns`) or prefixed with `🔒` are protected: `SpreadsheetRepository.appendRecord_` and `updateRecord_` inspect target row formulas and throw if a write targets a formula cell.
- All string inputs pass through `Security.sanitizeInput_`, prefixing leading `=`, `+`, `-`, or `@` with `'` to neutralize formula injection.

## 3. Public Apps Script RPC Endpoints (`src/Code.gs`)

| Function | Purpose | Mutates Sheet? |
|---|---|---|
| `doGet(e)` | Renders `Index.html` and issues `sessionTicket` | No |
| `getInitialAppData(sessionTicket)` | Bootstraps settings, screens, forms, quote, and all enabled screen payloads | No |
| `getScreenData(screenKey, sessionTicket)` | Fetches a single screen payload | No |
| `getRemainingScreensData(excludeScreenKey, sessionTicket)` | Pre-fetches remaining screens | No |
| `getNextVedicQuote(sessionTicket)` | Fetches a random mindful Bhagavad Gita verse | No |
| `submitQuickEntry(formKey, formValues, requestToken, sessionTicket)` | Validates and writes an `APP CONFIG`-approved row | Yes |
| `getCompanionStoryBrief(sessionTicket)` | Stage 2 Gemini story brief (falls back to Stage 1 offline story) | No |
| `askCompanionAdvisor(question, history, sessionTicket)` | Stage 2 Gemini Q&A reflection (falls back to Stage 1 offline story) | No |
| `refreshAppData(sessionTicket)` | Clears script caches and reloads initial app data | No |
| `setupAppConfig()` | Initializes `APP CONFIG` if missing | `APP CONFIG` only |
| `syncMissingAppSettings()` | Appends missing settings & upgrades legacy `APP_NAME` / `WELCOME_MESSAGES` | `APP CONFIG` only |

## 4. Client Browser Storage (`localStorage`)

Stage 1 Living Companion state stays private to the user's browser under `gt_*_v2` keys:
- `gt_theme_v2`, `gt_sky_motion_v2`
- `gt_daily_priorities_v2` (capped at 3 daily must-finish priorities)
- `gt_batch_tasks_v2` (quick-task parking list)
- `gt_thumbs_up_jar_v2` (local small & recovery wins)
- `gt_streak_days_v2` (7-day consistency check-ins)
- `gt_empty_box_notes_v2` (relationship deposits)
- `gt_evening_reflections_v2` (7-prompt evening check-in by ISO date)
