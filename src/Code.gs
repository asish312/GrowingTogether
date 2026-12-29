/**
 * Growing Together — Apps Script Web App Entry Point
 * Serves the HtmlService web app shell and exposes validated, config-driven endpoints.
 */

function doGet(e) {
  var startedAt = Date.now();
  var stage = 'modules';
  var missing = [];
  try {
    missing = missingStartupModules_();
    if (missing.length) throw new Error('Missing or invalid backend modules: ' + missing.join(', '));
    stage = 'authorization';
    var familyRole = Security.enforceAuthorization_(null, true);
    logAuthorizedOpen_(familyRole);
    if (familyRole === 'child') {
      // No parent template, application configuration, universe links or AI tools.
      return HtmlService.createHtmlOutput('<!doctype html><html lang="en"><body style="background:#080c17;margin:6vh auto;max-width:620px;padding:16px">' +
        '<script>window.__GT_SESSION_TICKET__=' + JSON.stringify(Security.issueSessionTicket_()) + ';</script>' +
        include_('Journal') + '<family-journal></family-journal></body></html>')
        .setTitle('Our moments').addMetaTag('viewport','width=device-width, initial-scale=1');
    }
    stage = 'configuration';
    var config = AppConfig.loadConfiguration_();
    stage = 'appearance';
    var settings = config.settings || {};
    var appName = settings.APP_NAME || 'Growing Together';
    var defaultTheme = String(settings.DEFAULT_THEME || '').toLowerCase() === 'light' ? 'light' : 'dark';
    var ambientSkyEnabled = AppUtils.parseBoolean_(settings.AMBIENT_SKY_ENABLED, true);
    var aiConfigured = typeof AIAdvisor !== 'undefined' && AIAdvisor.getGeminiConfig_(settings).configured;

    stage = 'html';
    var template = HtmlService.createTemplateFromFile('Index');
    validateWebShell_(template.getRawContent());
    // include_ validates each raw partial when the parent template evaluates it.
    // Avoid reading every large HTML fragment twice on the same request.
    stage = 'session';
    // HtmlService runs in a frame whose location can differ from the launch URL.
    var candidate = String(e && e.parameter && e.parameter.intent || '').trim().toLowerCase();
    var intent = ['home','memories','journal','care','review','future','explore','roadmap','threads'].includes(candidate) ? candidate : '';
    template.worldLinks = worldLinks_(AppUtils.parseBoolean_(settings.HIDE_PERSONAL_DATA, false));
    template.sessionTicket = Security.issueSessionTicket_();
    template.bootConfigJson = JSON.stringify({
      intent: intent,
      defaultTheme: defaultTheme,
      aiConfigured: aiConfigured,
      ambientSkyEnabled: ambientSkyEnabled
    }).replace(/</g, '\\u003c');

    stage = 'html';
    var output = template.evaluate();
    stage = 'render';
    if (typeof console.info === 'function') console.info('GT performance shell_ms=' + (Date.now() - startedAt));
    return output.setTitle(appName)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
  } catch (err) {
    // Stage codes and file names are fixed application metadata, not exception text.
    console.error('Growing Together startup failed [' + stage + ']: ' + String(err && err.message || err));
    return startupErrorPage_(stage, missing, err);
  }
}

