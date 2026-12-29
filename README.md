# ✦ Growing Together

**Growing together through every stage of life.**

*Life is here. Live it.*

It begins with a little light entering your lives. A quiet morning. A tiny hand holding yours. And a realization: raising a child is also an invitation to grow ourselves.

**Growing Together** is a calm family space for care, curiosity, shared memories, and presence. Not a parenting scoreboard. Not another feed. A quiet night sky where what matters stays close — and when you're done, you put the phone down and return to the people beside you.

[**Explore the interactive preview**](https://asish312.github.io/GrowingTogether/) · *Zero sign-in · fictional family · runs in your browser*

## A day in the family album

[![Together home screen with the family greeting, today’s invitation and upcoming care](docs/screenshots/together.jpg)](https://asish312.github.io/GrowingTogether/)

There’s a checkup to plan and a picture book waiting on the sofa. **Together** puts the next family activity and upcoming care in one place.

| **Vitality** | **Memories** |
| --- | --- |
| [![Vitality shows completed and pending doses in the fictional immunisation schedule](docs/screenshots/care.jpg)](https://asish312.github.io/GrowingTogether/) | [![Memories includes the shared reading story A quiet morning and the gratitude note Little kindness](docs/screenshots/journal.jpg)](https://asish312.github.io/GrowingTogether/) |
| Open **Immunisation** and switch between completed and pending doses to see what’s coming up. | Find **A quiet morning**, a memory of reading together, then open **Little kindness** to revisit a thank-you. |

---

## Six experiences, one connected story

Open the preview to a starry horizon with a crescent moon, warm greeting, and one gentle invitation for the day. A floating dock guides you through six spaces:

| Experience | What you see & why it matters |
|---|---|
| **Together** | *Your quiet home base.* Time-aware greeting, profile switcher, one gentle prompt, quick **`Say thank you`** and **`Keep a moment`** buttons, **`Story of growth`**, **`Thumbs-Up Jar`**, and an **Up Next** card for checkups, family walks, and immunisation progress. |
| **Vitality** | *Care at a glance.* Tracks scheduled **Immunisation** doses (progress bar, filters, upcoming countdowns, safe undo for recorded doses) alongside **Care and everyday wellbeing**. |
| **Discovery** | *What sparked curiosity?* Tracks active and planned play and learning experiences without scores or comparisons. |
| **Possibilities** | *Plans for the years ahead.* Keeps long-term family intentions in view, with a quiet bridge to financial planning in **FINORA**. |
| **Memories** | *Moments to remember.* Gratitude notes, **`Our story`**, **`Life chapters`**, and **`Open sky`** — the full-screen **Life Threads** constellation showing family ribbons (including Guiding Stars), shared-moment arcs, replay, and a year slider. |
| **Journey** | *Every chapter has its own time.* Calm Past / Present / Future timeline with earlier/later navigation — seasons unfold, never a checklist or race. |

### Always nearby
- **Ask Lumi (`✦`)** — A gentle two-tab companion with context-aware prompts and the glowing **Thumbs-Up Jar** for everyday wins. Works locally without AI; optional Gemini reflections respect strict privacy.
- **YUTORI Universe (orbit button)** — Step back to the solar system linking **YUTORI** (Sun), **Growing Together** (Earth), **FINORA** (Saturn), and the **Moon** (Rewind your memories), with **Atlas**, **Zen mode**, and space facts.
- **`+ Add` (`Family Log`) & `Find ⌘K`** — Quick capture and instant local search across loaded records (no AI request sent).

---

## Privacy by design

- **Separate family roles:** Adults share the family overview; child accounts see only restricted, child-safe journal records. Adult-only memories and financial links stay hidden.
- **Local preview data:** Fictional data resets on reload; no Google Sheet, sign-in, or API key is required to explore.
- **Connected worlds:** Switch between **[YUTORI](https://github.com/asish312/YUTORI)** (daily habits & reflection), **Growing Together** (family care & memories), and **[FINORA](https://github.com/asish312/FINORA-Living-World)** (money clarity) from the orbit button.

---

## Run locally or make it your own

```sh
node scripts/build-demo.mjs
python -m http.server 8000 --directory dist/growing-together-demo
```

Open `http://localhost:8000`. Automated checks:

```sh
npm run validate
npm test
```

For your private family copy (Google Sheets + Apps Script), follow [Deployment](docs/DEPLOYMENT.md) · [Family journal](docs/FAMILY_JOURNAL.md) · [Philosophy](docs/FAMILY_PHILOSOPHY.md) · [AI privacy](docs/AI_INTEGRATION.md) · [Backlog](TODO.md).

---

**A peaceful mind. A strong body. A compassionate heart. A grateful life.**

## Publishing the demo

Set [Pages → Source](https://github.com/asish312/GrowingTogether/settings/pages) to **GitHub Actions**. Run [Public demo](https://github.com/asish312/GrowingTogether/actions/workflows/check-demo.yml) on `main` for the first release. Changes to the demo source trigger future builds.

The workflow checks the build at desktop and phone widths before publishing. It then tests the public URL and saves three screenshots in the `demo-screenshots` artifact. To update this gallery, review the images and copy them into [docs/screenshots](docs/screenshots/).

## License

[GNU GPL-3.0-only](LICENSE). Earlier MIT-licensed releases retain their original permissions; see [previous license notice](LICENSES/previous-MIT.txt). Separately licensed third-party components retain their own terms.
