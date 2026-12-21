# Growing Together — A Plain-Language Guide

> **Why this exists:** Time moves fast, and no day comes back twice. Growing Together helps a family take care of the essentials calmly, notice the ordinary good moments before they pass, and celebrate showing up — even on rough days.

---

## How the app feels day to day

You don't need to maintain a complicated tracker or chase streaks. Open the app when it helps, do one small thing, and put your phone back down.

- **Together (`Home`)** — Your calm starting point:
  - A short greeting and **Smart Brief** showing upcoming clinic visits, milestones, and best dates so nothing slips through the cracks.
  - **Our Living Light** — a quiet night sky driven only by real saved records (care completed, memories kept, thank-yous, and wins). No fake stars, no guilt when a day is quiet.
  - **Guiding Stars *(adults only)*** — if you remember a loved one in `FAMILY_MEMBERS` with a `memory_year`, they rest quietly above as a golden star whose halo glows brighter whenever your family logs progress or gratitude.
- **Vitality (`Care`)** — `Immunisation Schedule`, `Growth & Checkups`, and `Health History`. You can update dates, notes, and completion right inside the app without opening Excel.
- **Future (`Plan`)** — `MASTER TIMELINE` and `DOCUMENTS & IDENTITY` (plus optional financial planning views for parents).
- **Family Sky (`Life Threads`)** — The emotional heart of the app, on a pitch-dark sky with no ugly timeline ruler:
  - Every living core family member (**keep it small — 3 to 6 people**) is a **flowing silk ribbon** rising gently skyward.
  - **Shared moments** draw glowing arcs between two people.
  - **Remembered loved ones** *(adults only)* shine calmly above as **pure 4-point Golden Guiding Stars** — no vertical lines or cut-off year numbers cluttering the sky.
  - **Tap any living ribbon** to pause and breathe (*fade → return with a golden seam*), inspired by *Kintsugi* — mending rough days with gold instead of treating them as failure.

---

## Three simple moments (and how Google Sheets controls them)

Tapping a ribbon opens **3 quick choices**. Every button message and congratulation comes **live from your `Child_Guide` tab in Google Sheets** — edit a sentence in column D there, and the app updates automatically with zero code changes.

| Everyday moment | Philosophy behind it | Sheet `principle` | What happens in the sky |
|---|---|---|---|
| **Better decision / small win** | *Kaizen* (tiny 1% step) | `choice` | Ribbon brightens + calm congratulation from `Child_Guide` + glowing name tag (`✦`). |
| **Rough day, came back** | *Kintsugi* (golden repair) | `repair` | Ribbon briefly softens, then **mends upward with a golden seam** — honesty and returning are celebrated. |
| **Helped someone / thank you** | *Arigatai* (rare & precious) | `help` | Sends a warm golden light / gratitude arc to the person you thanked. |

**Important expectations:**
- Nothing is rewarded just for opening the app or tapping around — a light only glows after a real record is confirmed saved.
- Missing a day is **human**, never a red badge or broken streak.
- **Friends & extended circle:** Don't turn this into a CRM. Mention friends naturally inside a moment note (e.g., *"Afternoon walk with Aarav"*). Keep tracked ribbons to your core household.

---

## The spreadsheet is the single source of truth

Your private Google Sheet holds all real data and family configuration. The app is simply the calm window into it.

| Tab | What it controls | Who edits it |
|---|---|---|
| `APP CONFIG` | Feature toggles (`AI_ENABLED`, `COMPANION_ENABLED`), screen/source registries, privacy switch, welcome notes | Owner (rarely needed) |
| `FAMILY_MEMBERS` | Core family circle: `member_id`, `display_name`, `role`, `joined_year`, optional `memory_year` (adult-only), `thread_color`, access flags, `active` | Parents (via **Family Sky → Configure**) |
| `Child_Guide` | `stage`, `focus`, `principle`, and `practice` — **controls the guidance and congratulatory messages** shown when logging moments | Parents (edit column D freely in Sheets) |
| `Shared_Moments` | Every real kept moment, win, comeback, or thank-you (`recorded_at`, `author`, `activity`, `shared_note`, `request_id`, optional links) | Whole family (via app) |
| Care & Plan tabs | `Immunisation Schedule`, `Growth & Checkups`, `MASTER TIMELINE`, `DOCUMENTS & IDENTITY`, etc. | Parents (inline `UPDATE` in app or in Sheets) |

---

## Privacy & safety boundaries

- **Parent vs. Child separation is strict:** Child accounts only see authorized shared moments and joyful encouraging ribbons. They **never** see `memory_year` / Guiding Stars / loss framing, `FINORA` finances, or adult `YUTORI` habits.
- **No fabricated life predictions:** The app never predicts lifespans or invents memories.
- **Optional AI (`Ask Lumi`):** Grounded in real workbook rows only, opt-in, never writes records silently, and never replaces real family conversation or medical advice.

---

## How this connects to the rest of the ecosystem

One life, three calm layers:
- **Growing Together (`WHY`)** — family, care, gratitude, shared moments, and **Family Sky**.
- **YUTORI (`HOW`)** — your personal daily rhythm and activity evidence ([YUTORI Guide](https://github.com/asish312/YUTORI/blob/main/docs/GUIDE.md)).
- **FINORA (`FUEL`)** — quiet financial ledger and reserves (feature-frozen behind Gate 0; parents only).

---

## A healthy 20-second day with Growing Together
1. Open **Together** once — glance at `Smart Brief` if there's an upcoming clinic visit or milestone.
2. Tap **Family Sky** (or **`+ Add`**) when something real happened — a small choice, a tough hour you came back from, or someone you want to thank.
3. Read the quiet confirmation, watch the sky glow, **close the app, and go enjoy the people in the room.**
