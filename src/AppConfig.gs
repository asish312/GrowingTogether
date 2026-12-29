/**
 * Growing Together — Dynamic Configuration Registry
 * Loads all app settings, screens, sources, field schemas, quick-entry forms, charts,
 * status styles, and appreciation messages from the APP CONFIG worksheet.
 */

var AppConfig = (function() {

  var CACHE_KEY = 'app_config_v6';

  var DEFAULT_WELCOME_MESSAGES = familyPrinciples_().map(function(p) { return p.action; }).join('|');

  function containsLegacyOdia_(text) {
    return /[\u0B00-\u0B7F]/.test(String(text || ''));
  }

  function loadConfiguration_() {
    var cache = typeof CacheService !== 'undefined' ? CacheService.getScriptCache() : null;
    var cached = cache ? cache.get(CACHE_KEY) : null;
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
      appreciationMessages: [],
      domainInsights: []
    };

    if (configSheet && configSheet.getLastRow() > 0) {
      parseConfigSheet_(configSheet, parsed);
    } else {
      console.warn('APP CONFIG sheet not found or empty; using discovered sources and default settings.');
    }

    var scriptHidePersonal = null;
    if (typeof PropertiesService !== 'undefined') {
      scriptHidePersonal = PropertiesService.getScriptProperties().getProperty('HIDE_PERSONAL_DATA');
    }
    if ((parsed.settings.HIDE_PERSONAL_DATA === undefined || parsed.settings.HIDE_PERSONAL_DATA === '') && scriptHidePersonal !== null && scriptHidePersonal !== '') {
      parsed.settings.HIDE_PERSONAL_DATA = String(scriptHidePersonal).trim();
    }

    parsed.settings = Object.assign({
      APP_NAME: 'Growing Together',
      APP_SUBTITLE: 'Growing together through every stage of life.',
      DOB_SHEET: 'SETUP & MASTER DATA',
      DOB_CELL: 'B6',
      TIME_ZONE: 'Asia/Kolkata',
      DATE_FORMAT: 'DD-MMM-YYYY',
      CURRENCY_SYMBOL: '₹',
      CACHE_TTL_SECONDS: '300',
      DEFAULT_THEME: 'dark',
      HIDE_PERSONAL_DATA: 'false',
      DAILY_QUOTE_ENDPOINT: 'slok',
      WELCOME_MESSAGES: DEFAULT_WELCOME_MESSAGES,
      LITTLE_WINS_ENABLED: 'true',
      LITTLE_WINS_TITLE: 'Thumbs-Up Jar · Our Little Wins',
      COMPANION_ENABLED: 'true',
      AI_ENABLED: 'false',
      AI_EXTERNAL_PROCESSING_CONSENT: 'false',
      AI_INCLUDE_WORKBOOK_CONTEXT: 'false',
      AI_PROVIDER: 'GEMINI',
      AI_MODEL: 'gemini-3.6-flash',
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
      AI_QUICK_PROMPTS: 'REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.',
      AMBIENT_SKY_ENABLED: 'true'
    }, parsed.settings);

    if (String(parsed.settings.APP_NAME || '').trim().toLowerCase() === 'her journey') {
      parsed.settings.APP_NAME = 'Growing Together';
    }

    // Upgrade legacy non-English welcome prompts cleanly to English-only philosophical prompts
    if (!parsed.settings.WELCOME_MESSAGES || containsLegacyOdia_(parsed.settings.WELCOME_MESSAGES)) {
      parsed.settings.WELCOME_MESSAGES = DEFAULT_WELCOME_MESSAGES;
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

    parsed.sources = parsed.sources.filter(function(src){return !isJournalSheet_(src.sheetName);});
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
        'You put a small win into the jar today.',
        'Consistency over perfection — another steady week together.',
        'A small recovery is always better than prolonged guilt.',
        'Small moments, lasting memories.',
        'You showed up again for what matters most.'
      ];
    }

    if (parsed.domainInsights.length === 0) {
      parsed.domainInsights = buildDefaultDomainInsights_();
    }

    var ttl = Number(parsed.settings.CACHE_TTL_SECONDS) || 300;
    if (cache) {
      try {
        cache.put(CACHE_KEY, JSON.stringify(parsed), Math.min(ttl, 21600));
      } catch (e) {
        console.warn('Failed to cache APP CONFIG: ' + e.message);
      }
    }

    return parsed;
  }

  function detectBlockName_(firstCell) {
    var upper = String(firstCell || '').toUpperCase();
    if (upper.indexOf('---') === 0 || upper.indexOf('BLOCK:') === 0) {
      return upper.replace(/---/g, '').replace('BLOCK:', '').trim();
    }
    if (/^[A-H]\.\s+/.test(upper)) {
      if (upper.indexOf('SETTING') !== -1) return 'SETTINGS';
      if (upper.indexOf('SCREEN') !== -1) return 'SCREENS';
      if (upper.indexOf('SOURCE') !== -1) return 'SOURCES';
      if (upper.indexOf('FIELD') !== -1) return 'FIELDS';
      if (upper.indexOf('QUICK ACTION') !== -1 || upper.indexOf('FORM') !== -1) return 'FORMS';
      if (upper.indexOf('STATUS') !== -1) return 'STATUS';
      if (upper.indexOf('CHART') !== -1) return 'CHARTS';
      if (upper.indexOf('APPRECIATION') !== -1) return 'APPRECIATION';
      if (upper.indexOf('DOMAIN') !== -1) return 'DOMAIN_INSIGHTS';
    }
    return null;
  }

  function parseConfigSheet_(sheet, out) {
    var data = sheet.getDataRange().getValues();
    parseConfigGrid_(data, out);
  }

  function parseConfigGrid_(data, out) {
    var currentBlock = null;
    var headers = [];

    for (var r = 0; r < data.length; r++) {
      var row = data[r];
      var firstCell = String(row[0] || '').trim();

      var detectedBlock = detectBlockName_(firstCell);
      if (detectedBlock) {
        currentBlock = detectedBlock;
        headers = (data[r + 1] || []).map(function(h) { return String(h || '').trim(); });
        r++;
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
          options: String(rowObj.Options !== undefined ? rowObj.Options : (row[13] || '')).split(',').map(function(o) { return o.trim(); }).filter(Boolean),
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
      } else if (currentBlock.indexOf('DOMAIN') !== -1) {
        if (AppUtils.parseBoolean_(rowObj.Enabled, true)) {
          var dKey = String(rowObj['Domain Key'] || rowObj.DomainKey || firstCell).trim();
          if (dKey) {
            out.domainInsights.push({
              domainKey: dKey,
              label: String(rowObj.Label || dKey).trim(),
              screenKey: String(rowObj['Screen Key'] || rowObj.ScreenKey || 'HOME').trim().toUpperCase(),
              sourceKeys: String(rowObj['Source Keys'] || rowObj.SourceKeys || '').split(',').map(function(s) { return s.trim(); }).filter(Boolean),
              parentPriority: String(rowObj['Parent Priority'] || rowObj.ParentPriority || '').trim(),
              dynamicPrompt: String(rowObj['Dynamic Prompt'] || rowObj.DynamicPrompt || '').trim(),
              offlineRule: String(rowObj['Offline Rule'] || rowObj.OfflineRule || '').trim(),
              enabled: true
            });
          }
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

  function buildDefaultDomainInsights_() {
    return [
      { domainKey: 'HEALTH', label: 'Health & Growth', screenKey: 'CARE', sourceKeys: ['IMMUNISATION_SCHEDULE', 'GROWTH_CHECKUPS', 'HEALTH_HISTORY'], parentPriority: 'Timely vaccines and calm WHO percentile growth tracking', dynamicPrompt: 'Inspect completed vs upcoming vaccines, next 30-day checkup, and growth trend. Give 1 calm fact and 1 practical preparation tip.', offlineRule: 'Steady care beats perfection; celebrate every checkup milestone.', enabled: true },
      { domainKey: 'IDENTITY_LEGAL', label: 'Identity & Legal', screenKey: 'FUTURE', sourceKeys: ['MASTER_TIMELINE', 'DOCUMENTS_IDENTITY'], parentPriority: 'Complete mandatory legal/ID records on time without backlog', dynamicPrompt: 'Check open Identity/Legal timeline tasks and pending documents. Suggest 1 small task to finish next for clean closure.', offlineRule: 'Finish what you start — close one document or milestone cleanly.', enabled: true },
      { domainKey: 'FINANCIAL', label: "Child's Future & Cash Flow", screenKey: 'FUTURE', sourceKeys: ['FINANCIAL_GOALS', 'FINANCIAL_ACCOUNTS', 'FINANCIAL_PROJECTIONS', 'INVESTMENT_LEDGER'], parentPriority: "Balance today's household reality with inflation-adjusted Age 18 & 21 needs", dynamicPrompt: 'Compare Tentative vs Actual Start Date, Planned vs Actual monthly contributions, Comfortable Push, and Step-Up %. Suggest a realistic next step.', offlineRule: 'Consistent small step-ups beat stressful unattainable targets.', enabled: true },
      { domainKey: 'EDUCATION', label: 'Education & Languages', screenKey: 'EXPLORE', sourceKeys: ['EDUCATION_LEARNING'], parentPriority: 'Nurture curiosity and optional home languages naturally', dynamicPrompt: 'Look at current age stage and learning areas. Suggest 1 playful, zero-pressure everyday activity suited to this age.', offlineRule: 'Prioritise joyful bonding and curiosity over rote academics.', enabled: true },
      { domainKey: 'SKILLS_ACTIVITIES', label: 'Skills & Activities', screenKey: 'EXPLORE', sourceKeys: ['SKILLS_ACTIVITIES'], parentPriority: 'Let the child explore physical and creative interests at their pace', dynamicPrompt: 'Review active explorations and suggest 1 gentle sensory or movement invitation suited to the current age.', offlineRule: 'Never turn optional opportunities into compulsory targets.', enabled: true },
      { domainKey: 'LIFE_SKILLS', label: 'Life Skills & Safety', screenKey: 'EXPLORE', sourceKeys: ['LIFE_SKILLS'], parentPriority: 'Build age-appropriate autonomy, safety, and kindness step by step', dynamicPrompt: 'Check life skills suited to the current age stage and suggest 1 simple daily habit parents can model naturally.', offlineRule: 'Model calm boundaries and practical autonomy gently.', enabled: true },
      { domainKey: 'DIGITAL_AI', label: 'Digital & AI Readiness', screenKey: 'EXPLORE', sourceKeys: ['DIGITAL_AI'], parentPriority: 'Build human curiosity, storytelling, and critical thinking before screens', dynamicPrompt: 'Based on age and readiness items, suggest 1 screen-free habit that builds pattern recognition or curiosity.', offlineRule: 'Build human curiosity and creation before passive consumption.', enabled: true },
      { domainKey: 'MINDFUL_LIVING', label: 'Mindful Living', screenKey: 'EXPLORE', sourceKeys: ['MINDFUL_LIVING', 'COMPANION_LOG'], parentPriority: 'Keep home peaceful, grateful, and focused on 2-3 daily priorities', dynamicPrompt: 'Look at mindful practices and shared Companion wins. Offer 1 brief encouragement on consistency, Small Wins, or relationship care.', offlineRule: 'Progress over perfection; put care into the Empty Box daily.', enabled: true }
    ];
  }

  function buildFallbackScreens_() {
    return [
      { key: 'HOME', displayName: 'Home', iconKey: 'home', enabled: true, displayOrder: 1, description: 'Our Journey', layoutType: 'DASHBOARD' },
      { key: 'CARE', displayName: 'Care', iconKey: 'heart_pulse', enabled: true, displayOrder: 2, description: 'Care & Wellbeing', layoutType: 'CARDS' },
      { key: 'EXPLORE', displayName: 'Explore', iconKey: 'compass', enabled: true, displayOrder: 3, description: 'Explore & Discover', layoutType: 'CARDS' },
      { key: 'FUTURE', displayName: 'Future', iconKey: 'trending_up', enabled: true, displayOrder: 4, description: 'Future & Possibilities', layoutType: 'CARDS' },
      { key: 'JOURNAL', displayName: 'Journal', iconKey: 'book_open', enabled: true, displayOrder: 5, description: 'Memories & Reflection', layoutType: 'CARDS' }
    ];
  }

  function discoverWorkbookSources_(ss) {
    var sheets = ss.getSheets();
    var discovered = [];
    sheets.forEach(function(sheet) {
      var name = sheet.getName();
      if (isJournalSheet_(name) || name === 'APP CONFIG' || name === 'GEMINI GUIDE') return;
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
      issues.push('APP CONFIG sheet not found. Run setupAppConfig_() in the editor to generate configurable tables.');
    }
    var policy = Security.getAuthorizationPolicy_(config.settings);
    if (!policy.valid) issues.push(policy.issue);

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

  function syncMissingAppSettings_() {
    var ss = SpreadsheetRepository.getSpreadsheet_();
    var sheet = ss.getSheetByName('APP CONFIG');
    if (!sheet || sheet.getLastRow() <= 5) {
      return initializeAppConfigSheet_();
    }

    var recommendedSettings = [
      ['APP_NAME', 'Growing Together', 'Application title', ''],
      ['APP_SUBTITLE', 'Growing together through every stage of life.', 'App subtitle', ''],
      ['APP_VERSION', '2.0.0', 'Configuration schema version', ''],
      ['DOB_SHEET', 'SETUP & MASTER DATA', 'Sheet containing central Date of Birth', ''],
      ['DOB_CELL', 'B6', 'Cell address for central Date of Birth', ''],
      ['TIME_ZONE', 'Asia/Kolkata', 'Primary family timezone', ''],
      ['DATE_FORMAT', 'DD-MMM-YYYY', 'Standard display date format', ''],
      ['CURRENCY_SYMBOL', '₹', 'Currency symbol', ''],
      ['CACHE_TTL_SECONDS', '300', 'Cache duration in seconds', ''],
      ['DEFAULT_THEME', 'dark', 'Initial UI theme (dark = Black Starlight; light = Frosted Daylight)', ''],
      ['HIDE_PERSONAL_DATA', 'false', 'Mask DOB, names, and sensitive personal fields', ''],
      ['DAILY_QUOTE_ENDPOINT', 'slok', 'Daily quote path (slok for daily mindful rotation, or slok/ch/verse/)', ''],
      ['WELCOME_MESSAGES', DEFAULT_WELCOME_MESSAGES, 'Pipe-separated (|) rotating English welcome prompts on Home', ''],
      ['LITTLE_WINS_ENABLED', 'true', 'Enable Thumbs-Up Jar / Our Little Wins card', ''],
      ['LITTLE_WINS_TITLE', 'Thumbs-Up Jar · Our Little Wins', 'Heading for parent appreciation card', ''],
      ['COMPANION_ENABLED', 'true', 'Enable Stage 1 Living Companion', ''],
      ['AI_ENABLED', 'false', 'Enable the optional AI companion (off by default)', ''],
      ['AI_EXTERNAL_PROCESSING_CONSENT', 'false', 'Explicit consent for generic Gemini guidance and submitted questions', ''],
      ['AI_PROVIDER', 'GEMINI', 'AI provider: GEMINI, OPENAI, or ANTHROPIC', ''],
      ['AI_MODEL', 'gemini-3.6-flash', 'Provider model identifier', ''],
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
      ['AI_QUICK_PROMPTS', 'REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.', 'Pipe-separated quick prompts shown in the app', ''],
      ['AMBIENT_SKY_ENABLED', 'true', 'Enable the adaptive Living Universe canvas', '']
    ];

    var data = sheet.getDataRange().getValues();
    var inSettings = false;
    var existingKeys = {};
    var lastSettingsRow1Based = 0;
    var updatedKeys = [];

    for (var r = 0; r < data.length; r++) {
      var firstCell = String(data[r][0] || '').trim();
      var block = detectBlockName_(firstCell);

      if (block === 'SETTINGS') {
        inSettings = true;
        lastSettingsRow1Based = r + 2;
        r++;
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
            updatedKeys.push('APP_NAME');
          }
        } else if (firstCell === 'WELCOME_MESSAGES') {
          var currentWelcome = String(data[r][1] || '').trim();
          if (!currentWelcome || containsLegacyOdia_(currentWelcome)) {
            sheet.getRange(r + 1, 2).setValue(DEFAULT_WELCOME_MESSAGES);
            updatedKeys.push('WELCOME_MESSAGES');
          }
        }
        lastSettingsRow1Based = r + 1;
      }
    }

    if (!inSettings || lastSettingsRow1Based < 1) {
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
    return {
      updated: addedKeys.length > 0 || updatedKeys.length > 0,
      addedKeys: addedKeys,
      updatedKeys: updatedKeys,
      message: 'Added ' + addedKeys.length + ' missing setting(s) and updated ' + updatedKeys.length + ' setting(s) in A. APP SETTINGS.'
    };
  }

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
      ['APP CONFIG — MOBILE & DESKTOP APP CONFIGURATION & REGISTRY'],
      ['Dynamic configuration source for Google Apps Script Growing Together application.'],
      [''],
      ['A. APP SETTINGS'],
      ['Setting Key', 'Value', 'Description', 'Last Updated'],
      ['APP_NAME', 'Growing Together', 'Application title', ''],
      ['APP_SUBTITLE', 'Growing together through every stage of life.', 'App subtitle', ''],
      ['APP_VERSION', '2.0.0', 'Configuration schema version', ''],
      ['TIME_ZONE', 'Asia/Kolkata', 'Primary family timezone', ''],
      ['DATE_FORMAT', 'DD-MMM-YYYY', 'Standard display date format', ''],
      ['CURRENCY_SYMBOL', '₹', 'Currency symbol', ''],
      ['CACHE_TTL_SECONDS', '300', 'Cache duration in seconds', ''],
      ['DEFAULT_THEME', 'dark', 'Initial UI theme (dark = Black Starlight; light = Frosted Daylight)', ''],
      ['HIDE_PERSONAL_DATA', 'false', 'Mask DOB, names, and sensitive personal fields', ''],
      ['DAILY_QUOTE_ENDPOINT', 'slok', 'Daily quote path (slok for daily mindful rotation, or slok/ch/verse/)', ''],
      ['WELCOME_MESSAGES', DEFAULT_WELCOME_MESSAGES, 'Pipe-separated (|) rotating English welcome prompts on Home', ''],
      ['LITTLE_WINS_ENABLED', 'true', 'Enable Thumbs-Up Jar / Our Little Wins card', ''],
      ['COMPANION_ENABLED', 'true', 'Enable Stage 1 Living Companion', ''],
      ['AI_ENABLED', 'false', 'Enable optional AI companion (off by default)', ''],
      ['AI_EXTERNAL_PROCESSING_CONSENT', 'false', 'Explicit approval for external AI processing', ''],
      ['AI_PROVIDER', 'GEMINI', 'AI provider: GEMINI, OPENAI, or ANTHROPIC', ''],
      ['AI_MODEL', 'gemini-3.6-flash', 'Provider model identifier', ''],
      ['AI_ALLOWED_SOURCE_KEYS', '', 'Comma-separated exact source keys allowed for AI context', ''],
      ['AI_CONTEXT_FIELDS', '', 'Exact fields by source: SOURCE_KEY:Field A,Field B;SOURCE_KEY2:Field C', ''],
      ['AI_INCLUDE_HEALTH_DATA', 'false', 'Allow health-related sources only after explicit review', ''],
      ['AI_INCLUDE_FINANCIAL_DATA', 'false', 'Allow financial sources only after explicit review', ''],
      ['AI_MAX_CONTEXT_ROWS', '20', 'Maximum records per allowed source', ''],
      ['AI_MAX_CONTEXT_CHARS', '7000', 'Maximum serialized workbook context characters', ''],
      ['AI_MAX_PROMPT_CHARS', '1200', 'Maximum parent prompt characters', ''],
      ['AI_MAX_OUTPUT_TOKENS', '700', 'Maximum provider response tokens', ''],
      ['AI_REQUESTS_PER_HOUR', '20', 'Maximum AI requests per user per hour (1-100)', ''],
      ['AI_TEMPERATURE', '0.4', 'AI response creativity from 0 to 1', ''],
      ['AI_RESPONSE_LANGUAGE', 'English', 'Language for AI responses', ''],
      ['AI_TITLE', 'Growing Together Guide', 'AI card title', ''],
      ['AI_DESCRIPTION', 'A thoughtful companion for reflection, play and discovery', 'AI card description', ''],
      ['AI_QUICK_PROMPTS', 'REFLECTION:Reflect on the meaningful moments in our recent entries.|PLAY_IDEAS:Suggest a few playful, low-cost ways to explore something new.|WEEKLY_SUMMARY:Help me notice themes in the records without turning them into targets.', 'Pipe-separated quick prompts shown in the app', ''],
      ['AMBIENT_SKY_ENABLED', 'true', 'Enable the adaptive Living Universe canvas', ''],
      [''],
      ['B. SCREEN REGISTRY'],
      ['Screen Key', 'Display Name', 'Icon Key', 'Enabled', 'Display Order', 'Description'],
      ['HOME', 'Home', 'home', true, 1, 'Child pulse, journey constellation, milestones & daily reflection'],
      ['CARE', 'Care', 'heart_pulse', true, 2, 'Vaccines, growth checkups, health history & clinical reference'],
      ['EXPLORE', 'Explore', 'compass', true, 3, 'Education, skills, life skills, digital/AI & mindful living'],
      ['FUTURE', 'Future', 'trending_up', true, 4, 'Financial planning, investment ledger, timeline & documents'],
      ['JOURNAL', 'Journal', 'book_open', true, 5, 'Memories, milestones, capabilities, challenges & thumbs-up jar'],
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
      if (isJournalSheet_(sName) || sName === 'APP CONFIG' || sName === 'GEMINI GUIDE' || sName === 'LIFE DASHBOARD') return;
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
    DEFAULT_WELCOME_MESSAGES: DEFAULT_WELCOME_MESSAGES,
    loadConfiguration_: loadConfiguration_,
    parseConfigGrid_: parseConfigGrid_,
    validateConfiguration_: validateConfiguration_,
    syncMissingAppSettings_: syncMissingAppSettings_,
    initializeAppConfigSheet_: initializeAppConfigSheet_
  };

})();

// Trusted guidance is shared by Home, the journal and the advisor.
// Workbook entries may select a key. They never supply system instructions.
function familyPrinciples_() {
  return [
    ['choice', 'I chose', 'Offer two safe choices. Give your child time to choose, then follow their lead.'],
    ['play', 'I played', 'Make time for free play outside. Stay close, check for hazards and let your child set the pace.'],
    ['learn', 'I learned', 'Ask what was interesting before asking about marks. Invite your child to teach you one thing.'],
    ['try', 'I tried', 'Notice a specific attempt. Say “I believe in you. Would you like a hand or time to try again?”'],
    ['worry', 'Something felt hard', 'Listen first. Ask “What feels hard? Would you like company, a smaller step or a break?” Respect the answer.'],
    ['repair', 'We made up', 'Show how to repair a mistake. Name what you did, apologise and ask what would help.'],
    ['rest', 'I rested', 'Leave a little time unplanned. Offer quiet company without asking for a result.'],
    ['help', 'I helped', 'Invite a small part in a real household task. Leave room for a different way of doing it.'],
    ['connect', 'Time together', 'Put the phone away for a few minutes. Follow a gesture, a sound or a story.'],
    ['remember', 'A memory', 'Tell your child one ordinary detail you loved today. Ask if they want to keep it together.']
  ].map(function(p) { return {key:p[0], label:p[1], action:p[2]}; });
}

function isJournalSheet_(name) {
  return /^(Child_Guide|Shared_Moments|FAMILY_MEMBERS|Life_Chapters|GT_ACCESS_LOG)$/i.test(name);
}