// Opt-in because everyone with direct workbook access can read this tab.
// An authorized page open is observable. A Google sign-in event is not.
function logAuthorizedOpen_(role) {
  let lock;
  try {
    if (typeof PropertiesService==='undefined' || PropertiesService.getScriptProperties().getProperty('GT_ACCESS_LOG') !== 'TRUE') return;
    const email = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
    const book = SpreadsheetRepository.getSpreadsheet_();
    lock = LockService.getScriptLock();
    if (!lock.tryLock(500)) return;
    const sheet = book.getSheetByName('GT_ACCESS_LOG') || book.insertSheet('GT_ACCESS_LOG');
    const header = ['Opened at', 'Google account', 'Access', 'Event'];
    if (!sheet.getLastRow()) sheet.appendRow(header);
    else if (sheet.getRange(1,1,1,4).getValues()[0].join('|') !== header.join('|')) return;
    sheet.appendRow([new Date(), Security.sanitizeInput_(email || 'Unavailable'), role || 'authorized', 'App opened']);
    if (sheet.getLastRow() > 2001) sheet.deleteRows(2, sheet.getLastRow()-2001);
    SpreadsheetApp.flush();
  } catch (_) {
    console.warn('Access log unavailable.');
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

function missingStartupModules_() {
  var missing = [];
  if (typeof SpreadsheetRepository === 'undefined' || !SpreadsheetRepository || typeof SpreadsheetRepository.getSpreadsheet_ !== 'function') missing.push('SpreadsheetRepository.gs');
  if (typeof AppConfig === 'undefined' || !AppConfig || typeof AppConfig.loadConfiguration_ !== 'function') missing.push('AppConfig.gs');
  if (typeof AppUtils === 'undefined' || !AppUtils || typeof AppUtils.parseBoolean_ !== 'function') missing.push('Utilities.gs');
  if (typeof Security === 'undefined' || !Security || typeof Security.enforceAuthorization_ !== 'function' || typeof Security.issueSessionTicket_ !== 'function') missing.push('Security.gs');
  if (typeof DataService === 'undefined' || !DataService || typeof DataService.fetchScreenPayload_ !== 'function') missing.push('DataService.gs');
  return missing;
}

function startupErrorPage_(stage, missing, err) {
  var issues = {
    modules: ['GT-START-01', 'An application component is missing or incomplete.', 'Ask the owner to restore the named Script files from the same GitHub revision, save, and deploy a new version.'],
    configuration: ['GT-START-02', 'The family workbook could not be opened or its configuration could not be loaded.', 'Ask the owner to verify the workbook connection and existing Script Properties. Do not change access permissions to bypass this check.'],
    authorization: ['GT-START-03', 'This account could not be authorized.', 'Sign in with the authorized Google account or contact the owner.'],
    appearance: ['GT-START-04', 'Application settings could not be initialized.', 'Ask the owner to check the current deployment and configuration.'],
    html: ['GT-START-05', 'The application HTML files are incomplete or mismatched.', 'Ask the owner to restore Index, Styles, Galaxy, Journal and JavaScript from the same GitHub revision.'],
    session: ['GT-START-06', 'A secure session could not be started.', 'Reload the web app or sign in again. If this continues, contact the owner.'],
    render: ['GT-START-07', 'The application interface could not be rendered.', 'Ask the owner to check the deployed HTML files and Apps Script Executions.']
  };
  // Do not echo arbitrary exception content or user data.
  var issue = issues[stage] || issues.render;
  var subCode = '';
  if (stage === 'authorization' && err) {
    var errMsg = String(err && err.message || '');
    var authMatch = /\[(GT-AUTH-0[1-6])\]/.exec(errMsg);
    var authCode = (err && err.authCode) || (authMatch && authMatch[1]) || (/cannot open this world/i.test(errMsg) ? 'GT-AUTH-07' : '');
    var authHints = {
      'GT-AUTH-01': ['ALLOWED_USERS in Script Properties is invalid or unreadable.', 'Check that ALLOWED_USERS contains valid comma-separated Google emails with no stray symbols or spaces.'],
      'GT-AUTH-02': ['Family lists are set while ALLOWED_USERS is blank.', 'Add every parent and child Google email to ALLOWED_USERS in Script Properties.'],
      'GT-AUTH-03': ['Google did not return your signed-in account email.', 'Check the Web App deployment access setting and confirm you are signed in to a Google account in this browser profile.'],
      'GT-AUTH-04': ['Your signed-in Google account is not listed in ALLOWED_USERS.', 'Add your exact Google email to ALLOWED_USERS in Script Properties (or switch browser accounts).'],
      'GT-AUTH-05': ['FAMILY_PARENT_USERS is empty or overlaps with FAMILY_CHILD_USERS.', 'Ensure at least one adult email is in FAMILY_PARENT_USERS and no email appears in both lists.'],
      'GT-AUTH-06': ['This account is in ALLOWED_USERS but missing from the family role lists.', 'Add your email to FAMILY_PARENT_USERS (or FAMILY_CHILD_USERS for journal-only access).'],
      'GT-AUTH-07': ['This account is blocked by WORLD_ALLOWED_USERS.', 'Check WORLD_ALLOWED_USERS in Script Properties to confirm this account is included.']
    };
    if (typeof worldUnauthorizedPage_ === 'function') {
      return worldUnauthorizedPage_({
        appName: 'Growing Together',
        hint: (authCode && authHints[authCode] && authHints[authCode][0]) || 'This account does not have access to this family app.',
        code: authCode || 'GT-START-03',
        fallbackUrl: 'https://asish312.github.io/GrowingTogether/',
        accent: '#FFE1A4',
        buttonLabel: 'Open public Growing Together demo'
      });
    }
    if (authCode && authHints[authCode]) {
      issue = ['GT-START-03', authHints[authCode][0], authHints[authCode][1]];
      subCode = ' (' + authCode + ')';
    }
  }
  var allowed = ['SpreadsheetRepository.gs','AppConfig.gs','Utilities.gs','Security.gs','DataService.gs'];
  var files = (missing || []).filter(function(name) { return allowed.indexOf(name) !== -1; });
  // A known missing dependency during startup is safe to name, even if a module
  // raised the ReferenceError after the initial presence check.
  if (stage === 'configuration' && err && err.name === 'ReferenceError' && /^SpreadsheetRepository is not defined$/.test(String(err.message))) {
    issue = issues.modules; files = ['SpreadsheetRepository.gs'];
  }
  var partialError = /(?:Invalid|Missing) client HTML partial: (Styles|Galaxy|Journal|JavaScript)\b/.exec(String(err && err.message || ''));
  if ((stage === 'html' || stage === 'render') && partialError) {
    issue = issues.html;
    files = [partialError[1] + '.html'];
  } else if (stage === 'html' && /Invalid Index HTML shell/.test(String(err && err.message || ''))) {
    files = ['Index.html'];
  }
  var fileList = files.length ? '<p class="files"><strong>Required files:</strong> ' + files.join(', ') + '</p>' : '';
  return HtmlService.createHtmlOutput(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Growing Together</title>' +
    '<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;padding:24px;display:grid;place-items:center;background:radial-gradient(ellipse at top,#24345c,#080d1c 70%);color:#edf1fa;font:16px/1.6 system-ui,sans-serif}.panel{max-width:36rem;width:100%;padding:clamp(20px,5vw,36px);border:1px solid #354469;border-radius:20px;background:#111c34}h1{font-size:1.6rem;margin:4px 0;color:#ffe1a4}p{margin:12px 0}.muted{color:#bdcbe5}.files{overflow-wrap:anywhere;color:#ffe1a4}.code{font:13px ui-monospace,monospace;color:#bdcbe5}button{border:1px solid #8a9fc7;background:#253759;color:#fff;border-radius:10px;padding:12px 18px;font:inherit;cursor:pointer}button:focus-visible{outline:2px solid #ffe1a4;outline-offset:3px}</style></head>' +
    '<body><main class="panel"><span aria-hidden="true" style="color:#ffe1a4">✦</span><h1>Growing Together</h1><h2 style="font-size:1.15rem">Unable to open the family app</h2>' +
    '<p>' + issue[1] + '</p>' + fileList + '<p class="muted">' + issue[2] + '</p>' +
    '<p class="code">Reference: ' + issue[0] + subCode + '</p><button type="button" onclick="location.reload()">Try again</button>' +
    '<p class="muted" style="font-size:.82rem">No family records were changed. The owner can review Apps Script Executions for technical details.</p></main></body></html>'
  ).addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Keep the template loader private: Apps Script excludes underscore-suffixed
// functions from google.script.run. Only known client fragments may be included.
function include_(filename) {
  var expected = { Styles: ['style', '--surface'], Galaxy: ['script', 'GTGalaxy'], JavaScript: ['script', 'App'], Journal: ['script','family-journal'] };
  if (!Object.prototype.hasOwnProperty.call(expected, filename)) {
    throw new Error('Unrecognized client HTML partial.');
  }
  // HtmlOutput can normalize HTML fragments. Validate the unprocessed editor
  // source instead, before HtmlService assembles/sanitizes the full document.
  var raw;
  try {
    raw = String(HtmlService.createTemplateFromFile(filename).getRawContent()).trim();
  } catch (err) {
    throw new Error('Missing client HTML partial: ' + filename + '. Restore the HTML file.');
  }
  var spec = expected[filename];
  var opening = new RegExp('^\\s*<' + spec[0] + '(?:\\s[^>]*)?>', 'i');
  var closing = new RegExp('</' + spec[0] + '>\\s*$', 'i');
  if (!opening.test(raw) || !closing.test(raw) || raw.indexOf(spec[1]) === -1 || /\bvar\s+Security\s*=|function\s+enforceAuthorization_\s*\(/.test(raw)) {
    // Log structural facts only, not the file's contents.
    var reason = !opening.test(raw) ? 'missing opening ' + spec[0] + ' tag'
      : !closing.test(raw) ? 'missing closing ' + spec[0] + ' tag'
      : raw.indexOf(spec[1]) === -1 ? 'missing expected client marker'
      : 'server source detected';
    throw new Error('Invalid client HTML partial: ' + filename + '. ' + reason + '.');
  }
  return raw;
}

function validateWebShell_(raw) {
  if (!/^\s*<!doctype html>/i.test(raw) || !/<html\b/i.test(raw) ||
      raw.indexOf('id="app-frame"') === -1 ||
      raw.indexOf("include_('Styles')") === -1 ||
      raw.indexOf("include_('Galaxy')") === -1 ||
      raw.indexOf("include_('JavaScript')") === -1 ||
      /\bvar\s+Security\s*=|function\s+enforceAuthorization_\s*\(/.test(raw)) {
    throw new Error('Invalid Index HTML shell. Check the deployed Apps Script HTML file.');
  }
}

/**
 * Public API: Fetch initial app configuration, screens, forms,
 * first-screen data and Stage 1 companion context. Optional wisdom is deferred.
 * @param {string} sessionTicket Required web session ticket issued in doGet.
 */
function getInitialAppData(sessionTicket) {
  var startedAt = Date.now();
  try {
    var familyRole = Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    var validation = AppConfig.validateConfiguration_(config);
    var configMs = Date.now() - startedAt;

    var firstScreenKey = (config.screens && config.screens.length > 0) ? config.screens[0].key : 'HOME';
    var initialScreen = DataService.fetchScreenPayload_(firstScreenKey, config);
    var screenMs = Date.now() - startedAt - configMs;
    // External wisdom service is optional and never blocks initial family records.
    var aiStatus = typeof AIAdvisor !== 'undefined'
      ? AIAdvisor.getGeminiConfig_(config.settings)
      : { configured: false, enabled: false };

    var spreadsheetUrl = '';
    if (familyRole === 'parent') {
      try {
        var rawUrl = String(SpreadsheetRepository.getSpreadsheet_().getUrl() || '');
        if (/^https:\/\/docs\.google\.com\/spreadsheets\//.test(rawUrl)) spreadsheetUrl = rawUrl;
      } catch (urlErr) {}
    }

    if (typeof console.info === 'function') console.info('GT performance initial_config_ms=' + configMs + ' initial_screen_ms=' + screenMs + ' initial_total_ms=' + (Date.now() - startedAt));
    return AppUtils.buildSuccessPayload_({
      settings: Security.publicSettings_(config.settings),
      spreadsheetUrl: spreadsheetUrl,
      screens: DataService.getScreensWithRoadmap_(config),
      forms: config.forms,
      charts: config.charts,
      validation: validation,
      familyJournal: familyRole === 'parent',
      initialScreenKey: firstScreenKey,
      initialScreen: initialScreen,
      viewerLabel: getViewerLabel_(config.settings, sessionTicket),
      childDisplayName: getChildDisplayName_(config.settings),
      userMemberPrefs: DataService.getUserMemberPreferences_(),
      dailyQuote: null,
      aiStatus: {
        configured: Boolean(aiStatus.configured),
        enabled: Boolean(aiStatus.enabled),
        hasApiKey: Boolean(aiStatus.hasApiKey),
        aiEnabledSetting: Boolean(aiStatus.aiEnabledSetting),
        consentSetting: Boolean(aiStatus.consentSetting),
        model: aiStatus.model || 'gemini-2.5-flash'
      }
    });
  } catch (err) {
    console.error('getInitialAppData failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to initialize app configuration.');
  }
}

/**
 * Read the existing editable family profile cell once on initial load/refresh.
 * Personalization is optional: a missing sheet/cell must never prevent startup.
 */
function getChildDisplayName_(settings) {
  try {
    if (AppUtils.parseBoolean_(settings && settings.HIDE_PERSONAL_DATA, false)) return '';
    var grid = SpreadsheetRepository.readRangeGrid_('SETUP & MASTER DATA', 'B5');
    var raw = grid && grid[0] && grid[0][0];
    return Array.from(String(raw == null ? '' : raw).replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim()).slice(0,60).join('');
  } catch (err) { return ''; }
}

/**
 * A display hint from the active Google account, never the effective owner.
 * Do not send a full email, assume a person's real name, or persist identity.
 * Missing/ambiguous identity, privacy mode or invalid tickets => generic greeting.
 */
function getViewerLabel_(settings, sessionTicket) {
  try {
    if (AppUtils.parseBoolean_(settings && settings.HIDE_PERSONAL_DATA, false)) return '';
    if (!sessionTicket || !Security.verifySessionTicket_(sessionTicket) || typeof Session === 'undefined') return '';
    var email = String(Session.getActiveUser().getEmail() || '').trim();
    var match = /^([A-Za-z][A-Za-z0-9._-]{0,63})@[^@\s]+$/.exec(email);
    if (!match) return '';
    // Common account suffixes (e.g. parent123) are not part of the greeting.
    // This is a display alias, never a verified profile name or access identity.
    var alias = match[1].replace(/[._-]*\d+$/,'').replace(/[._-]+/g,' ').trim();
    if (!/^[A-Za-z][A-Za-z ]{0,31}$/.test(alias)) return '';
    return alias.replace(/\b[a-z]/g, function(ch){return ch.toUpperCase();});
  } catch (err) { return ''; }
}

/**
 * Public API: Fetch another mindful Bhagavad Gita verse on demand.
 */
function getNextVedicQuote(sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    var quote = DataService.fetchDailyVedicQuote_(config, true);
    return AppUtils.buildSuccessPayload_({ dailyQuote: quote });
  } catch (err) {
    console.error('getNextVedicQuote failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to load next verse.');
  }
}

/** Fetch the optional daily verse independently of the critical startup path. */
function getDailyVedicQuote(sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    return AppUtils.buildSuccessPayload_({ dailyQuote: DataService.fetchDailyVedicQuote_(config, false) });
  } catch (err) {
    console.warn('Daily wisdom unavailable.');
    var reason=String(err && err.message || '');
    return AppUtils.buildErrorPayload_(/^(Access restricted|Session expired)/i.test(reason) ? reason : 'Daily wisdom is temporarily unavailable.');
  }
}

/**
 * Public API: Batch-fetch all remaining enabled screens for instant client-side navigation.
 */
function getRemainingScreensData(excludeScreenKey, sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    var payloads = DataService.fetchAllScreensPayload_(config, excludeScreenKey);
    return AppUtils.buildSuccessPayload_({ screens: payloads });
  } catch (err) {
    console.error('getRemainingScreensData failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to pre-fetch screens.');
  }
}

/**
 * Public API: Fetch dynamically mapped data for a configured screen key.
 */
function getScreenData(screenKey, sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    var payload = DataService.fetchScreenPayload_(screenKey, config);
    return AppUtils.buildSuccessPayload_(payload);
  } catch (err) {
    console.error('getScreenData(' + screenKey + ') failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || ('Failed to load screen: ' + screenKey));
  }
}

/**
 * Public API: Submit a quick-entry form or status update to the spreadsheet.
 */
function submitQuickEntry(formKey, formValues, requestToken, sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();

    Security.checkAndRecordSubmissionToken_(requestToken);

    var result = DataService.saveQuickEntry_(formKey, formValues, config);
    SpreadsheetRepository.clearAllCaches_();

    return AppUtils.buildSuccessPayload_(result);
  } catch (err) {
    console.error('submitQuickEntry(' + formKey + ') failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to save entry.');
  }
}

/**
 * Public API: Single-tap quick completion for a single record row.
 */
function quickCompleteRecord(sourceKey, rowIndex, requestToken, sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    Security.checkAndRecordSubmissionToken_(requestToken);
    var result = DataService.quickCompleteRecord_(sourceKey, rowIndex, config);
    SpreadsheetRepository.clearAllCaches_();
    return AppUtils.buildSuccessPayload_(result);
  } catch (err) {
    console.error('quickCompleteRecord(' + sourceKey + ') failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to mark item completed.');
  }
}

/**
 * Public API: Single-tap quick completion for all doses in a vaccination visit.
 */
function quickCompleteVisit(sourceKey, rowIndices, requestToken, sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    Security.checkAndRecordSubmissionToken_(requestToken);
    var result = DataService.quickCompleteVisit_(sourceKey, rowIndices, config);
    SpreadsheetRepository.clearAllCaches_();
    return AppUtils.buildSuccessPayload_(result);
  } catch (err) {
    console.error('quickCompleteVisit(' + sourceKey + ') failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to mark visit completed.');
  }
}

