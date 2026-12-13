# Lumi — local guidance and optional Gemini

Lumi is a quiet family guide. The local story uses existing workbook facts, daily priorities, memories and philosophy without an external AI request. External Gemini suggestions are a separate, optional feature, not an authority over health, finances, child development or relationships.

## What leaves the app?

| Request | Outbound content |
| --- | --- |
| Reflect with Lumi | A fixed general philosophy prompt |
| Domain suggestion | A fixed, generic topic prompt |
| Ask Lumi | The question explicitly submitted by the user (up to 600 characters) |

The current `AIAdvisor.gs` uses Gemini's generateContent endpoint. It does not automatically attach workbook rows, custom workbook prompts or chat history. Local fallback may read the workbook, but it does not call Gemini. No AI response is written to the workbook.

Avoid entering names, health details, financial information or other sensitive text in questions. A manually submitted question may contain private information, and the provider receives that text. Review the provider's privacy, retention and billing terms before enabling it.

Earlier design documents describe record-aware AI, source/field allowlists, and other providers. They are not implemented as active external-data features in this release. The current integration is Gemini only; legacy allowlist settings do not authorize sending records.

## Enable only when ready

1. Add `GEMINI_API_KEY` in Apps Script → Project Settings → Script Properties (never in the workbook or Git).
2. Optionally set `GEMINI_MODEL`; the code default is `gemini-2.5-flash`. Verify model availability for your account.
3. Set `AI_ENABLED=TRUE` and `AI_EXTERNAL_PROCESSING_CONSENT=TRUE` in APP CONFIG through Settings → Intelligence.
4. Keep shared `HIDE_PERSONAL_DATA` off only if appropriate; it disables external AI when on. Client visual privacy also suppresses story/chat interactions. Visual masking is not a security boundary.
5. Try a nonsensitive general reflection in a test deployment. Disable either consent or AI and confirm local fallback.

All web requests still require the application's session checks and configured access policy. See [deployment](DEPLOYMENT.md).

The system instructions encourage empathy, age-appropriate adult modeling, kindness and healthy boundaries. They are not guarantees of output accuracy. Treat generated suggestions as general ideas, not diagnoses, prescriptions, professional advice or verified record summaries. On failure the app falls back to its local guide. UI timeouts and stale-response checks keep story/chat from blocking navigation.

Find or Ask Lumi prepares a draft rather than immediately making an AI request. Chart and reminder shortcuts prepare generic questions without embedding private record details. Weekly Reflection is deterministic and local, scoped to the loaded journal and browser-local entries. It is not a complete workbook history. The user can still enter private information manually; review before submitting.
