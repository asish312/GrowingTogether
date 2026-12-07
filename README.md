# Growing Together

**A Journey of Care, Discovery & Possibilities**

Growing Together is a mobile-friendly family life tracker built with Google Apps Script and Google Sheets. The workbook remains the source of truth; screens, sources, fields, forms, charts, and settings are driven by the `APP CONFIG` worksheet.

The product is designed to help parents notice meaningful moments, support care, create opportunities for exploration, and preserve memories—not to turn childhood into a checklist or competition.

## Architecture

- **Google Apps Script** serves the web app and validates all reads and writes.
- **Google Sheets** stores the family workbook and the dynamic `APP CONFIG` registry.
- **AppConfig.gs** loads screens, sources, fields, forms, charts, and feature settings.
- **SpreadsheetRepository.gs** reads and writes by header name, protects formula columns, and uses execution-level caching.
- **DataService.gs** assembles screen payloads and analytics.
- **Security.gs** enforces the configured access list, redacts configured personal data, and sanitizes writes.
- **AiService.gs** provides optional provider-neutral AI support with explicit consent and exact source/field allowlists.
- **JavaScript.html / Styles.html** render the responsive client.

## AI companion

AI is optional and disabled by default. It is an additive parent-support feature; the tracker continues to work without an AI provider or API key.

Supported providers:
- Gemini
- OpenAI
- Anthropic

AI can help with family reflections, play and exploration ideas, and summaries of explicitly approved tracker records. It must not diagnose, prescribe, interpret clinical measurements, predict a child's future, rank the child, or impose goals and streaks.

### Privacy gates

AI requests are rejected unless both settings are enabled:

- `AI_ENABLED = TRUE`
- `AI_EXTERNAL_PROCESSING_CONSENT = TRUE`

The request context is further restricted by two exact allowlists:

- `AI_ALLOWED_SOURCE_KEYS`: comma-separated source keys.
- `AI_CONTEXT_FIELDS`: semicolon-separated source-to-field mappings, with comma-separated exact header names.

Example syntax (replace every example source and header with exact values from your own workbook):

```text
AI_ALLOWED_SOURCE_KEYS = MEMORIES_MILESTONES,SKILLS_ACTIVITIES
AI_CONTEXT_FIELDS = MEMORIES_MILESTONES:Date,Category,Memory;SKILLS_ACTIVITIES:Domain,Activity,Status
```

Only the configured fields are sent. Fields marked sensitive and headers that appear to contain identifying details are excluded automatically. Health-related and financial sources are excluded unless their separate inclusion settings are explicitly enabled. Keep those settings false unless you have a clear reason and have reviewed the provider's data handling terms.

AI responses are returned to the app and are not written back to the workbook. The AI API key is never stored in the spreadsheet.

## Setup

1. Open the Google Sheet that contains the family workbook.
2. Open **Extensions → Apps Script** and add the repository's `.gs` and HTML files to the Apps Script project.
3. Set `DEFAULT_SPREADSHEET_ID` in **Project Settings → Script Properties** if the script is not bound to the workbook.
4. Run `setupAppConfig()` once for a new workbook. For an existing configuration, run `syncMissingAppSettings()` to append newly introduced settings without replacing existing values.
5. Review `APP CONFIG`, especially `ALLOWED_USERS`, source mappings, editable fields, and privacy settings.
6. Deploy the Apps Script project as a web app using the access model appropriate for the family. Do not use public access for a workbook containing personal family information.

### Enable AI only when ready

1. In **Apps Script → Project Settings → Script Properties**, add `AI_API_KEY` with the API key for the selected provider.
2. In `APP CONFIG`, set the provider and model.
3. Set exact source and field allowlists after reviewing the workbook headers.
4. Review the external provider's privacy and retention terms.
5. Only then set `AI_EXTERNAL_PROCESSING_CONSENT = TRUE` and `AI_ENABLED = TRUE`.
6. Run `dryRunAiConfiguration()` from the Apps Script editor before trying the AI card.

The AI feature uses the following settings in `APP CONFIG`:

| Setting | Purpose | Default |
|---|---|---|
| `AI_ENABLED` | Master feature switch | `false` |
| `AI_EXTERNAL_PROCESSING_CONSENT` | Explicit external-processing gate | `false` |
| `AI_PROVIDER` | `GEMINI`, `OPENAI`, or `ANTHROPIC` | `GEMINI` |
| `AI_MODEL` | Provider model identifier | `gemini-2.5-flash` |
| `AI_ALLOWED_SOURCE_KEYS` | Exact allowed workbook sources | empty |
| `AI_CONTEXT_FIELDS` | Exact allowed headers per source | empty |
| `AI_INCLUDE_HEALTH_DATA` | Additional gate for health sources | `false` |
| `AI_INCLUDE_FINANCIAL_DATA` | Additional gate for financial sources | `false` |
| `AI_MAX_CONTEXT_ROWS` | Maximum records per source | `20` |
| `AI_MAX_CONTEXT_CHARS` | Maximum context size | `7000` |
| `AI_MAX_PROMPT_CHARS` | Maximum parent prompt size | `1200` |
| `AI_MAX_OUTPUT_TOKENS` | Maximum response size | `700` |
| `AI_TEMPERATURE` | Response creativity | `0.4` |
| `AI_RESPONSE_LANGUAGE` | Response language | `English` |
| `AI_TITLE`, `AI_DESCRIPTION`, `AI_QUICK_PROMPTS` | UI copy and prompt suggestions | configured defaults |

See [docs/AI_INTEGRATION.md](docs/AI_INTEGRATION.md) for provider and privacy details.

## Diagnostics

- `dryRunAllConfigurations()` checks the workbook configuration and mapped sources without inserting data.
- `dryRunAiConfiguration()` validates AI gates and configuration without calling a provider or reading child records.
- `runAllTests()` includes a quick-entry insert/verify/cleanup test. Use it only when you intentionally want to exercise workbook writes.

## Important deployment note

This repository contains a workbook export. Treat that file as potentially containing personal family information. Do not keep a live or identifiable family workbook in a public repository. Keep real family data in a private Google Sheet, make the repository private if it contains non-public material, and remove sensitive exports from version history—not only from the latest commit.

## Design principles

- Configuration-driven rather than hardcoded screens and fields.
- Existing tracking works when optional features are disabled.
- Parent support over child scoring, pressure, or comparison.
- Explicit authorization, privacy controls, and write validation.
- AI suggestions are optional and never replace professional advice.