/**
 * Public API: Reverts recent 1-tap completion using snapshot values without touching formula cells.
 */
function undoQuickComplete(items, requestToken, sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    Security.checkAndRecordSubmissionToken_(requestToken);
    var result = DataService.undoQuickCompleteBatch_(items, config);
    SpreadsheetRepository.clearAllCaches_();
    return AppUtils.buildSuccessPayload_(result);
  } catch (err) {
    console.error('undoQuickComplete failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Could not undo completion.');
  }
}

/**
 * Public API: Saves a unified Pediatric Clinic Visit (vaccines + optional growth checkup row).
 */
function saveClinicVisitBundle(bundle, requestToken, sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    Security.checkAndRecordSubmissionToken_(requestToken);
    var result = DataService.saveClinicVisitBundle_(bundle, config);
    SpreadsheetRepository.clearAllCaches_();
    return AppUtils.buildSuccessPayload_(result);
  } catch (err) {
    console.error('saveClinicVisitBundle failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to save clinic visit.');
  }
}

/**
 * Public API: Update editable non-formula fields on any CONTROLLED_UPDATE sheet row
 * (including date/time edits and reopening completed items).
 */
function updateSourceRecord(sourceKey, rowIndex, formValues, requestToken, sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    Security.checkAndRecordSubmissionToken_(requestToken);
    var result = DataService.updateSourceRecord_(sourceKey, rowIndex, formValues, config);
    SpreadsheetRepository.clearAllCaches_();
    return AppUtils.buildSuccessPayload_(result);
  } catch (err) {
    console.error('updateSourceRecord(' + sourceKey + ') failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to update record.');
  }
}

