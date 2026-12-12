/**
 * Growing Together — Apps Script Web App Entry Point
 * Serves the HtmlService web app shell and exposes validated, config-driven endpoints.
 */

function doGet(e) {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.enforceAuthorization_(config.settings);
    var settings = config.settings || {};
    var appName = settings.APP_NAME || 'Growing Together';
    var defaultTheme = String(settings.DEFAULT_THEME || '').toLowerCase() === 'light' ? 'light' : 'dark';
    var ambientSkyEnabled = AppUtils.parseBoolean_(settings.AMBIENT_SKY_ENABLED, true);
    var aiConfigured = typeof AIAdvisor !== 'undefined' && AIAdvisor.getGeminiConfig_(settings).configured;

    var template = HtmlService.createTemplateFromFile('Index');
    validateWebShell_(template.getRawContent());
    template.sessionTicket = Security.issueSessionTicket_();
    template.bootConfigJson = JSON.stringify({
      defaultTheme: defaultTheme,
      aiConfigured: aiConfigured,
      ambientSkyEnabled: ambientSkyEnabled
    }).replace(/</g, '\\u003c');

    return template.evaluate()
      .setTitle(appName)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
  } catch (err) {
    // Never send server source, stack traces or private configuration to the browser.
    console.error('Growing Together startup failed: ' + String(err && err.message || err));
    return HtmlService.createHtmlOutput(
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Growing Together</title></head>' +
      '<body style="font:16px system-ui,sans-serif;max-width:32rem;margin:12vh auto;padding:20px">' +
      '<h1>Growing Together</h1><p>Unable to open the family app.</p>' +
      '<p>Confirm that you are using an authorized Google account and the latest deployed version. ' +
      'If the problem continues, ask the owner to check Apps Script Executions and the HTML file setup.</p></body></html>'
    ).addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
}

// Keep the template loader private: Apps Script excludes underscore-suffixed
// functions from google.script.run. Only known client fragments may be included.
function include_(filename) {
  var expected = { Styles: ['style', '--surface'], Galaxy: ['script', 'GTGalaxy'], JavaScript: ['script', 'App'] };
  if (!Object.prototype.hasOwnProperty.call(expected, filename)) {
    throw new Error('Unrecognized client HTML partial.');
  }
  var raw = HtmlService.createHtmlOutputFromFile(filename).getContent();
  var spec = expected[filename];
  var opening = new RegExp('^\\s*<' + spec[0] + '(?:\\s[^>]*)?>', 'i');
  var closing = new RegExp('</' + spec[0] + '>\\s*$', 'i');
  if (!opening.test(raw) || !closing.test(raw) || raw.indexOf(spec[1]) === -1 || /\\bvar\\s+Security\\s*=|function\\s+enforceAuthorization_\\s*\\(/.test(raw)) {
    throw new Error('Invalid client HTML partial: ' + filename + '. Check file type and contents.');
  }
  return raw;
}

function validateWebShell_(raw) {
  if (!/^\\s*<!doctype html>/i.test(raw) || !/<html\\b/i.test(raw) ||
      raw.indexOf('id="app-frame"') === -1 ||
      raw.indexOf("include_('Styles')") === -1 ||
      raw.indexOf("include_('Galaxy')") === -1 ||
      raw.indexOf("include_('JavaScript')") === -1 ||
      /\\bvar\\s+Security\\s*=|function\\s+enforceAuthorization_\\s*\\(/.test(raw)) {
    throw new Error('Invalid Index HTML shell. Check the deployed Apps Script HTML file.');
  }
}

/**
 * Public API: Fetch initial app configuration, screens, forms,
 * daily Vedic quote, Stage 1 companion context, and all enabled screen payloads.
 * @param {string=} sessionTicket Optional web session ticket issued in doGet.
 */
function getInitialAppData(sessionTicket) {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.verifyWebRequest_(config.settings, sessionTicket, Boolean(sessionTicket));
    var validation = AppConfig.validateConfiguration_(config);

    var firstScreenKey = (config.screens && config.screens.length > 0) ? config.screens[0].key : 'HOME';
    var initialScreen = DataService.fetchScreenPayload_(firstScreenKey, config);
    var dailyQuote = DataService.fetchDailyVedicQuote_(config);
    var aiStatus = typeof AIAdvisor !== 'undefined'
      ? AIAdvisor.getGeminiConfig_(config.settings)
      : { configured: false, enabled: false };

    return AppUtils.buildSuccessPayload_({
      settings: config.settings,
      screens: DataService.getScreensWithRoadmap_(config),
      forms: config.forms,
      charts: config.charts,
      validation: validation,
      initialScreenKey: firstScreenKey,
      initialScreen: initialScreen,
      dailyQuote: dailyQuote,
      aiStatus: { configured: aiStatus.configured, enabled: aiStatus.enabled }
    });
  } catch (err) {
    console.error('getInitialAppData failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to initialize app configuration.');
  }
}

/**
 * Public API: Fetch another mindful Bhagavad Gita verse on demand.
 */
function getNextVedicQuote(sessionTicket) {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.verifyWebRequest_(config.settings, sessionTicket, Boolean(sessionTicket));
    var quote = DataService.fetchDailyVedicQuote_(config, true);
    return AppUtils.buildSuccessPayload_({ dailyQuote: quote });
  } catch (err) {
    console.error('getNextVedicQuote failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to load next verse.');
  }
}

