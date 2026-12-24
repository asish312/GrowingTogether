# Growing Together — DESIGN.md

Design system inspired by **Apple** (full-bleed alternating atmospheric bands, gallery whitespace, editorial hero stillness) and **Notion** (calm, legible reading columns, quiet controls), harmonized with the shared YUTORI Universe tokens.

## 1. Visual Theme & Atmosphere
- **Role:** WHY — relationships, family care, milestones, memories, and **Ask Lumi**.
- **Mood:** Warm twilight sanctuary under a **full-bleed living horizon**. Never box the sky into a narrow rectangle on widescreen displays.
- **Zero-dependency rule:** Pure CSS, Canvas 2D, and native WebGL2 only—fast cold boot inside Google Apps Script `HtmlService` and static GitHub Pages preview.

## 2. Color Palette & Roles
- **Night Canvas:** Deep twilight blue-slate with multi-point indigo/violet/warm-amber radial glows (never flat black).
- **Light Mode:** Calm pearl parchment with subtle warm gold hairlines and soft shadows.
- **Primary Warm Accent:** Soft golden amber (`--gold-text`, `--gold-border`, `--gold-soft`) representing warmth, gratitude, and shared light.
- **Supporting Semantic Accents:** Sage (kept/completed care), Sky (memories/discovery), Coral (gentle overdue reminder—never harsh alarm red).
- **Frosted Glass Cards:** Translucent midnight glass (`blur(18px) saturate(130%)`) with delicate gold-tinted top hairline sheen.

## 3. Typography & Spacing
- **Editorial Display:** `Fraunces` (`clamp(30px, 3.6vw, 52px)`, weight `600`, tracking `-0.028em`) for greetings and chapter headings.
- **UI & Body:** `Plus Jakarta Sans` (`15px` base, `1.55` line height); uppercase overlines tracked widely (`0.19em–0.21em`, `11px`).
- **Width Rhythm:** Full-bleed `100vw` hero sky and horizon ridges; balanced widescreen content containers up to `min(1360px, 94vw)` with comfortable padding on phones.

## 4. Motion & Generative Principles
- **Seeded Family Sky (Algorithmic Art philosophy):** Every star, shimmer, and glow on `#gt-living-light-canvas` is deterministically seeded from real `careDone`, `memories`, `wins`, and `gratitude` counts—no fabricated metrics.
- **Scroll-Linked Reveals (Apple/Meng To pattern):** Sections softly settle into focus using CSS scroll-driven `view()` timelines (where supported), gracefully falling back to static crisp layout when disabled or under `prefers-reduced-motion`.
- **Safe Failure UX:** Every RPC provides clear, human-friendly recovery messages (`GT-AUTH-01..07` for auth diagnostics, never leaking secrets or raw stack traces).