/**
 * Public API: Saves per-signed-in-user role and UI perspective preferences in UserProperties.
 */
function saveUserMemberPreferences(prefs, sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var saved = DataService.saveUserMemberPreferences_(prefs);
    return AppUtils.buildSuccessPayload_(saved);
  } catch (err) {
    console.error('saveUserMemberPreferences failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Could not save member preferences.');
  }
}

/**
 * Public API: Proactive date predictions & schema-aware Gemini briefing.
 */
function getProactiveBriefing(sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    var briefing = AIAdvisor.generateProactiveBriefing_(config);
    return AppUtils.buildSuccessPayload_(briefing);
  } catch (err) {
    console.error('getProactiveBriefing failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to generate proactive briefing.');
  }
}

/**
 * Public API: Stage 2 optional Gemini Story Brief (gracefully falls back to Stage 1 offline story).
 */
function getCompanionStoryBrief(sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    var brief = AIAdvisor.generateStoryBrief_(config);
    return AppUtils.buildSuccessPayload_(brief);
  } catch (err) {
    console.error('getCompanionStoryBrief failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to generate story brief.');
  }
}

/**
 * Public API: Stage 2 optional Gemini conversational story reflection.
 */
function askCompanionAdvisor(question, history, sessionTicket, screenContext, itemContext) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    var reply = AIAdvisor.askStoryAdvisor_(question, history, config, screenContext, itemContext);
    return AppUtils.buildSuccessPayload_(reply);
  } catch (err) {
    console.error('askCompanionAdvisor failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to generate reflection.');
  }
}

