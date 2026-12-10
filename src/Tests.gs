/**
 * Growing Together — Configuration Dry-Run, Living Companion & Quick-Entry Test Utilities
 * Run these functions manually from the Apps Script editor before deploying.
 */

var TEST_STORAGE_KEY = 'LAST_TEST_INSERTS';

/**
 * Unified test runner: executes dry-run checks, inserts a test record via quick-entry,
 * verifies the row, cleans up the test row, and logs a diagnostic report.
 */
function runAllTests(formKey) {
  var report = {
    startedAt: new Date().toISOString(),
    ok: false,
    dryRun: null,
    advisorCheck: null,
    insert: { executed: false, verified: false, details: null, error: null },
    cleanup: null,
    finishedAt: null
  };

  try {
    report.dryRun = dryRunAllConfigurations();
    report.ai = dryRunAiConfiguration();

    // Verify Stage 1 / Stage 2 companion & story advisor behave safely
    var cfg = AppConfig.loadConfiguration_();
    var homePayload = DataService.fetchScreenPayload_('HOME', cfg);
    var brief = AIAdvisor.generateStoryBrief_(cfg);
    var reality = DataService.buildFinancialReality_(cfg, []);
    var finInsight = AIAdvisor.askDomainInsight_('FINANCIAL', cfg);
    report.advisorCheck = {
      hasJourneyConstellation: Boolean(homePayload.journeyConstellation && homePayload.journeyConstellation.nodes.length === 4),
      hasCompanionContext: Boolean(homePayload.companion && homePayload.companion.allRules.length === 10),
      hasDomainInsights: Boolean(cfg.domainInsights && cfg.domainInsights.length === 8),
      hasFinancialReality: Boolean(reality && reality.yearsTo18 > 0),
      briefMode: brief.mode,
      domainInsightMode: finInsight.mode
    };

    var targetForm = formKey
      ? cfg.forms.filter(function(f) { return f.formKey === formKey; })[0]
      : cfg.forms.filter(function(f) { return f.mode !== 'UPDATE'; })[0];

    if (!targetForm) {
      report.insert.error = 'No APPEND quick-entry form found in APP CONFIG' + (formKey ? ' matching "' + formKey + '"' : '') + '.';
    } else {
      var insertResult = testQuickEntryInsert(targetForm.formKey);
      report.insert.executed = true;
      report.insert.details = insertResult;

      var sourceDef = cfg.sources.filter(function(s) { return s.sourceKey === targetForm.sourceKey; })[0];
      if (sourceDef) {
        var fetched = SpreadsheetRepository.fetchSheetRows_(sourceDef.sheetName, sourceDef.headerRow, sourceDef.firstDataRow);
        var matchedRow = fetched.rows.filter(function(r) {
          return r._rowIndex === insertResult.rowIndex;
        })[0];
        report.insert.verified = Boolean(matchedRow);
      }
    }
  } catch (err) {
    report.insert.error = err.message || String(err);
  } finally {
    report.cleanup = deleteTestResults();
    report.finishedAt = new Date().toISOString();
    report.ok = Boolean(
      report.dryRun &&
      report.dryRun.ok &&
      report.advisorCheck &&
      report.advisorCheck.hasJourneyConstellation &&
      report.advisorCheck.hasCompanionContext &&
      report.insert.executed &&
      report.insert.verified &&
      !report.insert.error &&
      report.cleanup &&
      report.cleanup.deletedCount > 0
    );

    Logger.log('=== GROWING TOGETHER DIAGNOSTIC REPORT ===\n' + JSON.stringify(report, null, 2));
  }

  return report;
}

/**
 * Dry-run check validating APP CONFIG, central DOB, screens, source sheets,
 * field headers, and quick-entry form permissions without modifying the workbook.
 */
