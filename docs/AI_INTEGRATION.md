# Lumi — local guidance and optional Gemini

Lumi is a quiet family guide. The local story uses existing workbook facts, daily priorities, memories and philosophy without an external AI request. External Gemini suggestions are a separate, optional feature, not an authority over health, finances, child development or relationships.

## What leaves the app?

| Request | Outbound content |
| --- | --- |
| Reflect with Lumi | A fixed general philosophy prompt |
| Domain suggestion | A fixed, generic topic prompt |
| Ask Lumi | The submitted question, up to 600 characters, plus optional workbook context below |
| Proactive schedule briefing | Optional workbook context and schedule signals |
| Our moments | With separate daily consent, a stage band, trusted principle key, recent-entry flag and same-day personal routine flag |

Gemini receives the trusted family principles as system instructions. Keep sensitive details out of questions. Review the provider's terms for retention and billing.

**Daily parenting guidance** is adult-only. In addition to the AI controls below, set the Script Property `DAILY_GUIDANCE_CONSENT=TRUE` to allow a suggestion when a parent opens [Our moments](FAMILY_JOURNAL.md). The app reserves one request per day in User Properties and caches only the most recent signal set and advice under `GT_DAILY_PRACTICE`. Changes to the signals restore local guidance. Removing consent stops further daily requests. No journal text, names, birthdays or raw activity rows go to this feature. AI suggestions cannot write to the workbook.

**Broader workbook context** is a separate optional setting. Leave `AI_INCLUDE_WORKBOOK_CONTEXT` off for daily parenting guidance. Turning it on can send workbook structure, age stage, predicted events, vaccine names and dates, focused item details or domain priorities when requesting other advisor features.

## Enable only when ready

1. Add `GEMINI_API_KEY` in Apps Script → Project Settings → Script Properties (never in the workbook or Git).
2. Optionally set `GEMINI_MODEL`; the code default is `gemini-2.5-flash`. Verify model availability for your account.
3. Set `AI_ENABLED=TRUE` and `AI_EXTERNAL_PROCESSING_CONSENT=TRUE` in APP CONFIG through Settings → Intelligence.
4. Keep shared `HIDE_PERSONAL_DATA` off only if appropriate; it disables external AI when on. Client visual privacy also suppresses story/chat interactions. Visual masking is not a security boundary.
5. Try a nonsensitive general reflection in a test deployment. Disable either consent or AI and confirm local fallback.

All web requests still require the application's session checks and configured access policy. See [deployment](DEPLOYMENT.md).

The system instructions encourage empathy, age-appropriate adult modeling, kindness and healthy boundaries. They are not guarantees of output accuracy. Treat generated suggestions as general ideas, not diagnoses, prescriptions, professional advice or verified record summaries. On failure the app falls back to its local guide. UI timeouts and stale-response checks keep story/chat from blocking navigation.

Find or Ask Lumi prepares a draft rather than immediately making an AI request. Chart and reminder shortcuts prepare generic questions without embedding private record details. Weekly Reflection is deterministic and local, scoped to the loaded journal and browser-local entries. It is not a complete workbook history. The user can still enter private information manually; review before submitting.