/**
 * Public API: Dynamic sheet-driven Gemini insight for a single life domain (Stage 2, falls back to Stage 1).
 */
function getDomainAdvisorInsight(domainKey, sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    var insight = AIAdvisor.askDomainInsight_(domainKey, config);
    return AppUtils.buildSuccessPayload_(insight);
  } catch (err) {
    console.error('getDomainAdvisorInsight(' + domainKey + ') failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to generate domain insight.');
  }
}

/**
 * Public API: Fetch live dynamic settings, family profile values & domain prompt configurations.
 */
function getAppSettingsPayload(sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    var payload = DataService.buildSettingsPayload_(config);
    return AppUtils.buildSuccessPayload_(payload);
  } catch (err) {
    console.error('getAppSettingsPayload failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to load settings.');
  }
}

/**
 * Public API: Persist dynamic settings safely to APP CONFIG, allowlisted profile cells & Script Properties.
 */
function saveDynamicSettings(payload, sessionTicket) {
  try {
    var role = Security.verifyWebRequest_(null, sessionTicket, true);
    var config = AppConfig.loadConfiguration_();
    var summary = DataService.saveDynamicSettings_(payload, config, role);
    var freshConfig = AppConfig.loadConfiguration_();
    var settingsPayload = DataService.buildSettingsPayload_(freshConfig);
    return AppUtils.buildSuccessPayload_({
      summary: summary,
      settingsPayload: settingsPayload
    });
  } catch (err) {
    console.error('saveDynamicSettings failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to save dynamic settings.');
  }
}

