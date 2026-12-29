# Setup, deployment and verification

Growing Together is an Apps Script web app backed by a private Google Sheets workbook. No bundler, compilation step, automatic Actions workflow or extra runtime dependency is required.

GitHub Pages publishes a fictional demo. Updating the private web app requires a separate Apps Script deployment. If you use clasp, keep `.clasp.json` local, set `rootDir` to `src` and verify the target project before pushing. When updating an older clone, back up the local link first because Git previously tracked an empty template at that path.

## First setup

1. Import the repository's sample workbook into Google Sheets. Use a private copy; never commit live family data.
2. Open Extensions → Apps Script. Copy the contents of `src/` into the project (or use `clasp push` after linking clasp to your own script project). Keep the manifest in `src/appsscript.json`.
3. Create every `.gs` as a Script file and `Index`, `Styles`, `Galaxy`, `Journal`, `JavaScript` as HTML files. Use exactly those base names, with complete contents from one Git revision.
4. Set `DEFAULT_SPREADSHEET_ID` in Script Properties if needed for an unbound script. Run `setupAppConfig_()` for a new configuration or `syncMissingAppSettings_()` for an existing one from the editor.
5. Configure the child display name at `SETUP & MASTER DATA!B5` and the existing date-of-birth field. APP CONFIG drives screens, sources, fields, forms, charts and shared settings. Device appearance and Daily Oxygen marks are browser-local.
6. Use a web app test deployment, authorize required permissions, and test before editing the existing deployment to select **New version**. Open its `/exec` URL.

## Access and privacy

The committed manifest is owner-only. Keep real records private. Optional `ALLOWED_USERS` in Apps Script Script Properties accepts comma-separated Google account emails. Missing/blank means no additional app-level email restriction; Google deployment permissions still apply. Invalid or unreadable nonempty lists, unverified identities and unlisted accounts are denied when restricted. Legacy workbook allowlist rows are ignored.

In Settings, only the verified workbook owner can replace the Gemini key or model. A verified parent or the workbook owner can change privacy and AI consent. If the spreadsheet has no individual owner or the active identity is unavailable, manage credentials directly in Apps Script Script Properties. Never store tokens in APP CONFIG.

For child accounts, follow the [shared journal setup](FAMILY_JOURNAL.md). Never share workbook access with a child.

For adult multi-user testing, use a synthetic workbook, deploy as the user accessing the app, require signed-in users, and grant appropriate workbook access. Never use anonymous or publicly accessible owner-executed deployments for real family records. Role-based layouts are not implemented; future roles must enforce server-side access and mutation permissions, not merely hide UI.

Web RPCs require session tickets. Tickets are cached and may expire; reload to recover. Privacy display controls are not a substitute for access control. Review [AI privacy](AI_INTEGRATION.md) before enabling Gemini.

## Manual checks

From the repository root, with Node.js 18 or newer:

```sh
npm test
npm run validate
```

Optional browser regression checks:

```sh
npm install --no-save --no-package-lock playwright@1.56.1
npx playwright install chromium
node tests/browser-shell.mjs
```

In Apps Script, `dryRunAllConfigurations_()` checks mappings without inserting data. `runAllTests_()` includes a quick-entry insert/verify/cleanup test; only enable Script Property `ENABLE_DESTRUCTIVE_TESTS=true` on a disposable synthetic workbook. Row-index cleanup is unsafe when rows move concurrently.

Before release, verify startup, mobile and desktop navigation, settings, refresh, a synthetic save/readback, privacy, authorized and denied accounts, motion settings, and AI fallback. Check actual cold/warm timings in Apps Script Executions: `GT performance shell_ms`, `initial_config_ms`, `initial_screen_ms`, and `initial_total_ms`. Initial data loads the first screen; wisdom and remaining screens load separately. No artificial loading delay is intended.

Quick entry uses locked short-lived submission tokens, field validation and formula-column protection. Cache-based duplicate protection is best-effort; multi-range spreadsheet updates are not a database transaction. Manual and live runtime tests remain required; this guide does not certify a deployment.

## Startup troubleshooting

If source code appears in the browser, verify that server modules were created as Script files and not pasted into HTML. Restore the exact revision's files.

The startup fallback shows safe stage references GT-START-01 through GT-START-07. GT-START-01 identifies missing or invalid backend modules. GT-START-05 identifies a missing or invalid HTML partial. The full source is required, not just the correct filename. The loader validates raw template content via HtmlTemplate.getRawContent(). Review Apps Script Executions for details; restore the affected file(s), save, test and create a new deployment version. Keep script properties and workbook binding intact.
