/**
 * Growing Together — Mobile App Backend Entry Point
 * Serves the HtmlService web app shell and exposes validated, config-driven endpoints.
 */

function doGet(e) {
  var config = AppConfig.loadConfiguration_();
  Security.enforceAuthorization_(config.settings);

  var appName = (config.settings && config.settings.APP_NAME)
    ? config.settings.APP_NAME
    : 'Growing Together';
  var template = HtmlService.createTemplateFromFile('Index');
  return template.evaluate()
    .setTitle(appName)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Public API: Fetch initial app configuration, theme tokens, screens, forms,
 * daily Vedic quote, and all enabled screen payloads in a single round-trip.
 */
function getInitialAppData() {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.enforceAuthorization_(config.settings);
    var validation = AppConfig.validateConfiguration_(config);

    var firstScreenKey = (config.screens && config.screens.length > 0) ? config.screens[0].key : 'HOME';
    var initialScreen = DataService.fetchScreenPayload_(firstScreenKey, config);
    var allScreens = DataService.fetchAllScreensPayload_(config, firstScreenKey);
    var dailyQuote = DataService.fetchDailyVedicQuote_(config);

    return AppUtils.buildSuccessPayload_({
      settings: config.settings,
      screens: config.screens,
      forms: config.forms,
      charts: config.charts,
      validation: validation,
      initialScreenKey: firstScreenKey,
      initialScreen: initialScreen,
      allScreens: allScreens,
      dailyQuote: dailyQuote,
      ai: AiService.getStatus_(config),
      privacyMode: Security.isPrivacyModeEnabled_(config.settings)
    });
  } catch (err) {
    console.error('getInitialAppData failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to initialize app configuration.');
  }
}

/**
 * Public API: Fetch another mindful Vedic verse on demand.
 */
function getNextVedicQuote() {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.enforceAuthorization_(config.settings);
    var quote = DataService.fetchDailyVedicQuote_(config, true);
    return AppUtils.buildSuccessPayload_({ dailyQuote: quote });
  } catch (err) {
    console.error('getNextVedicQuote failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to load next verse.');
  }
}

/**
 * Public API: Batch-fetch all remaining enabled screens for instant client-side navigation.
 * @param {string=} excludeScreenKey Screen key already loaded in getInitialAppData.
 */
function getRemainingScreensData(excludeScreenKey) {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.enforceAuthorization_(config.settings);
    var payloads = DataService.fetchAllScreensPayload_(config, excludeScreenKey);
    return AppUtils.buildSuccessPayload_({ screens: payloads });
  } catch (err) {
    console.error('getRemainingScreensData failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to pre-fetch screens.');
  }
}

/**
 * Public API: Fetch dynamically mapped data for a configured screen key.
 * @param {string} screenKey
 */
function getScreenData(screenKey) {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.enforceAuthorization_(config.settings);
    var payload = DataService.fetchScreenPayload_(screenKey, config);
    return AppUtils.buildSuccessPayload_(payload);
  } catch (err) {
    console.error('getScreenData(' + screenKey + ') failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || ('Failed to load screen: ' + screenKey));
  }
}

/**
 * Public API: Submit a quick-entry form or status update to the spreadsheet.
 * Validates against APP CONFIG rules, protects formulas, and prevents duplicate submissions.
 * @param {string} formKey
 * @param {Object} formValues
 * @param {string} requestToken
 */
function submitQuickEntry(formKey, formValues, requestToken) {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.enforceAuthorization_(config.settings);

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
 * Public API: Clear cached configuration and sheet buffers, then reload initial metadata.
 */
function refreshAppData() {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.enforceAuthorization_(config.settings);
    SpreadsheetRepository.clearAllCaches_();
    return getInitialAppData();
  } catch (err) {
    console.error('refreshAppData failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Failed to refresh application data.');
  }
}

/**
 * Public API: Persist the signed-in user's personal-data privacy preference.
 * The workbook-wide HIDE_PERSONAL_DATA setting always overrides a user preference.
 * @param {boolean} enabled
 */
function setPersonalDataPrivacyMode(enabled) {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.enforceAuthorization_(config.settings);
    var result = Security.setPrivacyMode_(enabled, config.settings);
    return AppUtils.buildSuccessPayload_(result);
  } catch (err) {
    console.error('setPersonalDataPrivacyMode failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'Unable to update privacy mode.');
  }
}

/**
 * Public API: Generate a parent-support response using only explicitly allowlisted
 * workbook fields. The endpoint rechecks authorization and consent on every call.
 * @param {string} prompt
 * @param {string=} mode REFLECTION, PLAY_IDEAS, WEEKLY_SUMMARY, or QUESTION
 */
function askGrowingTogetherAI(prompt, mode) {
  try {
    var config = AppConfig.loadConfiguration_();
    Security.enforceAuthorization_(config.settings);
    var result = AiService.ask_(prompt, mode, config);
    return AppUtils.buildSuccessPayload_(result);
  } catch (err) {
    console.error('askGrowingTogetherAI failed: ' + err.message);
    return AppUtils.buildErrorPayload_(err.message || 'AI request failed.');
  }
}

/**
 * Setup Utility (Run manually from the Apps Script editor):
 * Inspects the existing workbook and creates or populates the APP CONFIG sheet
 * without modifying any functional data sheets.
 */
function setupAppConfig() {
  var result = AppConfig.initializeAppConfigSheet_();
  SpreadsheetRepository.clearAllCaches_();
  console.log('setupAppConfig complete: ' + JSON.stringify(result));
  return result;
}

/**
 * Setup Utility (Run manually from the Apps Script editor):
 * Appends any missing A. APP SETTINGS keys to an existing APP CONFIG sheet
 * without overwriting existing settings or subsequent tables.
 */
function syncMissingAppSettings() {
  var result = AppConfig.syncMissingAppSettings_();
  SpreadsheetRepository.clearAllCaches_();
  console.log('syncMissingAppSettings complete: ' + JSON.stringify(result));
  return result;
}
