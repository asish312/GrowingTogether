# Growing Together — Backlog

Everything needed for everyday family use is built and running. This file tracks optional future polish and private setup checks.

## Setup checklist (for a private family copy)

- [ ] Verify `Child_Guide`, `FAMILY_MEMBERS`, `Shared_Moments`, and `Life_Chapters` headers in your Google Sheet copy.
- [ ] Deploy `src/` to Google Apps Script with `ALLOWED_USERS` and verify separate parent, child, and unauthorized accounts (confirm adult-only memories and FINORA links stay hidden from child views).
- [ ] Verify `?intent=threads` handoff from YUTORI and back.

## Backlog (future scalability & polish)

- [ ] Improve contrast on the `Financial review in FINORA ↗` link in **Possibilities** against the dark sky.
- [ ] Increase backdrop opacity/blur on **Ask Lumi**, **Settings**, and **Find** overlays so underlying headings don't bleed through.
- [ ] Brighten top-right and bottom control labels in the **YUTORI universe** overlay.
- [ ] Add inline editing for existing `FAMILY_MEMBERS` rows and align CSS tokens onto shared `YUTORI/universe/tokens.css`.
- [ ] Verify focus return, reduced motion, and light/dark contrast on real phones.

## Checks & demo build

```sh
node scripts/build-demo.mjs
npm run validate
npm test
```