/**
 * Public API: Clear cached configuration and sheet buffers, then reload initial metadata.
 */
function refreshAppData(sessionTicket) {
  try {
    Security.verifyWebRequest_(null, sessionTicket, true);
    SpreadsheetRepository.clearAllCaches_();
    return getInitialAppData(sessionTicket);
  } catch (err) {
    console.error('refreshAppData failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to refresh application data.');
  }
}

/**
 * Setup Utility: Creates or populates APP CONFIG without modifying functional data sheets.
 */
function setupAppConfig_() {
  var result = AppConfig.initializeAppConfigSheet_();
  SpreadsheetRepository.clearAllCaches_();
  console.log('setupAppConfig complete: ' + JSON.stringify(result));
  return result;
}

/**
 * Setup Utility: Appends missing A. APP SETTINGS keys and upgrades legacy Odia/name values.
 */
function syncMissingAppSettings_() {
  var result = AppConfig.syncMissingAppSettings_();
  SpreadsheetRepository.clearAllCaches_();
  console.log('syncMissingAppSettings complete: ' + JSON.stringify(result));
  return result;
}

/**
 * Editor helper (no trailing underscore so it appears in the Run dropdown).
 * Validates ALLOWED_USERS, family role lists, owner access, and redirect URL.
 * Never logs secrets, API keys, or spreadsheet IDs.
 */