function dryRunAllConfigurations() {
  SpreadsheetRepository.clearAllCaches_();
  var config = AppConfig.loadConfiguration_();
  var validation = AppConfig.validateConfiguration_(config);
  var issues = validation.issues.slice();
  var screenResults = [];

  config.screens.forEach(function(scr) {
    try {
      var payload = DataService.fetchScreenPayload_(scr.key, config);
      var rowTotal = (payload.sections || []).reduce(function(sum, sec) {
        return sum + (sec.rows ? sec.rows.length : 0);
      }, 0);
      screenResults.push({ screen: scr.key, ok: true, sections: (payload.sections || []).length, rows: rowTotal });
    } catch (err) {
      issues.push('Screen "' + scr.key + '" failed: ' + err.message);
      screenResults.push({ screen: scr.key, ok: false, error: err.message });
    }
  });

  config.sources.forEach(function(src) {
    var fetched = SpreadsheetRepository.fetchSheetRows_(src.sheetName, src.headerRow, src.firstDataRow, 1);
    if (fetched.missing) {
      issues.push('Source "' + src.sourceKey + '" sheet "' + src.sheetName + '" not found.');
      return;
    }

    var fieldMap = config.fieldsBySource[src.sourceKey] || {};
    Object.keys(fieldMap).forEach(function(headerName) {
      if (fetched.headers.indexOf(headerName) === -1) {
        issues.push('Source "' + src.sourceKey + '" missing configured header "' + headerName + '" in "' + src.sheetName + '".');
      }
    });
  });

  config.forms.forEach(function(form) {
    var src = config.sources.filter(function(s) { return s.sourceKey === form.sourceKey; })[0];
    if (!src) {
      issues.push('Form "' + form.formKey + '" references missing source "' + form.sourceKey + '".');
      return;
    }
    if (src.writeMode === 'READ_ONLY') {
      issues.push('Form "' + form.formKey + '" targets READ_ONLY source "' + src.sourceKey + '".');
    }

    var fMap = config.fieldsBySource[src.sourceKey] || {};
    var editableCount = Object.keys(fMap).filter(function(h) { return fMap[h].editable; }).length;
    if (editableCount === 0) {
      issues.push('Form "' + form.formKey + '" has no editable fields in APP CONFIG for "' + src.sourceKey + '".');
    }
  });

  return {
    ok: issues.length === 0,
    issueCount: issues.length,
    issues: issues,
    screensChecked: screenResults.length,
    sourcesChecked: config.sources.length,
    formsChecked: config.forms.length
  };
}

/**
 * Validates AI settings without calling an external provider or reading child records.
 * AI being disabled is a valid and recommended default.
 */
function dryRunAiConfiguration() {
  SpreadsheetRepository.clearAllCaches_();
  var config = AppConfig.loadConfiguration_();
  var status = AiService.getStatus_(config);
  var validation = AiService.validateConfiguration_(config);
  var issues = validation.issues.slice();
  var warnings = validation.warnings.slice();

  if (status.enabled && status.consentGranted && status.needsIdentity) {
    issues.push('Google cannot verify the current account. Use a web-app deployment that runs as the signed-in user and confirm ALLOWED_USERS.');
  }
  if (status.enabled && status.consentGranted && status.needsApiKey) {
    issues.push('The selected provider credential is missing from Apps Script Script Properties.');
  }

  var result = {
    ok: issues.length === 0,
    aiEnabled: status.enabled,
    externalProcessingConsent: status.consentGranted,
    readyForRequests: status.available && validation.ok,
    provider: status.provider,
    model: status.model,
    credentialPropertyConfigured: Boolean(status.apiKeyProperty),
    explicitUserAllowlistConfigured: !status.needsAuthorizedUsers,
    currentUserAuthorized: !status.needsAuthorizedUsers && !status.needsIdentity,
    approvedSourcesConfigured: status.contextConfigured,
    issueCount: issues.length,
    issues: issues,
    warnings: warnings
  };
  console.log('AI configuration dry run (no provider call, no record values read): ' + JSON.stringify(result));
  return result;
}