/**
 * Public API: Batch-fetch all remaining enabled screens for instant client-side navigation.
 */
function getRemainingScreensData(excludeScreenKey, sessionTicket) {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.verifyWebRequest_(config.settings, sessionTicket, Boolean(sessionTicket));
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
    var config = AppConfig.loadConfiguration_();
    Security.verifyWebRequest_(config.settings, sessionTicket, Boolean(sessionTicket));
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
    var config = AppConfig.loadConfiguration_();
    Security.verifyWebRequest_(config.settings, sessionTicket, Boolean(sessionTicket));

    if (requestToken) {
      Security.checkAndRecordSubmissionToken_(requestToken);
    }

    var result = DataService.saveQuickEntry_(formKey, formValues, config);
    SpreadsheetRepository.clearAllCaches_();

    return AppUtils.buildSuccessPayload_(result);
  } catch (err) {
    console.error('submitQuickEntry(' + formKey + ') failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to save entry.');
  }
}

/**
 * Public API: Stage 2 optional Gemini Story Brief (gracefully falls back to Stage 1 offline story).
 */
function getCompanionStoryBrief(sessionTicket) {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.verifyWebRequest_(config.settings, sessionTicket, Boolean(sessionTicket));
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
function askCompanionAdvisor(question, history, sessionTicket, screenContext) {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.verifyWebRequest_(config.settings, sessionTicket, Boolean(sessionTicket));
    var reply = AIAdvisor.askStoryAdvisor_(question, history, config, screenContext);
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
    var config = AppConfig.loadConfiguration_();
    Security.verifyWebRequest_(config.settings, sessionTicket, Boolean(sessionTicket));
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
    var config = AppConfig.loadConfiguration_();
    Security.verifyWebRequest_(config.settings, sessionTicket, Boolean(sessionTicket));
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
    var config = AppConfig.loadConfiguration_();
    Security.verifyWebRequest_(config.settings, sessionTicket, Boolean(sessionTicket));
    var summary = DataService.saveDynamicSettings_(payload, config);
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
    var config = AppConfig.loadConfiguration_();
    Security.verifyWebRequest_(config.settings, sessionTicket, Boolean(sessionTicket));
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
function setupAppConfig() {
  var result = AppConfig.initializeAppConfigSheet_();
  SpreadsheetRepository.clearAllCaches_();
  console.log('setupAppConfig complete: ' + JSON.stringify(result));
  return result;
}

/**
 * Setup Utility: Appends missing A. APP SETTINGS keys and upgrades legacy Odia/name values.
 */
function syncMissingAppSettings() {
  var result = AppConfig.syncMissingAppSettings_();
  SpreadsheetRepository.clearAllCaches_();
  console.log('syncMissingAppSettings complete: ' + JSON.stringify(result));
  return result;
}