function checkAccessConfig() {
  try {
    var props = PropertiesService.getScriptProperties();
    var active = '';
    var effective = '';
    try { active = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase(); } catch (_) {}
    try { effective = String(Session.getEffectiveUser().getEmail() || '').trim().toLowerCase(); } catch (_) {}
    if (!effective || !active || active !== effective || !Security.isWorkbookOwner_()) {
      throw new Error('Run checkAccessConfig from the Apps Script editor as the project owner.');
    }
    var split = function(raw) {
      return String(raw || '').split(',').map(function(e) { return e.trim().toLowerCase(); }).filter(Boolean);
    };
    var allowed = split(props.getProperty('ALLOWED_USERS'));
    var parents = split(props.getProperty('FAMILY_PARENT_USERS'));
    var children = split(props.getProperty('FAMILY_CHILD_USERS'));
    var world = split(props.getProperty('WORLD_ALLOWED_USERS'));
    var policy = Security.getAuthorizationPolicy_(null);
    var issues = [];
    if (!policy.valid) issues.push('ALLOWED_USERS is invalid.');
    if (!policy.restricted && (parents.length || children.length)) {
      issues.push('FAMILY_PARENT_USERS or FAMILY_CHILD_USERS is set while ALLOWED_USERS is blank.');
    }
    if (parents.length || children.length) {
      if (!parents.length) issues.push('FAMILY_PARENT_USERS is empty.');
      parents.forEach(function(e) {
        if (children.indexOf(e) !== -1) issues.push('Overlap in parent and child lists: ' + e);
        if (allowed.indexOf(e) === -1) issues.push('Parent missing from ALLOWED_USERS: ' + e);
      });
      children.forEach(function(e) {
        if (allowed.indexOf(e) === -1) issues.push('Child missing from ALLOWED_USERS: ' + e);
      });
    }
    if (world.length && allowed.length) {
      allowed.forEach(function(e) {
        if (world.indexOf(e) === -1) issues.push('Allowed user missing from WORLD_ALLOWED_USERS: ' + e);
      });
    }
    var report = {
      owner: active,
      allowedCount: allowed.length,
      parentCount: parents.length,
      childCount: children.length,
      worldAllowedCount: world.length,
      ownerInAllowed: !policy.restricted || allowed.indexOf(active) !== -1,
      ownerInParents: !parents.length || parents.indexOf(active) !== -1,
      usingDefaults: Object.keys(GT_SCRIPT_DEFAULTS).filter(function(key) {
        var raw = props.getProperty(key);
        return raw === null || raw === undefined || String(raw).trim() === '';
      }),
      redirectUrl: typeof worldUnauthRedirectUrl_ === 'function'
        ? worldUnauthRedirectUrl_('https://asish312.github.io/GrowingTogether/')
        : 'https://asish312.github.io/GrowingTogether/',
      issues: issues,
      status: issues.length ? 'FIX_ISSUES' : 'OK'
    };
    console.log('checkAccessConfig ' + report.status + ' (' + issues.length + ' issues)');
    return AppUtils.buildSuccessPayload_(report);
  } catch (err) {
    return AppUtils.buildErrorPayload_(err.message || 'Access check failed.');
  }
}

