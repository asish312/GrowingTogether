# Our moments

One family workbook covers one child. Children and parents can add an activity and an optional note, see who recorded it and revisit earlier moments. A child can always choose to skip a note. This is a shared journal. Keep confidential notes elsewhere.

Try **Our moments → Try child view** in the [fictional preview](https://asish312.github.io/GrowingTogether/). Share an imaginary moment, then return to the parent view. Refreshing the browser clears the sample changes. This preview switch demonstrates the journal only.

## Private setup

1. Use a private test copy and a dedicated Apps Script project for this child. Install the matching `src` files including `FamilyJournal.gs` and `Journal.html`. Keep the existing workbook connection. Retire older deployments before adding a child account, as older versions lack these checks.
2. While access is owner-only, set Script Properties. Put the parent's verified account in `ALLOWED_USERS` and `FAMILY_PARENT_USERS`. Put the child's account in `FAMILY_CHILD_USERS` **before** including it in `ALLOWED_USERS`. Use comma-separated addresses. Each parent receives the full family dashboard. Keep parent and child lists disjoint. Only add accounts permitted to use this app to any existing `WORLD_ALLOWED_USERS` list. Remove an account from the allowlist first when revoking access. Never put child accounts on the YUTORI owner list.
3. As a parent, run `setupFamilyJournal_` in the editor. It checks headers, creates missing tabs and leaves other data alone. In **Child_Guide**, set A2 to `baby`, `early`, `school`, `teen` or `unspecified`. Pick a principle key from column C for B2. Column D shows examples. The trusted rules live in `familyPrinciples_`. Free text cannot replace them.
4. Test with fictional records. The checked-in manifest permits only the owner. For separate accounts you need a signed-in deployment where Apps Script can verify the active email while the child has **no direct access to the workbook or script**. A managed Workspace domain may support this with execution as the deployer. Verify with each account. Personal Google accounts may return a blank email and will be denied. In that case keep the deployment private and record moments together from the parent account. Never enable anonymous access or grant the child spreadsheet access to work around identity checks.
5. Verify the child sees only Our moments, can add one entry, and cannot request the dashboard or advisor. Open the parent dashboard and tap Refresh in Our moments. The new entry should appear under Our story. The family lens on a parent's device is a display preference. Use separate signed-in accounts for privacy.

## Living Human Threads

Open **Our moments → Life Threads sky → Full screen**. Drag across the threads, tap a head for its latest linked moment, or open a year from **Explore**. **Earlier moments** adds the next journal page to the sky. The sky describes the loaded pages only. Reduced motion keeps the slider, stars and Explore available.

Parents can use **Configure** to add people and change their motion. A temperament is a visual choice. It never evaluates anyone. Choose **Role default** to undo an override. In the private app, add people to the registry before linking them. The sample circle in the preview is fictional.

In **Add a moment**, open **Link people or mark a chapter**. Choose two different people to draw a bridge. A note or the author's role alone never creates a connection. Without a pair, the star stays on the personal thread or at the edge of the sky. Archived or absent people do not get substitute connections.

The ordinary note and the two selected people are shared. Joy, Comeback, Restart and Win are shared choices too. Only parents can mark **Setback / Lesson** and read the separate takeaway. Put adult reflections only in the takeaway field. Workbook editors can still read that column. The child receives the original shared activity and shared note.

### Gratitude lights

Use **Thank someone** to choose a recipient and write a short shared note. It appears in the family journal and as a gold light on their thread. Everyone with journal access can read the note. The app sends no message or notification outside the journal. A gratitude mark stores a single member ID in thread_b, leaves thread_a empty and creates no pair. Archived recipients leave their original notes in the journal.

### Life chapters and recall

In **Our moments → Life chapters & a day like today**, choose a date range or **A day like today** and press **Find moments**. The latter looks for earlier years on the same month and day in the spreadsheet time zone. February 29 matches February 29 only. The public demo uses UTC. Each request checks up to 250 rows. **Check earlier moments** extends the search. **Show in sky** uses only the results found so far.

Parents can create, edit or archive a named range. Titles and dates are shared with children. Use ordinary family language. The first save creates **Life_Chapters** with chapter_id, title, start_date, end_date and active. Both date boundaries are inclusive. Ranges can overlap. Archiving a range preserves the original moments.

Choose a person under **Explore** or tap a head. Use **With** to look at the entries linked to two people. Select a year to read it or **View sky** to see the filtered lights. **All threads** restores the ordinary timeline. Closing the sky also clears the filter.

### Living seasons

Open **Full screen → Explore → Sky**. The default Northern Hemisphere palette follows the device calendar. Select Southern Hemisphere to reverse the seasonal cycle, or Classic sky for the original colors. Daylight, dawn and dusk are stylized clock effects. No location is requested. The preference stays on this browser and resets on demo reload. Reduced motion allows a static sky to refresh its colors once per minute.

### Workbook compatibility

Install the frontend and backend together. Existing five-column **Shared_Moments** and nine-column **FAMILY_MEMBERS** tabs still work. A read never migrates them. The first linked or marked save appends headers F–I (`thread_a`, `thread_b`, `chapter`, `parent_takeaway`). The first custom motion adds J (`temperament`) to the registry. Keep the existing order and reserve those columns. Other layouts are rejected. Older deployments that demand exact legacy headers must be retired before using these options. No identifiers, chapters or takeaways go to the world bridge or AI.

## What informs a suggestion

The newest shared activity within seven days selects a practice. Otherwise the family focus applies. An attempt invites encouragement, a worry invites listening, and a discovery invites the child to teach. Baby guidance follows the child's cues. No streak, comparison or score is calculated. The stars represent up to twelve recent entries, gold for the child and blue for adults.

**Shared_Moments** is append-only through the app. Its first five fields store a timestamp, verified role, category, shared note and deduplication token. Both sides can see the first four fields. Protect the underlying workbook and set an appropriate retention policy. Shared privacy mode disables this journal.

The guide works locally. See [AI settings](AI_INTEGRATION.md) for optional Gemini. Only an authorized adult using the existing [UniverseSky bridge](https://github.com/asish312/YUTORI/blob/main/docs/WORLDS.md) can use a same-day personal routine signal. To include dates of moments explicitly marked **A memory** in that bridge, also set `SHARE_MOMENT_DATES=TRUE`. Dates update on the next parent dashboard sync. Other categories and notes stay out of the bridge. Turning off sync stops future publication. Clear existing dates in the bridge separately if necessary.
