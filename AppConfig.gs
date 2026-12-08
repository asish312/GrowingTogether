/**
 * Growing Together — Dynamic Configuration Registry
 * Loads all app settings, screens, sources, field schemas, quick-entry forms, charts,
 * status styles, and appreciation messages from the APP CONFIG worksheet.
 */

var AppConfig = (function() {

  var CACHE_KEY = 'app_config_v4';

  function loadConfiguration_() {
    var cache = CacheService.getScriptCache();
    var cached = cache.get(CACHE_KEY);
    if (cached) {
      try { return JSON.parse(cached); } catch (e) {
        console.warn('Failed to parse cached APP CONFIG: ' + e.message);
      }
    }

    var ss = SpreadsheetRepository.getSpreadsheet_();
    var configSheet = ss.getSheetByName('APP CONFIG');

    var parsed = {
      hasConfigSheet: Boolean(configSheet),
      settings: {},
      screens: [],
      sources: [],
      fieldsBySource: {},
      forms: [],
      charts: [],
      statusStylesBySource: {},
      appreciationMessages: []
    };

    if (configSheet && configSheet.getLastRow() > 0) {
      parseConfigSheet_(configSheet, parsed);
    } else {
      console.warn('APP CONFIG sheet not found or empty; using discovered sources and default settings.');
    }

    var scriptHidePersonal = PropertiesService.getScriptProperties().getProperty('HIDE_PERSONAL_DATA');
    if ((parsed.settings.HIDE_PERSONAL_DATA === undefined || parsed.settings.HIDE_PERSONAL_DATA === '') && scriptHidePersonal !== null && scriptHidePersonal !== '') {
      parsed.settings.HIDE_PERSONAL_DATA = String(scriptHidePersonal).trim();
    }

    parsed.settings = Object.assign({
      APP_NAME: 'Growing Together',
      APP_SUBTITLE: 'A Journey of Care, Discovery & Possibilities',
      DOB_SHEET: 'SETUP & MASTER DATA',
      DOB_CELL: 'B6',
      TIME_ZONE: 'Asia/Kolkata',
      DATE_FORMAT: 'DD-MMM-YYYY',
      CURRENCY_SYMBOL: '₹',
      CACHE_TTL_SECONDS: '300',
      DEFAULT_THEME: 'dark',
      HIDE_PERSONAL_DATA: 'false',
      DAILY_QUOTE_ENDPOINT: 'slok',
      WELCOME_MESSAGES: "✨ ଆଜି ଆପଣଙ୍କ ମନରେ କ'ଣ ଅଛି?|🌿 ଟିକିଏ ଶାନ୍ତ ନିଶ୍ୱାସ ନିଅନ୍ତୁ — ପ୍ରତିଟି ଛୋଟ ମୁହୂର୍ତ୍ତ ମୂଲ୍ୟବାନ।|💛 ଆଜି ଆପଣ ଦୁହିଁଙ୍କୁ କେଉଁ କଥା ହସାଇଲା?|🕊️ ଆପଣଙ୍କ ଘର ଶାନ୍ତି ଏବଂ କୃତଜ୍ଞତାରେ ପୂର୍ଣ୍ଣ ହେଉ।|📸 ଦିନଟି ବିତିଯିବା ପୂର୍ବରୁ ଏକ ଛୋଟିଆ ସ୍ମୃତିକୁ ସାଇତି ରଖନ୍ତୁ।",
      THEME_PRIMARY: '#4F5D95',
      THEME_ACCENT: '#3D7A5A',
      THEME_BG: '#FAF8F5',
      LITTLE_WINS_ENABLED: 'true',
      LITTLE_WINS_TITLE: 'Our Little Wins',
      AI_ENABLED: 'false',
      AI_EXTERNAL_PROCESSING_CONSENT: 'false',
      AI_PROVIDER: 'GEMINI',
      AI_MODEL: 'gemini-2.5-flash',
      AI_ALLOWED_SOURCE_KEYS: '',
      AI_CONTEXT_FIELDS: '',
      AI_INCLUDE_HEALTH_DATA: 'false',
      AI_INCLUDE_FINANCIAL_DATA: 'false',
      AI_MAX_CONTEXT_ROWS: '20',
      AI_MAX_CONTEXT_CHARS: '7000',
      AI_MAX_PROMPT_CHARS: '1200',
      AI_MAX_OUTPUT_TOKENS: '700',
      AI_REQUESTS_PER_HOUR: '20',
      AI_TEMPERATURE: '0.4',
      AI_RESPONSE_LANGUAGE: 'English',
      AI_TITLE: 'Growing Together Guide',
      AI_DESCRIPTION: 'A thoughtful companion for reflection, play and discovery',
      AI_QUICK_PROMPTS: 'REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.|REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.|REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.'
    }, parsed.settings);

    if (String(parsed.settings.APP_NAME || '').trim().toLowerCase() === 'her journey') {
      parsed.settings.APP_NAME = 'Growing Together';
    }

    if (parsed.screens.length === 0) {
      parsed.screens = buildFallbackScreens_();
    } else {
      parsed.screens.sort(function(a, b) { return a.displayOrder - b.displayOrder; });
    }

    if (parsed.sources.length === 0) {
      parsed.sources = discoverWorkbookSources_(ss);
    } else {
      parsed.sources.sort(function(a, b) { return (a.displayOrder || 99) - (b.displayOrder || 99); });
    }

    // Link form screenKey from its target sourceKey when not explicitly set on the form row
    var sourceScreenMap = {};
    parsed.sources.forEach(function(src) {
      sourceScreenMap[src.sourceKey] = src.screenKey;
    });
    parsed.forms.forEach(function(f) {
      if (!f.screenKey && f.sourceKey && sourceScreenMap[f.sourceKey]) {
        f.screenKey = sourceScreenMap[f.sourceKey];
      }
    });

    if (parsed.appreciationMessages.length === 0) {
      parsed.appreciationMessages = [
        'You made time for something meaningful.',
        'Another beautiful week of growing together.',
        'Small moments, lasting memories.',
        'You showed up again.',
        'Every little step counts.'
      ];
    }

    var ttl = Number(parsed.settings.CACHE_TTL_SECONDS) || 300;
    try {
      cache.put(CACHE_KEY, JSON.stringify(parsed), Math.min(ttl, 21600));
    } catch (e) {
      console.warn('Failed to cache APP CONFIG: ' + e.message);
    }

    return parsed;
  }

  function detectBlockName_(firstCell) {
    var upper = firstCell.toUpperCase();
    if (upper.indexOf('---') === 0 || upper.indexOf('BLOCK:') === 0) {
      return upper.replace(/---/g, '').replace('BLOCK:', '').trim();
    }
    if (/^[A-F]\.\s+/.test(upper)) {
      if (upper.indexOf('SETTING') !== -1) return 'SETTINGS';
      if (upper.indexOf('SCREEN') !== -1) return 'SCREENS';
      if (upper.indexOf('SOURCE') !== -1) return 'SOURCES';
      if (upper.indexOf('FIELD') !== -1) return 'FIELDS';
      if (upper.indexOf('QUICK ACTION') !== -1 || upper.indexOf('FORM') !== -1) return 'FORMS';
      if (upper.indexOf('STATUS') !== -1) return 'STATUS';
      if (upper.indexOf('CHART') !== -1) return 'CHARTS';
      if (upper.indexOf('APPRECIATION') !== -1) return 'APPRECIATION';
    }
    return null;
  }

  function parseConfigSheet_(sheet, out) {
    var data = sheet.getDataRange().getValues();
    var currentBlock = null;
    var headers = [];

    for (var r = 0; r < data.length; r++) {
      var row = data[r];
      var firstCell = String(row[0] || '').trim();

      var detectedBlock = detectBlockName_(firstCell);
      if (detectedBlock) {
        currentBlock = detectedBlock;
        headers = (data[r + 1] || []).map(function(h) { return String(h || '').trim(); });
        r++; // Skip header row
        continue;
      }

      if (!currentBlock || firstCell === '') continue;

      var rowObj = mapRowByHeaders_(headers, row);

      if (currentBlock.indexOf('SETTING') !== -1) {
        var sKey = String(rowObj['Setting Key'] || rowObj.Key || firstCell).trim();
        var sVal = rowObj.Value !== undefined ? rowObj.Value : row[1];
        if (sKey) {
          out.settings[sKey] = String(sVal !== undefined && sVal !== null ? sVal : '').trim();
        }
      } else if (currentBlock.indexOf('SCREEN') !== -1) {
        var scrEnabled = rowObj.Enabled !== undefined ? rowObj.Enabled : row[3];
        if (AppUtils.parseBoolean_(scrEnabled, true)) {
          var scrKey = String(rowObj['Screen Key'] || rowObj.ScreenKey || firstCell).trim();
          out.screens.push({
            key: scrKey,
            displayName: String(rowObj['Display Name'] || rowObj.DisplayName || row[1] || scrKey).trim(),
            iconKey: String(rowObj['Icon Key'] || rowObj.IconKey || row[2] || 'sparkles').trim(),
            enabled: true,
            displayOrder: Number(rowObj['Display Order'] || rowObj.DisplayOrder || row[4]) || 99,
            description: String(rowObj.Description || row[5] || '').trim(),
            layoutType: String(rowObj.LayoutType || (scrKey.toUpperCase() === 'HOME' ? 'DASHBOARD' : 'CARDS')).trim()
          });
        }
      } else if (currentBlock.indexOf('SOURCE') !== -1) {
        var srcEnabled = rowObj.Enabled !== undefined ? rowObj.Enabled : row[3];
        if (AppUtils.parseBoolean_(srcEnabled, true)) {
          out.sources.push({
            sourceKey: String(rowObj['Source Key'] || rowObj.SourceKey || firstCell).trim(),
            screenKey: String(rowObj['Screen Key'] || rowObj.ScreenKey || row[1] || '').trim(),
            sheetName: String(rowObj['Source Sheet Name'] || rowObj.SheetName || row[2] || '').trim(),
            enabled: true,
            headerRow: Number(rowObj['Header Row'] || rowObj.HeaderRow || row[4]) || 0,
            firstDataRow: Number(rowObj['First Data Row'] || rowObj.FirstDataRow || row[5]) || 0,
            primaryHeader: String(rowObj['Primary Field Header'] || rowObj.PrimaryHeader || row[6] || '').trim(),
            secondaryHeader: String(rowObj.SecondaryHeader || '').trim(),
            dateHeader: String(rowObj.DateHeader || '').trim(),
            categoryHeader: String(rowObj.CategoryHeader || '').trim(),
            statusHeader: String(rowObj.StatusHeader || '').trim(),
            writeMode: String(rowObj['Write Mode'] || rowObj.WriteMode || row[9] || 'READ_ONLY').trim().toUpperCase(),
            sensitive: AppUtils.parseBoolean_(rowObj.Sensitive, false),
            displayOrder: Number(rowObj['Display Order'] || rowObj.DisplayOrder || row[11]) || 99,
            groupByOptions: String(rowObj.GroupByOptions || '').split(',').map(function(s) { return s.trim(); }).filter(Boolean),
            sortBy: String(rowObj.SortBy || '').trim(),
            sortDir: String(rowObj.SortDir || 'DESC').trim().toUpperCase(),
            sourceType: String(rowObj['Record Type'] || rowObj.RecordType || row[7] || 'LIST').trim()
          });
        }
      } else if (currentBlock.indexOf('FIELD') !== -1) {
        var fSourceKey = String(rowObj['Source Key'] || rowObj.SourceKey || row[1] || firstCell).trim();
        var fHeader = String(rowObj['Source Header'] || rowObj.HeaderName || row[2] || '').trim();
        if (!fSourceKey || !fHeader) continue;
        if (!out.fieldsBySource[fSourceKey]) out.fieldsBySource[fSourceKey] = {};
        out.fieldsBySource[fSourceKey][fHeader] = {
          sourceKey: fSourceKey,
          screenKey: String(rowObj['Screen Key'] || rowObj.ScreenKey || '').trim(),
          headerName: fHeader,
          fieldKey: String(rowObj['Field Key'] || rowObj.FieldKey || fHeader).trim(),
          displayLabel: String(rowObj['Display Label'] || rowObj.DisplayLabel || fHeader).trim(),
          displayGroup: String(rowObj['Display Group'] || '').trim(),
          visible: AppUtils.parseBoolean_(rowObj.Visible, true),
          displayOrder: Number(rowObj['Display Order'] || rowObj.DisplayOrder) || 99,
          fieldType: String(rowObj['Display Type'] || rowObj.FieldType || 'TEXT').trim().toUpperCase(),
          editable: AppUtils.parseBoolean_(rowObj.Editable, false),
          required: AppUtils.parseBoolean_(rowObj.Required, false),
          options: String(rowObj.Options || '').split(',').map(function(o) { return o.trim(); }).filter(Boolean),
          sensitive: AppUtils.parseBoolean_(rowObj.Sensitive, false),
          format: String(rowObj.Format || '').trim()
        };
      } else if (currentBlock.indexOf('FORM') !== -1) {
        if (AppUtils.parseBoolean_(rowObj.Enabled, true)) {
          var confirmMsg = String(rowObj['Confirmation Text'] || rowObj.ConfirmMessage || '').trim();
          var reqKeysRaw = String(rowObj['Required Field Keys'] || '').trim();
          out.forms.push({
            formKey: String(rowObj['Action Key'] || rowObj.FormKey || firstCell).trim(),
            title: String(rowObj['Display Label'] || rowObj.Title || firstCell).trim(),
            sourceKey: String(rowObj['Target Source Key'] || rowObj.SourceKey || '').trim(),
            screenKey: String(rowObj['Screen Key'] || rowObj.ScreenKey || '').trim(),
            mode: String(rowObj['Action Type'] || rowObj.Mode || 'APPEND').trim().toUpperCase(),
            requiredFieldKeys: reqKeysRaw ? reqKeysRaw.split(',').map(function(k) { return k.trim(); }).filter(Boolean) : [],
            confirmBeforeSave: confirmMsg ? true : AppUtils.parseBoolean_(rowObj.ConfirmBeforeSave, false),
            confirmMessage: confirmMsg || 'Please confirm you want to save this entry to the spreadsheet.',
            description: String(rowObj.Notes || rowObj.Description || '').trim()
          });
        }
      } else if (currentBlock.indexOf('STATUS') !== -1) {
        var stSourceKey = String(rowObj['Source Key'] || firstCell).trim();
        var stVal = String(rowObj['Status Value'] || '').trim();
        if (stSourceKey && stVal) {
          if (!out.statusStylesBySource[stSourceKey]) out.statusStylesBySource[stSourceKey] = {};
          out.statusStylesBySource[stSourceKey][stVal] = {
            label: String(rowObj['Display Label'] || stVal).trim(),
            tone: String(rowObj['Display Tone'] || 'neutral').trim().toLowerCase(),
            isOverdue: AppUtils.parseBoolean_(rowObj['Is Overdue'], false),
            isOptional: AppUtils.parseBoolean_(rowObj['Is Optional'], false),
            sortOrder: Number(rowObj['Sort Order']) || 99
          };
        }
      } else if (currentBlock.indexOf('CHART') !== -1) {
        if (AppUtils.parseBoolean_(rowObj.Enabled, true)) {
          out.charts.push({
            chartKey: String(rowObj.ChartKey || firstCell).trim(),
            screenKey: String(rowObj.ScreenKey || '').trim(),
            title: String(rowObj.Title || firstCell).trim(),
            sourceKey: String(rowObj.SourceKey || '').trim(),
            chartType: String(rowObj.ChartType || 'BAR').trim().toUpperCase(),
            labelHeader: String(rowObj.LabelHeader || '').trim(),
            valueHeader: String(rowObj.ValueHeader || '').trim(),
            displayOrder: Number(rowObj.DisplayOrder) || 99
          });
        }
      } else if (currentBlock.indexOf('APPRECIATION') !== -1) {
        if (AppUtils.parseBoolean_(rowObj.Enabled, true)) {
          var msg = String(rowObj.Message || row[1] || firstCell).trim();
          if (msg) out.appreciationMessages.push(msg);
        }
      }
    }
  }

  function mapRowByHeaders_(headers, row) {
    var obj = {};
    for (var i = 0; i < headers.length; i++) {
      if (headers[i]) {
        obj[headers[i]] = row[i];
      }
    }
    return obj;
  }

  function buildFallbackScreens_() {
    return [
      { key: 'HOME', displayName: 'Home', iconKey: 'home', enabled: true, displayOrder: 1, description: 'Our Journey', layoutType: 'DASHBOARD' },
      { key: 'CARE', displayName: 'Care', iconKey: 'heart_pulse', enabled: true, displayOrder: 2, description: 'Care & Wellbeing', layoutType: 'CARDS' },
      { key: 'EXPLORE', displayName: 'Explore', iconKey: 'compass', enabled: true, displayOrder: 3, description: 'Explore & Discover', layoutType: 'CARDS' },
      { key: 'FUTURE', displayName: 'Future', iconKey: 'trending_up', enabled: true, displayOrder: 4, description: 'Future & Finances', layoutType: 'CARDS' },
      { key: 'JOURNAL', displayName: 'Journal', iconKey: 'book_open', enabled: true, displayOrder: 5, description: 'Memories & Reflection', layoutType: 'CARDS' }
    ];
  }

  function discoverWorkbookSources_(ss) {
    var sheets = ss.getSheets();
    var discovered = [];
    sheets.forEach(function(sheet) {
      var name = sheet.getName();
      if (name === 'APP CONFIG' || name === 'GEMINI GUIDE') return;
      var detected = SpreadsheetRepository.detectHeaderRow_(sheet, 20);
      discovered.push({
        sourceKey: name.toUpperCase().replace(/[^A-Z0-9]+/g, '_'),
        screenKey: 'HOME',
        sheetName: name,
        enabled: true,
        headerRow: detected.headerRow,
        firstDataRow: detected.firstDataRow,
        primaryHeader: '',
        secondaryHeader: '',
        dateHeader: '',
        categoryHeader: '',
        statusHeader: '',
        writeMode: 'READ_ONLY',
        groupByOptions: [],
        sortBy: '',
        sortDir: 'DESC',
        sourceType: 'LIST'
      });
    });
    return discovered;
  }

  function validateConfiguration_(config) {
    var issues = [];
    if (!config.hasConfigSheet) {
      issues.push('APP CONFIG sheet not found. Run setupAppConfig() in the editor to generate configurable tables.');
    }
    var dob = SpreadsheetRepository.getCentralDob_(config.settings);
    if (!dob) {
      issues.push('Central DOB not found at ' + config.settings.DOB_SHEET + '!' + config.settings.DOB_CELL + '.');
    }
    if (issues.length > 0) {
      console.warn('Configuration validation issues: ' + issues.join(' | '));
    }
    return {
      valid: issues.length === 0,
      issues: issues
    };
  }

  /**
   * Appends any missing A. APP SETTINGS keys to an existing APP CONFIG sheet
   * and updates legacy APP_NAME values ("Her Journey") to "Growing Together"
   * without overwriting other existing settings or shifting subsequent tables destructively.
   */
  function syncMissingAppSettings_() {
    var ss = SpreadsheetRepository.getSpreadsheet_();
    var sheet = ss.getSheetByName('APP CONFIG');
    if (!sheet || sheet.getLastRow() <= 5) {
      return initializeAppConfigSheet_();
    }

    var recommendedSettings = [
      ['APP_NAME', 'Growing Together', 'Application title', ''],
      ['APP_SUBTITLE', 'A Journey of Care, Discovery & Possibilities', 'App subtitle', ''],
      ['DOB_SHEET', 'SETUP & MASTER DATA', 'Sheet containing central Date of Birth', ''],
      ['DOB_CELL', 'B6', 'Cell address for central Date of Birth', ''],
      ['TIME_ZONE', 'Asia/Kolkata', 'Primary family timezone', ''],
      ['DATE_FORMAT', 'DD-MMM-YYYY', 'Standard display date format', ''],
      ['CURRENCY_SYMBOL', '₹', 'Currency symbol', ''],
      ['CACHE_TTL_SECONDS', '300', 'Cache duration in seconds', ''],
      ['DEFAULT_THEME', 'dark', 'Initial UI theme (dark or light)', ''],
      ['HIDE_PERSONAL_DATA', 'false', 'Mask DOB, names, and sensitive personal fields', ''],
      ['DAILY_QUOTE_ENDPOINT', 'slok', 'Daily quote path (slok for daily mindful rotation, or slok/ch/verse/)', ''],
      ['WELCOME_MESSAGES', "✨ ଆଜି ଆପଣଙ୍କ ମନରେ କ'ଣ ଅଛି?|🌿 ଟିକିଏ ଶାନ୍ତ ନିଶ୍ୱାସ ନିଅନ୍ତୁ — ପ୍ରତିଟି ଛୋଟ ମୁହୂର୍ତ୍ତ ମୂଲ୍ୟବାନ।|💛 ଆଜି ଆପଣ ଦୁହିଁଙ୍କୁ କେଉଁ କଥା ହସାଇଲା?|🕊️ ଆପଣଙ୍କ ଘର ଶାନ୍ତି ଏବଂ କୃତଜ୍ଞତାରେ ପୂର୍ଣ୍ଣ ହେଉ।|📸 ଦିନଟି ବିତିଯିବା ପୂର୍ବରୁ ଏକ ଛୋଟିଆ ସ୍ମୃତିକୁ ସାଇତି ରଖନ୍ତୁ।", 'Pipe-separated (|) rotating welcoming prompts on Home', ''],
      ['ALLOWED_USERS', '', 'Comma-separated authorized Google emails (blank = anyone with Sheet access)', ''],
      ['LITTLE_WINS_ENABLED', 'true', 'Enable Our Little Wins card', ''],
      ['LITTLE_WINS_TITLE', 'Our Little Wins', 'Heading for parent appreciation card', ''],
      ['AI_ENABLED', 'false', 'Enable the optional AI companion (off by default)', ''],
      ['AI_EXTERNAL_PROCESSING_CONSENT', 'false', 'Explicit approval to send allowlisted workbook context to an external AI provider', ''],
      ['AI_PROVIDER', 'GEMINI', 'AI provider: GEMINI, OPENAI, or ANTHROPIC', ''],
      ['AI_MODEL', 'gemini-2.5-flash', 'Provider model identifier', ''],
      ['AI_ALLOWED_SOURCE_KEYS', '', 'Comma-separated exact source keys eligible for AI context', ''],
      ['AI_CONTEXT_FIELDS', '', 'Exact fields by source: SOURCE_KEY:Field A,Field B;SOURCE_KEY2:Field C', ''],
      ['AI_INCLUDE_HEALTH_DATA', 'false', 'Allow health-related sources only after explicit review', ''],
      ['AI_INCLUDE_FINANCIAL_DATA', 'false', 'Allow financial sources only after explicit review', ''],
      ['AI_MAX_CONTEXT_ROWS', '20', 'Maximum records per allowed source (1-50)', ''],
      ['AI_MAX_CONTEXT_CHARS', '7000', 'Maximum serialized workbook context characters (1000-12000)', ''],
      ['AI_MAX_PROMPT_CHARS', '1200', 'Maximum parent prompt characters (100-2000)', ''],
      ['AI_MAX_OUTPUT_TOKENS', '700', 'Maximum provider response tokens (128-2048)', ''],
      ['AI_REQUESTS_PER_HOUR', '20', 'Maximum AI requests per user per hour (1-100)', ''],
      ['AI_TEMPERATURE', '0.4', 'AI response creativity (0-1)', ''],
      ['AI_RESPONSE_LANGUAGE', 'English', 'Language for AI responses', ''],
      ['AI_TITLE', 'Growing Together Guide', 'AI card title', ''],
      ['AI_DESCRIPTION', 'A thoughtful companion for reflection, play and discovery', 'AI card description', ''],
      ['AI_QUICK_PROMPTS', 'REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.|REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.|REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.', 'Pipe-separated quick prompts shown in the app', '']
    ];

    var data = sheet.getDataRange().getValues();
    var inSettings = false;
    var existingKeys = {};
    var lastSettingsRow1Based = 0;
    var updatedAppName = false;

    for (var r = 0; r < data.length; r++) {
      var firstCell = String(data[r][0] || '').trim();
      var block = detectBlockName_(firstCell);

      if (block === 'SETTINGS') {
        inSettings = true;
        lastSettingsRow1Based = r + 2; // Header row immediately follows block title
        r++; // Skip header row
        continue;
      }

      if (inSettings) {
        if (block || firstCell === '') {
          break;
        }
        existingKeys[firstCell] = true;
        if (firstCell === 'APP_NAME') {
          var currentAppName = String(data[r][1] || '').trim();
          if (!currentAppName || currentAppName.toLowerCase() === 'her journey') {
            sheet.getRange(r + 1, 2).setValue('Growing Together');
            updatedAppName = true;
          }
        }
        lastSettingsRow1Based = r + 1;
      }
    }

    if (!inSettings || lastSettingsRow1Based < 1) {
      console.warn('A. APP SETTINGS block not found in APP CONFIG.');
      return { updated: false, addedKeys: [], updatedKeys: [], message: 'A. APP SETTINGS block not found in APP CONFIG.' };
    }

    var missingRows = recommendedSettings.filter(function(item) {
      return !existingKeys[item[0]];
    });

    if (missingRows.length > 0) {
      sheet.insertRowsAfter(lastSettingsRow1Based, missingRows.length);
      sheet.getRange(lastSettingsRow1Based + 1, 1, missingRows.length, 4).setValues(missingRows);
    }

    var addedKeys = missingRows.map(function(row) { return row[0]; });
    var updatedKeys = updatedAppName ? ['APP_NAME'] : [];
    console.log('syncMissingAppSettings complete. Added: ' + addedKeys.join(', ') + '; Updated: ' + updatedKeys.join(', '));

    return {
      updated: addedKeys.length > 0 || updatedKeys.length > 0,
      addedKeys: addedKeys,
      updatedKeys: updatedKeys,
      message: 'Added ' + addedKeys.length + ' missing setting(s) and updated ' + updatedKeys.length + ' setting(s) in A. APP SETTINGS.'
    };
  }

  /**
   * Creates or initializes APP CONFIG with A..E registry tables (including Field & Quick Action registries)
   * if APP CONFIG is missing or nearly empty. Never alters existing data sheets.
   */
  function initializeAppConfigSheet_() {
    var ss = SpreadsheetRepository.getSpreadsheet_();
    var sheet = ss.getSheetByName('APP CONFIG');
    if (sheet && sheet.getLastRow() > 5) {
      return { created: false, message: 'APP CONFIG already exists with content. No changes made.' };
    }
    if (!sheet) {
      sheet = ss.insertSheet('APP CONFIG');
    }

    var rows = [
      ['APP CONFIG — MOBILE APP CONFIGURATION & REGISTRY'],
      ['Dynamic configuration source for Google Apps Script mobile application.'],
      [''],
      ['A. APP SETTINGS'],
      ['Setting Key', 'Value', 'Description', 'Last Updated'],
      ['APP_NAME', 'Growing Together', 'Application title', ''],
      ['APP_SUBTITLE', 'A Journey of Care, Discovery & Possibilities', 'App subtitle', ''],
      ['TIME_ZONE', 'Asia/Kolkata', 'Primary family timezone', ''],
      ['DATE_FORMAT', 'DD-MMM-YYYY', 'Standard display date format', ''],
      ['CURRENCY_SYMBOL', '₹', 'Currency symbol', ''],
      ['CACHE_TTL_SECONDS', '300', 'Cache duration in seconds', ''],
      ['DEFAULT_THEME', 'dark', 'Initial UI theme (dark or light)', ''],
      ['HIDE_PERSONAL_DATA', 'false', 'Mask DOB, names, and sensitive personal fields', ''],
      ['DAILY_QUOTE_ENDPOINT', 'slok', 'Daily quote path (slok for daily mindful rotation, or slok/ch/verse/)', ''],
      ['WELCOME_MESSAGES', "✨ ଆଜି ଆପଣଙ୍କ ମନରେ କ'ଣ ଅଛି?|🌿 ଟିକିଏ ଶାନ୍ତ ନିଶ୍ୱାସ ନିଅନ୍ତୁ — ପ୍ରତିଟି ଛୋଟ ମୁହୂର୍ତ୍ତ ମୂଲ୍ୟବାନ।|💛 ଆଜି ଆପଣ ଦୁହିଁଙ୍କୁ କେଉଁ କଥା ହସାଇଲା?|🕊️ ଆପଣଙ୍କ ଘର ଶାନ୍ତି ଏବଂ କୃତଜ୍ଞତାରେ ପୂର୍ଣ୍ଣ ହେଉ।|📸 ଦିନଟି ବିତିଯିବା ପୂର୍ବରୁ ଏକ ଛୋଟିଆ ସ୍ମୃତିକୁ ସାଇତି ରଖନ୍ତୁ।", 'Pipe-separated (|) rotating welcoming prompts on Home', ''],
      ['LITTLE_WINS_ENABLED', 'true', 'Enable Our Little Wins card', ''],
      ['AI_ENABLED', 'false', 'Enable optional AI companion (off by default)', ''],
      ['AI_EXTERNAL_PROCESSING_CONSENT', 'false', 'Explicit approval for external AI processing', ''],
      ['AI_PROVIDER', 'GEMINI', 'AI provider: GEMINI, OPENAI, or ANTHROPIC', ''],
      ['AI_MODEL', 'gemini-2.5-flash', 'Provider model identifier', ''],
      ['AI_ALLOWED_SOURCE_KEYS', '', 'Comma-separated exact source keys allowed for AI context', ''],
      ['AI_CONTEXT_FIELDS', '', 'Exact fields by source: SOURCE_KEY:Field A,Field B;SOURCE_KEY2:Field C', ''],
      ['AI_INCLUDE_HEALTH_DATA', 'false', 'Allow health-related sources only after explicit review', ''],
      ['AI_INCLUDE_FINANCIAL_DATA', 'false', 'Allow financial sources only after explicit review', ''],
      ['AI_MAX_CONTEXT_ROWS', '20', 'Maximum records per allowed source', ''],
      ['AI_MAX_CONTEXT_CHARS', '7000', 'Maximum serialized workbook context characters', ''],
      ['AI_MAX_PROMPT_CHARS', '1200', 'Maximum parent prompt characters', ''],
      ['AI_MAX_OUTPUT_TOKENS', '700', 'Maximum provider response tokens', ''],
      ['AI_TEMPERATURE', '0.4', 'AI response creativity from 0 to 1', ''],
      ['AI_RESPONSE_LANGUAGE', 'English', 'Language for AI responses', ''],
      ['AI_TITLE', 'Growing Together Guide', 'AI card title', ''],
      ['AI_DESCRIPTION', 'A thoughtful companion for reflection, play and discovery', 'AI card description', ''],
      ['AI_QUICK_PROMPTS', 'REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.|REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.|REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.', 'Pipe-separated quick prompts shown in the app', ''],
      [''],
      ['B. SCREEN REGISTRY'],
      ['Screen Key', 'Display Name', 'Icon Key', 'Enabled', 'Display Order', 'Description'],
      ['HOME', 'Home', 'home', true, 1, 'Child pulse, alerts, snapshots & upcoming milestones'],
      ['CARE', 'Care', 'heart_pulse', true, 2, 'Vaccines, growth checkups, health history & clinical reference'],
      ['EXPLORE', 'Explore', 'compass', true, 3, 'Education, skills, world/culture, life skills, digital/AI & mindful living'],
      ['FUTURE', 'Future', 'trending_up', true, 4, 'Financial planning, investment ledger, timeline & documents'],
      ['JOURNAL', 'Journal', 'book_open', true, 5, 'Memories, milestones, capabilities, challenges & small wins'],
      [''],
      ['C. SOURCE REGISTRY'],
      ['Source Key', 'Screen Key', 'Source Sheet Name', 'Enabled', 'Header Row', 'First Data Row', 'Primary Field Header', 'Record Type', 'Read Enabled', 'Write Mode', 'Sensitive', 'Display Order', 'Notes']
    ];

    var fieldRows = [
      [''],
      ['D. FIELD REGISTRY'],
      ['Screen Key', 'Source Key', 'Source Header', 'Field Key', 'Display Label', 'Display Group', 'Display Type', 'Visible', 'Editable', 'Sensitive', 'Required', 'Display Order', 'Format']
    ];

    var formRows = [
      [''],
      ['E. QUICK ACTION REGISTRY'],
      ['Action Key', 'Display Label', 'Target Source Key', 'Action Type', 'Enabled', 'Required Field Keys', 'Confirmation Text', 'Notes']
    ];

    var allSheets = ss.getSheets();
    var orderIdx = 1;
    allSheets.forEach(function(s) {
      var sName = s.getName();
      if (sName === 'APP CONFIG' || sName === 'GEMINI GUIDE' || sName === 'LIFE DASHBOARD') return;
      var det = SpreadsheetRepository.detectHeaderRow_(s, 20);
      var sKey = sName.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
      var screenGuess = guessScreenForSheet_(sName);
      var isAppend = (sName.indexOf('MEMORIES') !== -1 || sName.indexOf('LEDGER') !== -1 || sName.indexOf('HEALTH') !== -1 || sName.indexOf('CAPABILITY') !== -1);
      var writeGuess = isAppend ? 'APPEND_ONLY' : 'READ_ONLY';

      var lastCol = s.getLastColumn();
      var headers = lastCol > 0
        ? s.getRange(det.headerRow, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h || '').trim(); }).filter(Boolean)
        : [];
      var primaryGuess = headers[0] || '';

      rows.push([
        sKey, screenGuess, sName, true, det.headerRow, det.firstDataRow,
        primaryGuess, 'List', true, writeGuess, false, orderIdx++, 'Auto-discovered'
      ]);

      var reqKeys = [];
      headers.slice(0, 4).forEach(function(h, idx) {
        var isLocked = h.indexOf('🔒') !== -1;
        var cleanHeader = h;
        var fKey = sKey.toLowerCase() + '_' + h.toLowerCase().replace(/[^a-z0-9]+/g, '_');
        var fType = h.toLowerCase().indexOf('date') !== -1 ? 'date' : (h.toLowerCase().indexOf('amount') !== -1 ? 'currency' : 'text');
        var canEdit = isAppend && !isLocked;
        if (canEdit && idx < 3) reqKeys.push(fKey);

        fieldRows.push([
          screenGuess, sKey, cleanHeader, fKey, cleanHeader.replace('🔒 ', ''),
          'Core', fType, true, canEdit, false, canEdit && idx < 3, idx + 1, ''
        ]);
      });

      if (isAppend && reqKeys.length > 0) {
        formRows.push([
          'ADD_' + sKey, 'Add ' + sName, sKey, 'APPEND', true, reqKeys.join(','), 'Save entry to ' + sName + '?', 'Auto-generated quick action'
        ]);
      }
    });

    var combined = rows.concat(fieldRows).concat(formRows);
    sheet.getRange(1, 1, combined.length, 13).setValues(combined.map(function(r) {
      while (r.length < 13) r.push('');
      return r.slice(0, 13);
    }));

    return { created: true, message: 'APP CONFIG initialized with discovered sources, fields, and quick actions.' };
  }

  function guessScreenForSheet_(name) {
    var u = name.toUpperCase();
    if (u.indexOf('IMMUN') !== -1 || u.indexOf('GROWTH') !== -1 || u.indexOf('HEALTH') !== -1 || u.indexOf('RABIES') !== -1) return 'CARE';
    if (u.indexOf('SKILLS') !== -1 || u.indexOf('EDUCATION') !== -1 || u.indexOf('LIFE SKILLS') !== -1 || u.indexOf('DIGITAL') !== -1 || u.indexOf('MINDFUL') !== -1) return 'EXPLORE';
    if (u.indexOf('FINANC') !== -1 || u.indexOf('LEDGER') !== -1 || u.indexOf('TIMELINE') !== -1 || u.indexOf('DOCUMENT') !== -1) return 'FUTURE';
    if (u.indexOf('MEMOR') !== -1 || u.indexOf('CAPABIL') !== -1) return 'JOURNAL';
    return 'HOME';
  }

  return {
    loadConfiguration_: loadConfiguration_,
    validateConfiguration_: validateConfiguration_,
    syncMissingAppSettings_: syncMissingAppSettings_,
    initializeAppConfigSheet_: initializeAppConfigSheet_
  };

})();
