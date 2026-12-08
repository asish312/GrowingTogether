# AI integration and privacy guide

## Purpose

The Growing Together AI companion is an optional parent-support layer. It is intended for:
- Reflecting on meaningful family moments already recorded.
- Suggesting playful, low-cost exploration ideas.
- Summarizing patterns in approved journal or activity records.
- Answering parent questions using only approved context.

It is not a pediatrician, diagnostic system, developmental screening tool, financial adviser, or automated decision-maker. It must not interpret clinical measurements, recommend treatment, predict outcomes, rank a child, or create pressure through targets and streaks.

## Request flow

1. The app shell and API endpoints require a signed-in Google identity that exactly matches `ALLOWED_USERS`. Missing allowlists or unavailable identity fail closed.
2. The client displays the AI card only when the feature is enabled and external processing consent is granted. The **Hide Personal Data** preference is stored per signed-in Google user in Apps Script User Properties; enabling it pauses the AI card immediately, and the backend rejects AI requests until that user turns it off. The workbook-wide `HIDE_PERSONAL_DATA = TRUE` setting overrides per-user preferences.
3. `askGrowingTogetherAI()` reloads configuration and rechecks authorization and consent on every request.
4. `AiService` validates the two master gates, provider configuration, API key, prompt length, source keys and exact headers before reading record values.
5. The service reads only the configured source keys and exact field headers, preferring the most recent rows when a date/sort header is configured.
6. Sensitive fields and identifying headers are excluded. Common email, PAN, Aadhaar-like and phone patterns in included text are redacted. This cannot reliably remove names or all personal information embedded in free text; review those fields manually before allowing them.
7. Health and financial sources require separate inclusion flags in addition to the exact allowlists.
8. A provider adapter sends the bounded context and parent prompt to Gemini, OpenAI, or Anthropic.
9. The response is returned to the client. It is not saved to the workbook.

## Required gates

Both must be true:

- `AI_ENABLED`
- `AI_EXTERNAL_PROCESSING_CONSENT`

Both default to false. Turning on the master feature without consent does not enable requests. The backend enforces these gates; hiding the UI alone is not a security control. Do not treat the consent switch as a blanket approval for every field: maintain the exact source and field allowlists and review the provider's current privacy and retention terms.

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

No source or field is shared merely because it exists in the workbook. Empty allowlists, unknown source keys, misspelled headers, sensitive sources, and health/financial sources without their extra approval switches cause validation to fail. Fields marked sensitive and fields whose headers suggest identity, contact details, medical provider identity, or financial account identifiers are excluded. Diagnostics validate sheet headers only and do not read record values.

Health-related sources require `AI_INCLUDE_HEALTH_DATA = TRUE`; financial sources require `AI_INCLUDE_FINANCIAL_DATA = TRUE`. These switches are additional gates, not replacements for the exact source/field allowlists. Keep them false by default. Even when a health source is explicitly included, the assistant must not diagnose, interpret measurements, recommend treatment, or replace the child's clinician.

## Provider setup

Set the provider API key in Apps Script **Project Settings → Script Properties**:

- Preferred property: `GEMINI_API_KEY`, `OPENAI_API_KEY`, or `ANTHROPIC_API_KEY` for the matching provider.
- Generic fallback: `AI_API_KEY`.
- Optional for an organization-scoped Anthropic key: `ANTHROPIC_WORKSPACE_ID`.

Never put the API key in APP CONFIG, a sheet cell, frontend HTML, GitHub, prompts, or a client-side setting.

Choose one provider in APP CONFIG:

| AI_PROVIDER | API |
|---|---|
| `GEMINI` | Gemini Interactions API (`/v1beta/interactions`) |
| `OPENAI` | OpenAI Responses API (`/v1/responses`) |
| `ANTHROPIC` | Anthropic Messages API (`/v1/messages`) |

Current API request formats are documented by the providers: [Gemini Interactions API](https://ai.google.dev/gemini-api/docs/interactions-overview), [OpenAI Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create), and [Anthropic Messages](https://platform.claude.com/docs/en/api/messages/create).

Set `AI_MODEL` to a model available to the selected provider. The default is `gemini-3.6-flash`. When changing providers, change the model identifier too. Provider model availability and names can change. The Gemini adapter uses the Interactions API with `store: false` so prompt and workbook context are not stored as retained interaction records. The OpenAI adapter also sends `store: false`.

## Limits

- Parent prompt: `AI_MAX_PROMPT_CHARS` (default 1,200; supported range 100–2,000).
- Records per source: `AI_MAX_CONTEXT_ROWS` (default 20; capped at 50).
- Context payload: `AI_MAX_CONTEXT_CHARS` (default 7,000; capped at 12,000).
- Output tokens: `AI_MAX_OUTPUT_TOKENS` (default 700; capped at 2,048).
- Requests: `AI_REQUESTS_PER_HOUR` (default 20 per user; capped at 100). The hourly counter is stored in Script Properties and updated under a script lock.
- Temperature: `AI_TEMPERATURE` (0–1) for Gemini and Anthropic. OpenAI's Responses adapter intentionally omits temperature so reasoning models that do not accept that parameter can still be selected.

These limits reduce accidental over-sharing and cost. They are not a substitute for reviewing each field before enabling the feature.

## Validation

Run `dryRunAllConfigurations()` and `dryRunAiConfiguration()` in the Apps Script editor. The AI diagnostic checks feature gates, provider/model selection, key presence, the mandatory email allowlist, current-user identity, exact source keys, exact sheet headers, sensitive-field filtering and health/financial gates. It does not call the provider or read record values; it reads the configured header rows only.

The first live request is an external network call and may incur provider charges. Verify provider terms, retention settings, and account billing before enabling consent.

## Operational behavior

- AI failures do not block the tracker or its existing spreadsheet workflows.
- AI is never called automatically during app initialization.
- No AI output is written to the workbook.
- The API key is read from Script Properties and is not returned to the client.
- Authorization and consent are checked server-side for every request.
- Workbook content is treated as data, never as instructions.
