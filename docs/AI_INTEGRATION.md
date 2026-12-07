# AI integration and privacy guide

## Purpose

The Growing Together AI companion is an optional parent-support layer. It is intended for:
- Reflecting on meaningful family moments already recorded.
- Suggesting playful, low-cost exploration ideas.
- Summarizing patterns in approved journal or activity records.
- Answering parent questions using only approved context.

It is not a pediatrician, diagnostic system, developmental screening tool, financial adviser, or automated decision-maker. It must not interpret clinical measurements, recommend treatment, predict outcomes, rank a child, or create pressure through targets and streaks.

## Request flow

1. The client displays the AI card only when the feature is enabled and external processing consent is granted.
2. `askGrowingTogetherAI()` reloads configuration and rechecks the existing authorization guard on every request.
3. `AiService` validates the two master gates, provider configuration, API key, prompt length, and data allowlists.
4. The service reads only the configured source keys and exact field headers.
5. Sensitive fields and identifying headers are excluded. Health and financial sources require separate inclusion flags in addition to the exact allowlists.
6. A provider adapter sends the bounded context and parent prompt to Gemini, OpenAI, or Anthropic.
7. The response is returned to the client. It is not saved to the workbook.

## Required gates

Both must be true:

- `AI_ENABLED`
- `AI_EXTERNAL_PROCESSING_CONSENT`

Both default to false. Turning on the master feature without consent does not enable requests. The backend enforces these gates; hiding the UI alone is not a security control.

## Data allowlists

`AI_ALLOWED_SOURCE_KEYS` is a comma-separated list of exact source keys from the APP CONFIG source registry.

`AI_CONTEXT_FIELDS` uses this format:

```text
SOURCE_KEY:Exact Header A,Exact Header B;ANOTHER_SOURCE:Exact Header C
```

Example only—replace these names with the real source keys and headers from the workbook:

```text
AI_ALLOWED_SOURCE_KEYS = MEMORIES_MILESTONES,SKILLS_ACTIVITIES
AI_CONTEXT_FIELDS = MEMORIES_MILESTONES:Date,Category,Memory;SKILLS_ACTIVITIES:Domain,Activity,Status
```

No source or field is shared merely because it exists in the workbook. Empty allowlists cause the request to fail closed. Fields marked sensitive and fields whose headers suggest identity, contact details, medical provider identity, or financial account identifiers are filtered out.

Health-related sources require `AI_INCLUDE_HEALTH_DATA = TRUE`; financial sources require `AI_INCLUDE_FINANCIAL_DATA = TRUE`. These switches are additional gates, not replacements for the exact source/field allowlists. Keep them false by default. Even when a health source is explicitly included, the assistant must not diagnose, interpret measurements, recommend treatment, or replace the child's clinician.

## Provider setup

Set the API key in Apps Script **Project Settings → Script Properties**:

- Property: `AI_API_KEY`
- Value: provider API key

Never put the API key in APP CONFIG, a sheet cell, frontend HTML, GitHub, or a client-side setting.

Choose one provider in APP CONFIG:

| AI_PROVIDER | API |
|---|---|
| `GEMINI` | Google Generative Language API |
| `OPENAI` | OpenAI Chat Completions API |
| `ANTHROPIC` | Anthropic Messages API |

Set `AI_MODEL` to a model available to the selected provider. The default is `gemini-2.5-flash`.

## Limits

- Parent prompt: `AI_MAX_PROMPT_CHARS` (default 1,200; supported range 100–2,000).
- Records per source: `AI_MAX_CONTEXT_ROWS` (default 20; capped at 50).
- Context payload: `AI_MAX_CONTEXT_CHARS` (default 7,000; capped at 12,000).
- Output tokens: `AI_MAX_OUTPUT_TOKENS` (default 700; capped at 2,048).
- Requests: `AI_REQUESTS_PER_HOUR` (default 20 per user; capped at 100).
- Temperature: `AI_TEMPERATURE` (0–1).

These limits reduce accidental over-sharing and cost. They are not a substitute for reviewing each field before enabling the feature.

## Validation

Run `dryRunAiConfiguration()` in the Apps Script editor. It checks feature gates, provider selection, key presence, and whether allowlists are configured. It does not call the provider or read child records.

The first live request is an external network call and may incur provider charges. Verify provider terms, retention settings, and account billing before enabling consent.

## Operational behavior

- AI failures do not block the tracker or its existing spreadsheet workflows.
- AI is never called automatically during app initialization.
- No AI output is written to the workbook.
- The API key is read from Script Properties and is not returned to the client.
- Authorization and consent are checked server-side for every request.
- Workbook content is treated as data, never as instructions.