/**
 * Inserts a single [TEST] record through DataService.saveQuickEntry_() using
 * APP CONFIG field definitions, and tracks it for cleanup.
 * @param {string=} formKey Optional quick-entry form key from APP CONFIG.
 * @returns {Object} Inserted row metadata.
 */
function testQuickEntryInsert(formKey) {
  SpreadsheetRepository.clearAllCaches_();
  var config = AppConfig.loadConfiguration_();

  var targetForm = formKey
    ? config.forms.filter(function(f) { return f.formKey === formKey; })[0]
    : config.forms.filter(function(f) { return f.mode !== 'UPDATE'; })[0];

  if (!targetForm) {
    throw new Error('No APPEND quick-entry form found in APP CONFIG' + (formKey ? ' matching "' + formKey + '"' : '') + '.');
  }
  if (targetForm.mode === 'UPDATE') {
    throw new Error('Form "' + targetForm.formKey + '" is an UPDATE form. Pass an APPEND formKey to testQuickEntryInsert().');
  }

  var sourceDef = config.sources.filter(function(s) { return s.sourceKey === targetForm.sourceKey; })[0];
  if (!sourceDef) {
    throw new Error('Target source "' + targetForm.sourceKey + '" not found in APP CONFIG.');
  }

  var fieldConfigs = config.fieldsBySource[sourceDef.sourceKey] || {};
  var testValues = {};
  var todayIso = AppUtils.formatIsoDate_(new Date());

  Object.keys(fieldConfigs).forEach(function(headerName) {
    var f = fieldConfigs[headerName];
    if (!f.editable) return;

    if (f.fieldType === 'BOOLEAN') {
      testValues[headerName] = true;
    } else if (f.fieldType === 'DATE') {
      testValues[headerName] = todayIso;
    } else if (f.fieldType === 'NUMBER' || f.fieldType === 'CURRENCY') {
      testValues[headerName] = 1;
    } else if (f.options && f.options.length > 0) {
      testValues[headerName] = f.options[0];
    } else {
      testValues[headerName] = '[TEST] ' + f.displayLabel;
    }
  });

  var result = DataService.saveQuickEntry_(targetForm.formKey, testValues, config);
  SpreadsheetRepository.clearAllCaches_();

  var props = PropertiesService.getScriptProperties();
  var existingRaw = props.getProperty(TEST_STORAGE_KEY);
  var tracked = [];
  if (existingRaw) {
    try { tracked = JSON.parse(existingRaw) || []; } catch (e) { tracked = []; }
  }
  tracked.push({
    formKey: targetForm.formKey,
    sheetName: result.sheetName,
    rowIndex: result.rowIndex,
    firstDataRow: sourceDef.firstDataRow || 2,
    insertedAt: new Date().toISOString()
  });
  props.setProperty(TEST_STORAGE_KEY, JSON.stringify(tracked));

  return result;
}

/**
 * Deletes all test rows previously inserted by testQuickEntryInsert().
 */
function deleteTestResults() {
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty(TEST_STORAGE_KEY);
  if (!raw) {
    return { deletedCount: 0, details: [] };
  }

  var tracked = [];
  try { tracked = JSON.parse(raw) || []; } catch (e) { tracked = []; }
  if (tracked.length === 0) {
    props.deleteProperty(TEST_STORAGE_KEY);
    return { deletedCount: 0, details: [] };
  }

  tracked.sort(function(a, b) {
    return (b.rowIndex || 0) - (a.rowIndex || 0);
  });

  var details = [];
  var deletedCount = 0;

  tracked.forEach(function(item) {
    var res = SpreadsheetRepository.deleteRow_(item.sheetName, item.firstDataRow, item.rowIndex);
    details.push(res);
    if (res.deleted) {
      deletedCount++;
    }
  });

  props.deleteProperty(TEST_STORAGE_KEY);
  SpreadsheetRepository.clearAllCaches_();
  return { deletedCount: deletedCount, details: details };
}