var GT_SCRIPT_DEFAULTS = Object.freeze({
  HIDE_PERSONAL_DATA: 'FALSE',
  GT_ACCESS_LOG: 'FALSE',
  SHARE_MOMENT_DATES: 'FALSE',
  DAILY_GUIDANCE_CONSENT: 'FALSE',
  GEMINI_MODEL: 'gemini-2.5-flash'
});

/**
 * Editor helper: seeds missing non-empty default flags into Script Properties.
 * Never overwrites existing values, never writes empty strings (rejected by Project Settings),
 * and never touches Sheet IDs, allowlists, ENABLE_DESTRUCTIVE_TESTS, API keys, or URLs.
 */
function initGrowingDefaultProperties() {
  try {
    var role = Security.enforceAuthorization_();
    if (role !== 'parent') {
      return AppUtils.buildErrorPayload_('Only parents can initialize default settings.');
    }
    var store = PropertiesService.getScriptProperties();
    var existing = store.getProperties();
    var seeded = [];
    var kept = [];
    var skippedEmpty = [];
    Object.keys(GT_SCRIPT_DEFAULTS).forEach(function(key) {
      var raw = existing[key];
      if (raw === null || raw === undefined || String(raw).trim() === '') {
        var value = String(GT_SCRIPT_DEFAULTS[key]).trim();
        if (!value) {
          skippedEmpty.push(key);
          return;
        }
        store.setProperty(key, value);
        seeded.push(key);
      } else {
        kept.push(key);
      }
    });
    console.log(JSON.stringify({ seededCount: seeded.length, seeded: seeded, keptCount: kept.length, skippedEmpty: skippedEmpty }));
    return AppUtils.buildSuccessPayload_({ seeded: seeded, kept: kept, skippedEmpty: skippedEmpty });
  } catch (err) {
    return AppUtils.buildErrorPayload_(err.message || 'Default initialization failed.');
  }
}
