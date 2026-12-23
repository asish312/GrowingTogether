# ✦ Growing Together

[One Ordinary Day (The Story)](https://github.com/asish312/YUTORI/blob/main/STORY.md) · [Plain-language guide](docs/GUIDE.md) · [Journal setup](docs/FAMILY_JOURNAL.md) · [Now & Next TODO](TODO.md)

### Growing together through every stage of life.

This world belongs to YUTORI. Use the orbit button in the top bar to switch between the Sun (YUTORI), Earth (Growing Together) and Saturn (FINORA). Change destinations under **Settings → World links**. [Set up links and account restrictions](https://github.com/asish312/YUTORI/blob/main/docs/WORLDS.md).

*Life is here. Live it.*

**[Explore the public preview](https://asish312.github.io/GrowingTogether/)** — fictional family records and the shared interface. Available after GitHub Pages deployment. No Google Sheet, sign-in or AI credentials required.

The preview is read-only for server actions; device experiences can be explored in memory. To build locally: `node scripts/build-demo.mjs`, then `python -m http.server 8000 --directory dist/growing-together-demo`.

---

It began with a little light entering our lives.

A quiet morning. A tiny hand holding ours. The first smile. And a realization: raising a child is also an invitation to grow ourselves.

We want our children to inherit more than opportunities. We want them to experience belonging, learn to listen with empathy, care for their bodies, understand their emotions and appreciate the life they already have.

**GrowingTogether is the family world within YUTORI — and the single home of `Life Threads`.**

Not a parenting scoreboard. Not another endless feed. A place to remember what matters, care for the people we love, and return to the real world with intention.

## Connected ecosystem & timeline

| Repo | Role | Canonical Owner | Status Today (2026-12-21) |
| :--- | :--- | :--- | :--- |
| **[GrowingTogether](https://github.com/asish312/GrowingTogether)** | **WHY** — relationships, family care, memories | **`Life Threads`**, `FAMILY_MEMBERS`, `Shared_Moments`, `Ask Lumi`, `How we grow` | **Active (`main`)** · Box-free Living Observatory, floating dock, cell-to-tree intro, linked cards, proactive section `Ask Lumi` |
| **[YUTORI](https://github.com/asish312/YUTORI)** | **HOW** — daily evidence, habits, patterns, reflection | Daily activity records, shared `universe/` Galaxy Hub & `tokens.css` | **Active (`main`)** · First Light on Today, floating dock, Rewind multi-world timeline; links to `Life Threads` via `?intent=threads` |
| **[FINORA](https://github.com/asish312/FINORA-Living-World)** | **FUEL** — ledger, budgets, transactions, integrity | Canonical financial ledger & ingestion API (`v1.0.0`) | **Frozen behind Gate 0** · Source finalized; live staging acceptance open |

**Next steps:** (1) Deploy `GrowingTogether/src/` to private Apps Script staging and verify parent vs. child accounts, `FAMILY_MEMBERS` sheet sync, `How we grow`, `Life Threads`, and `Ask Lumi` on phones, (2) verify `?intent=threads` handoff from **YUTORI**, (3) close **FINORA** Gate 0 before enabling its redacted `worldPulse_('finora')` signal, (4) add inline editing for existing `FAMILY_MEMBERS` and adopt shared `YUTORI/universe/tokens.css`.

## A day in our little universe

Open the app to a quiet sky of shimmering stars. A familiar greeting welcomes you home. Today's chapter brings together a remembered moment, the things that need attention and one gentle invitation for the day.

**Daily Oxygen** follows the natural rhythm of adult life: move and meditate, enjoy fruit, eat mindfully, reconnect with family, and end the day with gratitude. Choose two or three meaningful priorities. Finish what matters. Put the phone down.

When the day doesn't go as planned, put a small win into the **Thumbs-Up Jar**. When someone you love needs you, remember the **Empty Box**: relationships grow through what we put into them.

A rhythm, not a race. Progress, not perfection.

## Shared family care

Each authorized adult sees the same family overview. Child accounts keep their own restricted journal access. Open **Settings → Child & Family** for the child's display name, birth date and reminder windows. Use **Navigation** for the bottom bar. Personal tasks belong in YUTORI and financial review in FINORA.

Open **Immunisation progress** to filter doses and page through five records at a time. Select a row to review its details. **Remove administration** clears the recorded dose while preserving the scheduled row, formulas and notes. Other records follow their workbook permissions. Use the plus button for append-only logs.

For Family Sky and thank-you stars, follow [journal setup](docs/FAMILY_JOURNAL.md). Each jar star recalls a saved win. Local wins stay on this device, and workbooks with the companion entry form also receive a copy. A demo reload clears changes.

### Optional debugging

In Apps Script properties, set `GT_ACCESS_LOG` to `TRUE` to log authorized app opens in the same workbook. Everyone with spreadsheet access can read this tab. It contains a timestamp, Google email when available, access role and event. The latest 2,000 entries are retained. Logging may skip an event when busy or unavailable. This is a diagnostic record of opens, including reloads. It cannot track Google sign-ins or denied requests. Remove the property to stop new entries.

## Six experiences, one connected story

| Experience | What it helps us remember |
| :--- | :--- |
| 🏡 **Together** | Be present. Care for what matters today. |
| 🩺 **Vitality** | Nourish life through health, movement and preventive care. |
| 🧭 **Discovery** | Stay curious. Build character and protect attention. |
| 🌱 **Possibilities** | Prepare for tomorrow without sacrificing today. |
| 📖 **Memories** | Preserve little victories, gratitude and ordinary moments. |
| 🗺️ **Journey** | Every chapter has its own time. Grow without comparison. |

## ✧ A universe that feels alive

Black Starlight is our default dark sky: soft stars, translucent cards, gentle motion and a constellation connected to real family records. It works alongside nine other palettes, configurable atmospheres and reduced-motion controls.

Lumi is a quiet companion, not a judge. Find or Ask Lumi connects the experiences, records and reflections without another navigation page. The local guide works without AI. Optional Gemini reflections offer general suggestions, while family records remain in the connected workbook.

Your child's name comes from your own family profile. Your memories, routines and values make this universe yours.

> The aim isn't to spend more time inside the app. It's to live more meaningfully outside it.

## Make it your family's own

Growing Together is built with **Google Apps Script + Google Sheets**. Start with the [sample workbook](Growing%20Together%20%E2%80%94%20A%20Journey%20of%20Care%2C%20Discovery%20%26%20Possibilities.xlsx), connect a private copy, and follow the [setup and deployment guide](docs/DEPLOYMENT.md).

- [Our family philosophy](docs/FAMILY_PHILOSOPHY.md) — the values behind the experience.
- [The Living Universe](docs/EXPERIENCE.md) — appearance, stories and everyday controls.
- [Architecture](docs/architecture.md) · [Data contract](docs/data-contract.md) — how it works.
- [Lumi and AI privacy](docs/AI_INTEGRATION.md) — what's shared and what stays local.

There is no build step. Manual checks and live deployment validation are described in the setup guide.

---

**A peaceful mind. A strong body. A compassionate heart. A grateful life.**

## License

Current project releases are licensed under [GNU GPL-3.0-only](LICENSE). Earlier MIT-licensed releases retain their original permissions; their copyright and permission notice is preserved in [LICENSES/previous-MIT.txt](LICENSES/previous-MIT.txt). Separately licensed third-party components retain their own terms.
