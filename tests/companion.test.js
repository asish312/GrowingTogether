/**
 * Growing Together — Automated Verification Suite
 * Validates Apps Script .gs/.html syntax & scriptlets, Security, AppConfig,
 * DataService (Journey Constellation & Stage 1 Living Companion), AIAdvisor
 * Stage 1 fallback, and responsive Midnight Blue Living Sky UI contracts.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function read(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function extractInlineScript(html) {
  const matches = [...html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)];
  let best = '';
  for (const m of matches) {
    const body = m[1] || '';
    if (body.length > best.length) best = body;
  }
  return best;
}

function testSyntaxAndScriptlets() {
  const gsFiles = [
    'src/Utilities.gs',
    'src/Security.gs',
    'src/SpreadsheetRepository.gs',
    'src/AppConfig.gs',
    'src/DataService.gs',
    'src/AIAdvisor.gs',
    'src/Code.gs',
    'src/Tests.gs'
  ];
  for (const f of gsFiles) {
    new vm.Script(read(f), { filename: f });
  }

  const indexHtml = read('src/Index.html');
  const scriptletRe = /<\?(!?=)?([\s\S]*?)\?>/g;
  const matchedTags = [...indexHtml.matchAll(scriptletRe)];
  assert.strictEqual(matchedTags.length, 7, 'Expected exactly 7 Apps Script template scriptlets in src/Index.html');
  for (const m of matchedTags) {
    new vm.Script('(' + m[2].trim().replace(/;+$/, '') + ')', { filename: 'src/Index.html#scriptlet' });
  }
  const stripped = indexHtml.replace(scriptletRe, '');
  assert.ok(!stripped.includes('<?') && !stripped.includes('?>'), 'Stray <? / ?> template token in src/Index.html');

  const galaxyHtml = read('src/Galaxy.html');
  new vm.Script(extractInlineScript(galaxyHtml), { filename: 'src/Galaxy.html' });
  const jsHtml = read('src/JavaScript.html');
  const jsBody = extractInlineScript(jsHtml);
  assert.ok(jsBody.length > 5000, 'Expected main client script inside src/JavaScript.html');
  new vm.Script(jsBody, { filename: 'src/JavaScript.html' });

  const appsscriptJson = JSON.parse(read('src/appsscript.json'));
  assert.strictEqual(appsscriptJson.runtimeVersion, 'V8');
  console.log('[PASS] Syntax, Apps Script manifest, and HtmlService scriptlet checks');
}

function testWebShellBoundary() {
  const files = Object.fromEntries(['Index','Styles','Galaxy','Journal','JavaScript'].map(name => [name, read('src/'+name+'.html')]));
  const securitySource = read('src/Security.gs');
  const output = content => ({
    content, getContent(){return this.content;}, setTitle(){return this;},
    addMetaTag(){return this;}, setXFrameOptionsMode(){return this;}
  });
  const sandbox = {
    console: {error(){}},
    worldLinks_:()=>encodeURIComponent(JSON.stringify({})),
    AppConfig: {loadConfiguration_:()=>({settings:{}})},
    SpreadsheetRepository: {getSpreadsheet_:()=>({})},
    DataService: {fetchScreenPayload_:()=>({})},
    AppUtils: {parseBoolean_:(v,fallback)=>v===undefined?fallback:String(v).toLowerCase()==='true'},
    Security: {enforceAuthorization_:()=>{},issueSessionTicket_:()=>'mock-ticket',verifySessionTicket_:t=>t==='mock-ticket'},
    Session: {getActiveUser:()=>({getEmail:()=> 'test.parent@example.test'})},
    HtmlService: {
      XFrameOptionsMode:{DEFAULT:'default'},
      createHtmlOutput:output,
      createHtmlOutputFromFile:()=>{throw new Error('Do not read a normalized HtmlOutput fragment');},
      createTemplateFromFile:name=>({getRawContent:()=>files[name],evaluate:()=>{
        ['Styles','Galaxy','Journal','JavaScript'].forEach(part=>sandbox.include_(part));
        return output(files[name]);
      }})
    }
  };
  vm.createContext(sandbox);
  vm.runInContext(read('src/Code.gs'),sandbox);
  assert.ok(sandbox.doGet().content.includes('id="app-frame"'));
  sandbox.Security.enforceAuthorization_=()=> 'child';
  const childPage=sandbox.doGet().content;
  assert.ok(childPage.includes('<family-journal>'));
  assert.doesNotMatch(childPage,/app-frame|living-universe|getInitialAppData|askCompanionAdvisor/);
  sandbox.Security.enforceAuthorization_=()=> 'parent';
  assert.equal(sandbox.getViewerLabel_({},'mock-ticket'),'Test Parent');
  assert.equal(sandbox.getViewerLabel_({HIDE_PERSONAL_DATA:true},'mock-ticket'),'');
  assert.equal(sandbox.getViewerLabel_({},'bad-ticket'),'');
  sandbox.Session.getActiveUser=()=>({getEmail:()=>''});
  assert.equal(sandbox.getViewerLabel_({},'mock-ticket'),'');
  sandbox.Session.getActiveUser=()=>({getEmail:()=> 'parent123@example.test'});
  assert.equal(sandbox.getViewerLabel_({},'mock-ticket'),'Parent');
  sandbox.Session.getActiveUser=()=>({getEmail:()=> '123@example.test'});
  assert.equal(sandbox.getViewerLabel_({},'mock-ticket'),'');
  let nameReads=0;
  sandbox.SpreadsheetRepository.readRangeGrid_=(sheet,range)=>{nameReads++;assert.equal(sheet,'SETUP & MASTER DATA');assert.equal(range,'B5');return [['  Test Child  ']];};
  assert.equal(sandbox.getChildDisplayName_({}),'Test Child');
  assert.equal(sandbox.getChildDisplayName_({HIDE_PERSONAL_DATA:true}),'');
  assert.equal(nameReads,1,'Shared privacy must not read child display name');
  sandbox.SpreadsheetRepository.readRangeGrid_=()=>{throw Error('unavailable');};
  assert.equal(sandbox.getChildDisplayName_({}),'');
  assert.strictEqual(typeof sandbox.include, 'undefined', 'No public arbitrary HTML loader');
  assert.throws(()=>sandbox.include_('Security'), /Unrecognized/);
  for (const name of ['Index','Styles','Galaxy','Journal','JavaScript']) {
    const original = files[name];
    files[name] = securitySource;
    const response = sandbox.doGet().content;
    assert.ok(response.includes('Unable to open the family app'), name + ' must fail safely');
    assert.ok(!response.includes('var Security ='), 'Never echo server code');
    files[name] = original;
  }
  const originalStyles = files.Styles;
  files.Styles = ' \n\uFEFF' + originalStyles + '\n ';
  assert.ok(sandbox.doGet().content.includes('id="app-frame"'), 'Raw source tolerates whitespace and BOM');
  files.Styles = '<style>body{color:red}</style>';
  let invalidStyles = sandbox.doGet().content;
  assert.ok(invalidStyles.includes('GT-START-05') && invalidStyles.includes('Styles.html'));
  assert.ok(!invalidStyles.includes('body{color:red}'));
  files.Styles = originalStyles;
  const repo = sandbox.SpreadsheetRepository;
  delete sandbox.SpreadsheetRepository;
  let response = sandbox.doGet().content;
  assert.ok(response.includes('GT-START-01') && response.includes('SpreadsheetRepository.gs'));
  assert.ok(response.includes('Try again'));
  sandbox.SpreadsheetRepository = {};
  assert.ok(sandbox.doGet().content.includes('SpreadsheetRepository.gs'));
  sandbox.SpreadsheetRepository = repo;
  const load = sandbox.AppConfig.loadConfiguration_;
  sandbox.AppConfig.loadConfiguration_=()=>{throw new Error('private spreadsheet identifier');};
  response=sandbox.doGet().content;
  assert.ok(response.includes('GT-START-02'));
  assert.ok(!response.includes('private spreadsheet identifier'));
  sandbox.AppConfig.loadConfiguration_=load;
  sandbox.Security.enforceAuthorization_=()=>{throw new Error('private account detail');};
  response=sandbox.doGet().content;
  assert.ok(response.includes('GT-START-03'));
  assert.ok(!response.includes('private account detail'));
  console.log('[PASS] Web shell file boundaries and safe startup errors');
}

function createBackendSandbox(fixture) {
  const appendedRecords = [];
  const cacheStore = {};

  const fakeConfigSheet = {
    getName: () => 'APP CONFIG',
    getLastRow: () => fixture.appConfigRows.length,
    getDataRange: () => ({ getValues: () => fixture.appConfigRows })
  };

  const fakeSs = {
    getSheetByName: name => (name === 'APP CONFIG' ? fakeConfigSheet : null),
    getSheets: () => [fakeConfigSheet]
  };

  const sandbox = {
    console,
    JSON,
    Math,
    Date,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    encodeURIComponent,
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: () => null
      })
    },
    CacheService: {
      getScriptCache: () => ({
        get: k => cacheStore[k] || null,
        put: (k, v) => { cacheStore[k] = v; },
        removeAll: keys => { keys.forEach(k => delete cacheStore[k]); }
      }),
      getUserCache: () => ({
        get: k => cacheStore[k] || null,
        put: (k, v) => { cacheStore[k] = v; }
      })
    },
    Utilities: {
      formatDate: (d, tz, fmt) => {
        const iso = d.toISOString().slice(0, 10);
        if (fmt === 'yyyy-MM-dd') return iso;
        if (fmt === 'MMM yyyy') return d.toLocaleString('en-US', { month: 'short' }) + ' ' + d.getFullYear();
        return iso;
      },
      getUuid: () => 'uuid-test-1234-5678'
    }
  };

  vm.createContext(sandbox);
  vm.runInContext(
    [
      read('src/Utilities.gs'),
      read('src/Security.gs'),
      read('src/SpreadsheetRepository.gs'),
      read('src/AppConfig.gs'),
      read('src/DataService.gs'),
      read('src/AIAdvisor.gs')
    ].join('\n'),
    sandbox
  );

  // Verify 31-char Excel tab fallback in SpreadsheetRepository.resolveSheet_
  const truncatedSheet = { getName: () => 'CAPABILITY & CHALLENGE PORTFOLI' };
  const resolved = sandbox.SpreadsheetRepository.resolveSheet_(
    { getSheetByName: n => (n === 'CAPABILITY & CHALLENGE PORTFOLI' ? truncatedSheet : null) },
    'CAPABILITY & CHALLENGE PORTFOLIO'
  );
  assert.strictEqual(resolved, truncatedSheet, 'resolveSheet_ must match 31-char truncated tab names');

  // Inject deterministic SpreadsheetRepository mock backed by fixture
  sandbox.SpreadsheetRepository = {
    getSpreadsheet_: () => fakeSs,
    resolveSheet_: sandbox.SpreadsheetRepository.resolveSheet_,
    readRangeGrid_: (sheetName, rangeA1) => {
      if (sheetName === 'Growth & Checkups (0-5Y)') {
        return [
          ['', '', '', '162', '', '', '2.90 kg', '', '2.744 kg'],
          ['', '', '', '5 ft 3.8 in', '', '', '3.32', '', '0.42 kg (+420 g)'],
          ['', '155.5', '', '168.5', '', '', 'PASS (Both Ears)', '', 'Normal']
        ];
      }
      if (sheetName === 'FINANCIAL PLANNING') {
        if (rangeA1 === 'A43:C54') {
          return [
            ['Comfortable Monthly Push', '5000', 'Realistic today'],
            ['Annual SIP Step-Up %', '0.10', '10% annual income-linked step-up'],
            ['Schooling & Early Buffer', '0', 'Optional buffer'],
            ['Tentative Planned Start Date', '01-Dec-2026', 'Planned start'],
            ['Actual Start Date (Auto)', 'Not Started Yet', 'Waiting for first deposit'],
            ['Effective Planning Start Date', '01-Dec-2026', 'Active planning date'],
            ['Years Remaining to Age 18', '17.9', 'To UG start'],
            ['Years Remaining to Age 21', '20.9', 'To PG start'],
            ['Realistic Corpus @ Age 18', '6288393', 'With step-up'],
            ['Realistic Corpus @ Age 21', '10056143', 'With step-up'],
            ['Age-18 Coverage %', '0.787', 'Coverage of UG+Prof need'],
            ['Monthly Household Surplus', '0', 'Safety margin']
          ];
        }
        return [
          ['Total Future Education Cost (UG + PG + Prof)', '₹18,059,706', 'Inflation-adjusted'],
          ['Estimated Education Funding Shortfall', '₹15,593,469', 'Cost minus Base Corpus'],
          ['Additional Monthly SIP Required', '₹13,831', 'Extra monthly SIP']
        ];
      }
      if (sheetName === 'INVESTMENT LEDGER') {
        return [
          ['Current Month Actual', '₹0', 'Planned Monthly Total', '₹3,500', 'Monthly Variance', '-₹3,500'],
          ['Total SSY Invested', '₹0', 'Total MF Invested', '₹0'],
          [], [],
          ['Father', 'Mother'],
          ['₹0', '₹0']
        ];
      }
      return [];
    },
    detectHeaderRow_: () => ({ headerRow: 1, firstDataRow: 2 }),
    getCentralDob_: () => fixture.dob,
    fetchSheetRows_: (sheetName, hdrRow, firstRow, maxRows) => {
      const sheet = fixture.sheets[sheetName];
      if (!sheet) return { missing: true, headers: [], rows: [] };
      const rows = maxRows ? sheet.rows.slice(0, maxRows) : sheet.rows.slice();
      return { missing: false, headers: sheet.headers.slice(), rows };
    },
    appendRecord_: (sheetName, hdrRow, firstRow, values, editableHeaders) => {
      for (const k of Object.keys(values)) {
        if (!editableHeaders.includes(k)) throw new Error('Field not editable: ' + k);
      }
      appendedRecords.push({ sheetName, values });
      return { rowIndex: 99, sheetName };
    },
    updateRecord_: () => ({ rowIndex: 12, sheetName: 'Mock' }),
    updateAppSettings_: (updates) => Object.keys(updates),
    updateDomainInsightConfig_: (domainKey, updates) => ({ domainKey, rowIndex: 158 }),
    updateAllowedCells_: (ops) => ops.map(o => o.sheetName + '|' + o.cellA1),
    clearAllCaches_: () => {}
  };

  return { sandbox, appendedRecords };
}

function testBackendContracts() {
  const fixture = JSON.parse(read('tests/fixtures/workbook-fixture.json'));
  const { sandbox, appendedRecords } = createBackendSandbox(fixture);

  // 1. Security sanitization & redaction
  assert.strictEqual(sandbox.Security.sanitizeInput_('=SUM(A1)'), "'=SUM(A1)");
  assert.strictEqual(sandbox.Security.sanitizeInput_('  Family walk  '), 'Family walk');
  const redacted = sandbox.Security.redactRow_(
    { 'Child Name': 'Aanya', 'Account Number': '1234567890', 'Milestone': 'First steps' },
    {},
    true
  );
  assert.strictEqual(redacted['Child Name'], '••••••');
  assert.strictEqual(redacted['Account Number'], '•••• 7890');
  assert.strictEqual(redacted['Milestone'], 'First steps');

  // 2. Session ticket lifecycle
  const ticket = sandbox.Security.issueSessionTicket_();
  assert.strictEqual(sandbox.Security.verifySessionTicket_(ticket), true);
  assert.strictEqual(sandbox.Security.verifySessionTicket_('invalid-ticket'), false);
  assert.throws(()=>sandbox.Security.verifyWebRequest_({},'',true),/Session expired/);
  assert.throws(()=>sandbox.Security.verifyWebRequest_({},undefined,true),/Session expired/);
  assert.doesNotThrow(()=>sandbox.Security.verifyWebRequest_({},ticket,true));

  // 3. AppConfig loads fixture, upgrades legacy "Her Journey" and legacy Odia WELCOME_MESSAGES
  const config = sandbox.AppConfig.loadConfiguration_();
  assert.strictEqual(config.settings.APP_NAME, 'Growing Together');
  assert.ok(!/[\u0B00-\u0B7F]/.test(config.settings.WELCOME_MESSAGES), 'Legacy Odia characters must be upgraded to English');
  assert.strictEqual(config.screens.length, 5);
  assert.strictEqual(config.domainInsights.length, 8, '8 Life Domain insight definitions required');
  assert.ok(config.forms.some(f => f.formKey === 'ADD_MEMORY'));
  assert.deepStrictEqual(Array.from(config.fieldsBySource.INVESTMENT_LEDGER['Account ID'].options), ['ACC-SSY-01', 'ACC-MF-01'], 'Explicit Options column must populate SELECT choices');

  // Authorization and config validation must agree on the live property.
  let property = ' FAMILY@example.test , other@example.test ';
  let identity = 'family@example.test';
  sandbox.PropertiesService.getScriptProperties=()=>({getProperty:key=>key==='ALLOWED_USERS'?property:null});
  sandbox.Session={getActiveUser:()=>({getEmail:()=>identity})};
  const originalProperties=sandbox.PropertiesService.getScriptProperties;
  let projectUsers='family@example.test, Other@example.test ';
  sandbox.PropertiesService.getScriptProperties=()=>({getProperty:key=>key==='WORLD_ALLOWED_USERS'?projectUsers:null});
  assert.doesNotThrow(()=>sandbox.Security.verifyWebRequest_({},ticket,true));
  projectUsers='other@example.test';
  assert.throws(()=>sandbox.Security.verifyWebRequest_({},ticket,true),/Access restricted/);
  projectUsers='family@example.test, *';
  assert.throws(()=>sandbox.Security.enforceAuthorization_(),/Access restricted/);
  sandbox.PropertiesService.getScriptProperties=originalProperties;
  const staleSettings=Object.assign({},config.settings,{ALLOWED_USERS:'old@example.test'});
  const policy=sandbox.Security.getAuthorizationPolicy_(staleSettings);
  assert.deepStrictEqual(Array.from(policy.users),['family@example.test','other@example.test']);
  assert.doesNotThrow(()=>sandbox.Security.enforceAuthorization_(staleSettings));
  assert.ok(!sandbox.AppConfig.validateConfiguration_({hasConfigSheet:true,settings:staleSettings}).issues.some(x=>x.includes('ALLOWED_USERS')));
  assert.ok(!('ALLOWED_USERS' in sandbox.Security.publicSettings_(staleSettings)));
  assert.ok(!('GEMINI_API_KEY' in sandbox.Security.publicSettings_({GEMINI_API_KEY:'mock'})));
  const safe=sandbox.Security.publicSettings_({
    GEMINI_TOKEN:'sensitive',accessToken:'sensitive',NASA_API_TOKEN:'sensitive',
    SPREADSHEET_ID:'sensitive',OWNER_EMAIL:'sensitive',AI_MAX_OUTPUT_TOKENS:'700'
  });
  assert.equal(JSON.stringify(safe),'{"AI_MAX_OUTPUT_TOKENS":"700"}');
  identity='old@example.test';
  assert.throws(()=>sandbox.Security.enforceAuthorization_(staleSettings),/not authorized/);
  identity='';
  assert.throws(()=>sandbox.Security.enforceAuthorization_(staleSettings),/could not be verified/);
  property='';
  assert.equal(sandbox.Security.getAuthorizationPolicy_(staleSettings).restricted,false);
  assert.doesNotThrow(()=>sandbox.Security.enforceAuthorization_(staleSettings));
  assert.ok(!sandbox.AppConfig.validateConfiguration_({hasConfigSheet:true,settings:staleSettings}).issues.some(x=>x.includes('ALLOWED_USERS')));
  property='family@example.test,invalid';
  assert.equal(sandbox.Security.getAuthorizationPolicy_(staleSettings).valid,false);
  assert.throws(()=>sandbox.Security.enforceAuthorization_(staleSettings),/invalid or unavailable/);
  property=null;identity='another@example.test';
  assert.equal(sandbox.Security.getAuthorizationPolicy_(staleSettings).restricted,false);
  assert.doesNotThrow(()=>sandbox.Security.enforceAuthorization_(staleSettings));
  property=' , ';
  assert.equal(sandbox.Security.getAuthorizationPolicy_(staleSettings).valid,false);
  sandbox.PropertiesService.getScriptProperties=()=>{throw new Error('Unavailable');};
  assert.throws(()=>sandbox.Security.enforceAuthorization_(staleSettings),/invalid or unavailable/);
  sandbox.PropertiesService.getScriptProperties=()=>({getProperty:()=>null});
  delete sandbox.Session;

  // 4. HOME dashboard payload: KPIs, Journey Constellation, Stage 1 Companion, Action Queue, Shared Log
  const home = sandbox.DataService.fetchScreenPayload_('HOME', config);
  assert.strictEqual(home.analytics.kpis.length, 4);
  assert.ok(home.journeyConstellation && home.journeyConstellation.nodes.length === 4, 'Journey Constellation must connect 4 pillars');
  assert.ok(home.companion && home.companion.allRules.length === 10, 'Companion must expose 10 Personal Rules');
  assert.strictEqual(home.companion.reflectionPrompts.length, 7, 'Companion must expose 7 Evening Reflection prompts');
  assert.ok(home.companion.celebrations.length >= 1, 'Companion must celebrate verified progress');
  assert.ok(Array.isArray(home.actionQueue) && home.actionQueue.length >= 2, 'Action queue must surface upcoming closures');
  assert.strictEqual(home.companion.sharedLog.length, 1, 'Shared COMPANION LOG entries must load');
  assert.ok(home.livingStory && home.livingStory.chapterLabel.includes('Chapter'), 'HOME must expose meaningful Living Story chapter');
  assert.ok(home.livingStory.memoryEcho && home.livingStory.livingMomentText, 'Living Story must connect Memory Echo and Living Moment');
  assert.ok(Array.isArray(home.proactiveAlerts) && home.proactiveAlerts.length >= 1, 'HOME must surface proactive alerts for upcoming/open items');

  // 5. CARE screen WHO 50th + HC 3rd-97th band + clinical baseline + reference guide
  const care = sandbox.DataService.fetchScreenPayload_('CARE', config);
  assert.strictEqual(care.analytics.lineCharts.length, 3, 'Expected weight, length, and head WHO line charts');
  assert.ok(care.analytics.lineCharts[0].storySummary && care.analytics.lineCharts[0].storySummary.length > 10, 'Charts must include inline human storySummary');
  assert.ok(care.analytics.lineCharts[2].points[0].ideal > 30, 'Head Circumference must derive WHO 3rd-97th midpoint');
  assert.strictEqual(care.analytics.clinicalBaseline.targetHeightCm, '162');
  const guideSec = care.sections.find(s => s.sourceKey === 'CLINICAL_GUIDE');
  assert.ok(guideSec && guideSec.isReferenceGuide === true, 'CLINICAL_GUIDE must be surfaced as collapsible reference guide');

  // 5b. FUTURE screen financialHighlights (shortfall + realistic step-up cashflow + domain insights)
  const future = sandbox.DataService.fetchScreenPayload_('FUTURE', config);
  assert.ok(future.analytics.financialHighlights && future.analytics.financialHighlights.shortfallMetrics.length >= 2, 'FUTURE must surface shortfall metrics');
  const reality = future.analytics.financialHighlights.reality;
  assert.ok(reality && reality.comfortablePush === 5000, 'Financial reality must parse Comfortable Monthly Push');
  assert.strictEqual(reality.stepUpPct, 10, 'Financial reality must normalize Annual SIP Step-Up %');
  assert.ok(reality.realisticCorpus18 > 5000000, 'Step-up corpus @ Age 18 must reflect compounding');
  assert.ok(Array.isArray(future.domainInsights) && future.domainInsights.length === 2, 'FUTURE must expose IDENTITY_LEGAL and FINANCIAL domain insights');

  // 6. EXPLORE screen filters out "Not Introduced" rows, JOURNAL exposes Story Chronicle
  const explore = sandbox.DataService.fetchScreenPayload_('EXPLORE', config);
  const skillsSec = explore.sections.find(s => s.sourceKey === 'SKILLS_ACTIVITIES');
  assert.strictEqual(skillsSec.rows.length, 1, 'Not Introduced rows should be filtered out on EXPLORE');
  assert.ok(explore.ageFocusStream && Array.isArray(explore.ageFocusStream.items), 'EXPLORE must build age-matched AI-era stream');
  const journal = sandbox.DataService.fetchScreenPayload_('JOURNAL', config);
  assert.ok(journal.storyChronicle && journal.storyChronicle.chapterLabel.includes('Chapter'), 'JOURNAL must expose chronological Story Book header');

  // 6b. ROADMAP screen exposes 6 interactive back-and-forth eras & screens helper includes ROADMAP
  const screensWithRoadmap = sandbox.DataService.getScreensWithRoadmap_(config);
  assert.ok(screensWithRoadmap.some(s => s.key === 'ROADMAP'), 'getScreensWithRoadmap_ must expose ROADMAP screen');
  const roadmap = sandbox.DataService.fetchScreenPayload_('ROADMAP', config);
  assert.ok(roadmap.roadmap && roadmap.roadmap.eras.length === 6, 'ROADMAP must expose 6 interactive chronological eras');
  assert.ok(roadmap.analytics && roadmap.analytics.kpis.length === 4, 'ROADMAP must expose 4 balanced summary KPIs');
  assert.ok(roadmap.analytics.bars.length >= 1, 'ROADMAP must expose pillar progress chart');

  // 7. Quick-entry validation & write enforcement
  assert.throws(() => sandbox.DataService.saveQuickEntry_('ADD_MEMORY', { Date: '2026-12-09' }, config), /Required field/);
  const writeRes = sandbox.DataService.saveQuickEntry_('ADD_MEMORY', {
    Date: '2026-12-09',
    Category: 'Milestone',
    'Milestone / Experience': 'Started humming a tune'
  }, config);
  assert.strictEqual(writeRes.sheetName, 'MEMORIES & MILESTONES');
  assert.strictEqual(appendedRecords.length, 1);

  // 8. Stage 2 Gemini Story Advisor offline Stage 1 fallback
  const brief = sandbox.AIAdvisor.generateStoryBrief_(config);
  assert.strictEqual(brief.mode, 'stage1_offline');
  assert.strictEqual(brief.aiAvailable, false);
  assert.ok(brief.headline.includes('Chapter'), 'Story brief headline must anchor to child developmental chapter');
  assert.ok(brief.story.length > 20);

  const answer = sandbox.AIAdvisor.askStoryAdvisor_('How should we focus today?', [], config, 'CARE');
  assert.strictEqual(answer.mode, 'stage1_offline');
  assert.ok(answer.story.includes('Chapter') || answer.story.includes('Growing Together') || answer.story.includes('journey'));

  const domInsight = sandbox.AIAdvisor.askDomainInsight_('FINANCIAL', config);
  assert.strictEqual(domInsight.mode, 'stage1_offline');
  assert.strictEqual(domInsight.domainKey, 'FINANCIAL');
  assert.ok(domInsight.comment && domInsight.comment.length > 10, 'Domain insight offline fallback must return concise guidance');

  // 9. Dynamic Settings Studio payload & allowlisted sheet updates
  const settingsPayload = sandbox.DataService.buildSettingsPayload_(config);
  assert.ok(settingsPayload.settings && settingsPayload.domainInsights.length === 8, 'Settings payload must expose APP_SETTINGS and 8 domainInsights');
  assert.ok(settingsPayload.profile && settingsPayload.profile.comfortablePush, 'Settings payload must expose profile & financial plan values');
  const saveRes = sandbox.DataService.saveDynamicSettings_({
    settings: { DEFAULT_THEME: 'light', CACHE_TTL_SECONDS: '600' },
    profile: { comfortablePush: '7500', stepUpPctRaw: '12' },
    domainInsight: { domainKey: 'FINANCIAL', parentPriority: 'Custom priority', enabled: true }
  }, config);
  assert.ok(saveRes.settingsUpdated.includes('DEFAULT_THEME'), 'Dynamic settings saver must update allowlisted APP CONFIG keys');
  assert.ok(saveRes.cellsUpdated.includes('FINANCIAL PLANNING|B43'), 'Dynamic settings saver must update allowlisted profile/financial cells');
  assert.strictEqual(saveRes.domainUpdated.domainKey, 'FINANCIAL', 'Dynamic settings saver must update domain insight prompt config');

  // User-executed web apps can have identical active and effective users.
  // A valid session alone must not authorize changing shared credentials.
  let viewer='viewer@example.test', changes=[];
  sandbox.Session={getActiveUser:()=>({getEmail:()=>viewer}),getEffectiveUser:()=>({getEmail:()=>viewer})};
  sandbox.SpreadsheetRepository.getSpreadsheet_=()=>({getOwner:()=>({getEmail:()=> 'owner@example.test'})});
  sandbox.PropertiesService.getScriptProperties=()=>({getProperty:()=>null,setProperties:v=>changes.push(Object.keys(v))});
  const save=(payload,role='')=>sandbox.DataService.saveDynamicSettings_(payload,config,role);
  assert.equal(sandbox.DataService.buildSettingsPayload_(config).canManageGemini,false);
  assert.throws(()=>save({gemini:{apiKey:'synthetic'}},'parent'),/owner/);
  assert.throws(()=>save({gemini:{model:'other-model'}}),/owner/);
  const consent={settings:{AI_EXTERNAL_PROCESSING_CONSENT:String(config.settings.AI_EXTERNAL_PROCESSING_CONSENT).toUpperCase()==='TRUE'?'FALSE':'TRUE'}};
  assert.throws(()=>save(consent),/owner/);
  assert.doesNotThrow(()=>save(consent,'parent'));
  assert.equal(changes.length,0);
  viewer='owner@example.test';
  assert.equal(sandbox.DataService.buildSettingsPayload_(config).canManageGemini,true);
  assert.equal(save({gemini:{apiKey:'synthetic',model:'gemini-model'}}).geminiUpdated,true);
  assert.deepStrictEqual(changes,[['GEMINI_API_KEY','GEMINI_MODEL']]);
  assert.throws(()=>save({profile:{dob:'2025-02-29'}}),/calendar/);
  assert.throws(()=>save({profile:{dueSoonDays:181}}),/number/);
  assert.throws(()=>save({profile:{docAlertDays:0}}),/number/);
  assert.throws(()=>save({profile:{comfortablePush:'12oops3'}}),/number/);
  assert.throws(()=>save({settings:{CACHE_TTL_SECONDS:'-1'}}),/number/);
  assert.throws(()=>save({settings:{AI_ENABLED:'TRUE',HIDE_PERSONAL_DATA:'unknown'}}),/privacy/);
  viewer='';
  assert.equal(sandbox.Security.isWorkbookOwner_(),false);
  assert.throws(()=>save({gemini:{apiKey:'synthetic'}}),/owner/);

  console.log('[PASS] Security, AppConfig, DataService, Journey Constellation & Stage 1/2 Companion contracts');
}

function testFrontendContracts() {
  const indexHtml = read('src/Index.html');
  const stylesHtml = read('src/Styles.html');
  const jsHtml = read('src/JavaScript.html');

  // Midnight Blue Living Sky canvas + adaptive FPS + light/reduced-motion guards
  assert.ok(indexHtml.includes('id="livingSkyCanvas"'), 'Index.html must include livingSkyCanvas');
  assert.ok(stylesHtml.includes('[data-theme="light"] #livingSkyCanvas'), 'Light mode has a dedicated canvas contrast rule');
  assert.ok(stylesHtml.includes('prefers-reduced-motion: reduce'), 'CSS must honor prefers-reduced-motion');
  const galaxyHtml = read('src/Galaxy.html');
  assert.ok(galaxyHtml.includes('quality=Math.max(.55') && galaxyHtml.includes('fps: 30'), 'Galaxy has bounded adaptive frame budget');
  assert.ok(!/addEventListener\s*\(\s*['"]touchmove['"]|ontouchmove\s*=/.test(jsHtml + galaxyHtml), 'Ambient sky must never attach touchmove listeners');

  // Responsive desktop sidebar + mobile bottom nav
  assert.ok(stylesHtml.includes('@media (min-width: 1024px)'), 'Responsive desktop breakpoint required');
  assert.ok(indexHtml.includes('class="desktop-sidebar"'), 'Desktop sidebar required');
  assert.ok(indexHtml.includes('id="bottom-nav"'), 'Mobile bottom-nav required');

  // English-only welcome prompts & Personal Philosophy views
  assert.ok(!/[\u0B00-\u0B7F]/.test(jsHtml), 'Frontend JS should be English-only');
  assert.ok(jsHtml.includes('Journey Constellation'), 'Journey Constellation UI required');
  assert.ok(jsHtml.includes('Thumbs-Up Jar'), 'Thumbs-Up Jar UI required');
  assert.ok(jsHtml.includes('Say thank you') && jsHtml.includes('App.journalAction'), 'Gratitude belongs in the shared journal');
  assert.doesNotMatch(jsHtml, /Daily Evening Reflection|Focus Notes|App.setFamilyRole/);
  assert.ok(jsHtml.includes('renderActionQueue'), 'Action Queue UI required');
  assert.ok(jsHtml.includes('clinicalBaseline'), 'Clinical Baseline UI required');
  assert.ok(jsHtml.includes('financialHighlights'), 'Financial Highlights UI required');
  const codeGs = read('src/Code.gs');
  assert.ok(codeGs.includes('function getDomainAdvisorInsight'), 'Code.gs must expose getDomainAdvisorInsight RPC');
  assert.ok(jsHtml.includes('data-primary-selector'), 'Dynamic UPDATE selector prefill required');
  assert.ok(jsHtml.includes('renderDomainInsights'), 'Frontend JS must render minimal domain insights');
  assert.ok(jsHtml.includes('renderFinancialRealityCard'), 'Frontend JS must render financial reality simulator');
  assert.ok(jsHtml.includes('computeStepUpCorpusClient'), 'Frontend JS must include step-up compounding calculator');
  assert.ok(jsHtml.includes('getDomainAdvisorInsight'), 'Frontend JS must call getDomainAdvisorInsight');
  assert.ok(jsHtml.includes('renderLivingStoryCard'), 'Frontend JS must render Home Living Story card');
  assert.ok(jsHtml.includes('renderJournalStoryTimeline'), 'Frontend JS must render Journal Story Book timeline');
  assert.ok(jsHtml.includes('refreshInlineStory'), 'Frontend JS must allow inline Gemini story weaving');
  assert.ok(jsHtml.includes('Restart Without Guilt'), 'Frontend JS must include zero-guilt comeback mechanic');
  assert.ok(indexHtml.includes('id="floating-lumi-dock"'), 'Everywhere Contextual Lumi Dock required in Index.html');
  assert.ok(indexHtml.includes('id="header-alert-pill"'), 'Proactive Alert Beacon required in Index.html');
  assert.ok(jsHtml.includes('renderRoadmapScreen'), 'Interactive Roadmap UI required in JavaScript.html');
  assert.ok(jsHtml.includes('renderProactiveSpotlight'), 'Proactive Spotlight UI required in JavaScript.html');
  assert.ok(jsHtml.includes('chart-svg-line'), 'Animated SVG chart stroke animation required');
  assert.ok(stylesHtml.includes('.domain-grid > .item-row:last-child:nth-child(odd)'), 'Adaptive odd-item grid fix required in Styles.html');
  assert.ok(indexHtml.includes('star-orb-wrap'), 'Orbital starlight loading hero required in Index.html');
  assert.ok(indexHtml.includes('awakening-constellation') && indexHtml.includes('loading-skeleton'), 'Cinematic startup and compact subsequent loading');
  assert.ok(jsHtml.includes('state.initialRequest++') && jsHtml.includes('loadingTimeout'), 'Stale request and timeout guards required');
  assert.ok(jsHtml.includes('chart-story-strip'), 'Inline chart-story-strip required in JavaScript.html');
  assert.ok(jsHtml.includes('ring-wrap'), 'SVG radial ring gauge required in JavaScript.html');
  assert.ok(jsHtml.includes('renderExploreAgeFocus'), 'Age-matched AI-era invitations required on EXPLORE');
  assert.ok(indexHtml.includes('id="toast-stack"'), 'Glassmorphic toast stack required in Index.html');
  assert.ok(!/\balert\s*\(/.test(jsHtml), 'Frontend JS must use showToast instead of native blocking alert()');
  assert.ok(jsHtml.includes('celebrateSparkle'), 'Joyful celebratory sparkles required on small wins & closures');
  assert.ok(jsHtml.includes('renderFourPillarSpectrum'), '4-Pillar Life Balance Spectrum Bar required on HOME');
  assert.ok(jsHtml.includes('chart-ctx-pill'), 'Active chart context pill required inside Lumi drawer');
  assert.ok(stylesHtml.includes('padding-left:0 !important') && stylesHtml.includes('max-width: none'), 'Desktop shell must use edge-to-edge widescreen layout');
  assert.ok(jsHtml.includes('toggleSidebarCollapse'), 'Desktop collapsible icon-rail sidebar toggle required');
  assert.ok(indexHtml.includes('id="btn-settings"') && indexHtml.includes('id="settings-backdrop"'), 'Dynamic Settings button and drawer modal required in Index.html');
  assert.ok(codeGs.includes('function getAppSettingsPayload') && codeGs.includes('function saveDynamicSettings'), 'Code.gs must expose getAppSettingsPayload and saveDynamicSettings');
  assert.ok(jsHtml.includes('openSettings') && jsHtml.includes('submitDynamicSettings'), 'Frontend JS must implement Dynamic Settings Studio controls');

  assert.ok(stylesHtml.includes('overscroll-behavior-x: contain'), 'Dynamic mobile navigation must scroll without page overflow');
  assert.ok(stylesHtml.includes('88dvh'), 'Modal height must respect dynamic mobile viewport');
  assert.ok(stylesHtml.includes('body:has(.modal-backdrop:not(.hidden))'), 'Open modal must lock background scroll');
  assert.ok(jsHtml.includes('request !== state.navigationRequest') && jsHtml.includes('epoch !== state.cacheEpoch'), 'Stale screen requests must not replace current view');
  assert.ok(jsHtml.includes('syncCompanionDock'), 'Lumi dock must honor companion configuration');
  assert.ok(jsHtml.includes('aria-current'), 'Active navigation must expose current page');

  assert.ok(jsHtml.includes('renderMemorySky') && jsHtml.includes("e.kind === 'Memory'"), 'Memory Sky uses recorded journal memories');
  assert.ok(jsHtml.includes('renderFamilyGuide'), 'Self-service Family Guide is available');
  const initialCode = codeGs.slice(codeGs.indexOf('function getInitialAppData('),codeGs.indexOf('function getNextVedicQuote('));
  assert.ok(!initialCode.includes('fetchAllScreensPayload_'), 'Initial data must not wait for all screens');
  assert.ok(!initialCode.includes('fetchDailyVedicQuote_'), 'External wisdom must not block startup');
  assert.ok(codeGs.includes('function getDailyVedicQuote(') && jsHtml.includes('daily-wisdom-slot'), 'Daily wisdom is a deferred card');
  console.log('[PASS] Frontend Midnight Blue Living Sky, responsive layout, and philosophy UI contracts');
}

function testGalaxyLifecycle() {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(extractInlineScript(read('src/Galaxy.html')), sandbox);
  const galaxy = sandbox.GTGalaxy;
  assert.equal(galaxy.normalizeProfile('constructor'), 'balanced');
  assert.equal(galaxy.normalizeProfile('immersive'), 'immersive');
  assert.equal(galaxy.normalizeBackground('unknown'), 'galaxy');
  const gradient = {addColorStop(){}};
  const ctx = new Proxy({}, {get: (o,k) => k === 'createRadialGradient' ? () => gradient : o[k] || (()=>{}),set:(o,k,v)=>(o[k]=v,true)});
  const canvas = {width:1,height:1,getContext:()=>ctx};
  const events = new Map(), docEvents = new Map(), frames = new Map();
  let seq=0;
  const media={matches:false,addEventListener(){},removeEventListener(){}};
  const doc={visibilityState:'visible',createElement:()=>({getContext:()=>ctx}),addEventListener:(k,v)=>docEvents.set(k,v),removeEventListener:k=>docEvents.delete(k)};
  const env={document:doc,innerWidth:390,innerHeight:844,devicePixelRatio:3,matchMedia:()=>media,performance:{now:()=>0},requestAnimationFrame:cb=>(frames.set(++seq,cb),seq),cancelAnimationFrame:id=>frames.delete(id),addEventListener:(k,v)=>events.set(k,v),removeEventListener:k=>events.delete(k)};
  const opts={enabled:true,theme:'dark',profile:'immersive',pointer:true,meteors:true};
  const engine=galaxy.create(canvas,()=>opts,env);
  assert.equal(frames.size,1);
  assert.ok(canvas.width<=488);
  engine.sync();assert.equal(frames.size,1);
  const runFrame=ts=>{const [id,cb]=frames.entries().next().value;frames.delete(id);cb(ts);};
  runFrame(40);assert.equal(frames.size,1);
  events.get('pointermove')({pointerType:'mouse',clientX:200,clientY:300});
  runFrame(90);
  doc.visibilityState='hidden';docEvents.get('visibilitychange')();assert.equal(frames.size,0);
  doc.visibilityState='visible';docEvents.get('visibilitychange')();assert.equal(frames.size,1);
  opts.enabled=false;engine.sync();assert.equal(frames.size,0);
  opts.enabled=true;media.matches=true;engine.sync();assert.equal(frames.size,0);
  media.matches=false;engine.sync();assert.equal(frames.size,1);
  for(const mode of ['fluid','constellation','aurora','fireflies','planetary','galaxy']) { opts.background=mode; engine.sync(); assert.equal(frames.size,1); runFrame(300+seq*90); }
  opts.background='silent';engine.sync();assert.equal(frames.size,0);
  opts.background='galaxy';opts.theme='light';engine.sync();assert.equal(frames.size,1);
  engine.destroy();assert.equal(frames.size,0);assert.equal(events.size,0);assert.equal(docEvents.size,0);
  console.log('[PASS] Galaxy lifecycle, frame budget, pointer and motion gates');
}

function testProductionBoundaries() {
  const cache = new Map();
  let held = false;
  const lock = {waitLock(){assert.ok(!held);held=true;},releaseLock(){held=false;}};
  const store = {get:k=>cache.get(k)||null,put:(k,v)=>cache.set(k,v)};
  const sandbox = {
    console:{warn(){},error(){},info(){}},
    PropertiesService:{getScriptProperties:()=>({getProperty:()=>null})},
    CacheService:{getScriptCache:()=>store,getUserCache:()=>store},
    LockService:{getScriptLock:()=>lock},Utilities:{getUuid:()=> 'production-test-ticket'}
  };
  vm.createContext(sandbox);
  vm.runInContext(read('src/Security.gs'),sandbox);
  const sec=sandbox.Security;
  sec.checkAndRecordSubmissionToken_('request_123');
  assert.throws(()=>sec.checkAndRecordSubmissionToken_('request_123'),/Duplicate/);
  assert.throws(()=>sec.checkAndRecordSubmissionToken_(''),/Invalid/);
  assert.equal(held,false);
  let reads=0;
  sandbox.AppConfig={loadConfiguration_:()=>{reads++;throw new Error('Unexpected workbook access');}};
  sandbox.AppUtils={buildErrorPayload_:error=>({success:false,error})};
  vm.runInContext(read('src/Code.gs'),sandbox);
  const rpcNames=[...read('src/Code.gs').matchAll(/^function (\w+)\(/gm)].map(m=>m[1]).filter(n=>n!=='doGet'&&!n.endsWith('_'));
  for(const name of rpcNames)assert.equal(sandbox[name]().success,false,name+' must deny missing ticket');
  assert.equal(reads,0,'No workbook reads before authorization');
  assert.ok([...read('src/Tests.gs').matchAll(/^function (\w+)\(/gm)].every(m=>m[1].endsWith('_')));
  const writes=[],headers=['A','B','Calc','D'],formulas=['','','=1',''];
  const sheet={getLastRow:()=>2,getLastColumn:()=>4,getRange:(r,c,n=1,m=1)=>({
    getValues:()=>[headers.slice(c-1,c-1+m)],getFormulas:()=>[formulas.slice(c-1,c-1+m)],
    setValues:v=>{assert.ok(held);writes.push({r,c,n,m,v});}
  })};
  sandbox.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:()=>sheet})};
  vm.runInContext(read('src/SpreadsheetRepository.gs'),sandbox);
  const repo=sandbox.SpreadsheetRepository;
  assert.throws(()=>repo.updateRecord_('Example',1,2,2,{A:'ok',Calc:'bad'},headers),/formula/);
  assert.equal(writes.length,0,'Validate every field before any cell is written');
  assert.throws(()=>repo.updateRecord_('Example',1,2,3,{A:'ok'},headers),/no longer exists/);
  repo.updateRecord_('Example',1,2,2,{A:'new',B:'new',D:'=1'},headers);
  assert.equal(writes.length,2);
  assert.equal(writes[0].m,2);
  assert.equal(writes[1].c,4);
  assert.equal(writes[1].v[0][0],"'=1");
  console.log('[PASS] Production RPC gates, duplicate reservations and protected batched writes');
}

testSyntaxAndScriptlets();
testWebShellBoundary();
testProductionBoundaries();
function testStoryGraphics() {
  const source=read('src/JavaScript.html').match(/<script[^>]*>([\s\S]*?)<\/script>/i)[1];
  const exposed=source.replace('      init: init,','      init: init, __renderAnalytics:renderAnalytics,');
  const sandbox={window:{},document:{addEventListener(){}}};
  vm.createContext(sandbox);vm.runInContext(exposed,sandbox);
  const html=sandbox.App.__renderAnalytics({bars:[{title:'Roadmap',points:[
    {label:'Vaccines',value:3,total:50,formattedValue:'3 / 50'},
    {label:'Visits',value:2,total:17,formattedValue:'2 / 17'},
    {label:'Memories',value:4,countOnly:true},
    {label:'None',value:0,total:0}
  ]}]});
  assert.ok(html.includes('width:6.00%'),'3 of 50 must render as 6%, not relative to other counts');
  assert.ok(html.includes('width:11.76%'));
  assert.equal((html.match(/gt-data-fill/g)||[]).length,2,'Counts and zero denominators are not progress bars');
  assert.ok(html.includes('No scheduled records'));
  console.log('[PASS] Correct denominator-based story graphics');
}
testStoryGraphics();
function testIntentionalLiving() {
  const source=read('src/JavaScript.html').match(/<script[^>]*>([\s\S]*?)<\/script>/i)[1];
  const exposed=source.replace('      init: init,','      init: init, __name:experienceName, __day:dailyOxygenState, __prefs:normalizeExperience, __invite:careInvitationForDay,');
  const sandbox={window:{},document:{addEventListener(){}}};
  vm.createContext(sandbox);vm.runInContext(exposed,sandbox);
  const app=sandbox.App;
  assert.equal(app.__name('HOME','Home',true),'Together');
  assert.equal(app.__name('CARE','Our Health',true),'Our Health');
  assert.equal(app.__name('ROADMAP','Roadmap',false),'Roadmap');
  assert.equal(app.__name('CUSTOM','Custom',true),'Custom');
  assert.equal(app.__day('2026-12-12',{date:'2026-12-11',done:['awaken']}).done.length,0);
  assert.equal(Array.from(app.__day('2026-12-12',{date:'2026-12-12',done:['awaken','awaken','bad']}).done).join(','),'awaken');
  assert.equal(Array.from(app.__prefs({ritualKeys:['reflect','invalid']}).ritualKeys).join(','),'reflect');
  assert.equal(app.__prefs({dailyOxygen:false}).dailyOxygen,false);
  assert.equal(app.__invite('2026-12-12'),app.__invite('2026-12-12'));
  console.log('[PASS] Experience names, custom overrides, optional daily rhythm and day rollover');
}
testIntentionalLiving();
function testFinalHomePolish(){
  const source=read('src/JavaScript.html').match(/<script[^>]*>([\s\S]*?)<\/script>/i)[1];
  const exposed=source.replace('      init: init,','      init: init, __ritual:currentRitualKey,__render:renderIntentionalLiving,__alert:renderProactiveSpotlight,__constellation:renderJourneyConstellation,');
  const sandbox={window:{},document:{addEventListener(){}}};
  vm.createContext(sandbox);vm.runInContext(exposed,sandbox);
  const app=sandbox.App;
  assert.deepEqual([0,5,10,12,15,20].map(app.__ritual),['reflect','awaken','nourish','refuel','reconnect','reflect']);
  assert.equal((app.__render().match(/aria-current="time"/g)||[]).length,1);
  const matching={sourceKey:'VACCINES',rowIndex:5,title:'Care',severity:'soon'};
  const items=[{sourceKey:'VACCINES',rowIndex:5}];
  assert.ok(!app.__alert([matching],items).includes('gt-visible-alerts'));
  assert.ok(app.__alert([{...matching,severity:'urgent'}],items).includes('gt-visible-alerts'));
  assert.ok(!app.__alert([matching],[]).includes('gt-visible-alerts'),'Nonurgent independent reminders also begin folded');
  const mixed=app.__alert([matching,{title:'Independent',severity:'urgent'}],items);
  assert.ok(mixed.includes('gt-visible-alerts')&&mixed.includes('gt-duplicate-alerts'));
  assert.ok(mixed.indexOf('Independent')<mixed.indexOf('gt-duplicate-alerts'));
  assert.equal(app.__constellation({nodes:[]}), '');
  console.log('[PASS] Time-aware rituals, safe reminder disclosure and empty constellation');
}
testFinalHomePolish();
function testDefaultPalette(){
  const source=read('src/JavaScript.html').match(/<script[^>]*>([\s\S]*?)<\/script>/i)[1];
  const exposed=source.replace('      init: init,','      init: init, __palette:preferredPalette, __prefs:normalizeExperience,');
  const sandbox={window:{},document:{addEventListener(){}}};
  vm.createContext(sandbox);vm.runInContext(exposed,sandbox);
  const app=sandbox.App;
  assert.equal(app.__palette(app.__prefs(null),'dark'),'starlight');
  assert.equal(app.__palette(app.__prefs(null),'light'),'daylight');
  assert.equal(app.__palette(app.__prefs({palette:'midnight'}),'dark'),'midnight');
  assert.equal(app.__palette(app.__prefs({palette:'rose'}),'dark'),'rose');
  assert.equal(app.__palette(app.__prefs({palette:'invalid'}),'dark'),'starlight');
  console.log('[PASS] Black Starlight default, light default and saved palette overrides');
}
testDefaultPalette();
function testConsentBoundary() {
  let calls=[], snapshotReads=0;
  const sandbox={console:{warn(){}},AppUtils:{parseBoolean_:(v,d)=>v==null?d:String(v).toLowerCase()==='true'},PropertiesService:{getScriptProperties:()=>({getProperty:k=>k==='GEMINI_API_KEY'?'fake-key':null})},DataService:{buildAdvisorSnapshot_:()=>{snapshotReads++;return {livingStory:{memoryEcho:'PRIVATE_MEMORY',livingMomentText:'Private invitation'},celebrations:['PRIVATE_HEALTH'],gentleReminders:[]};},buildDomainSnapshot_:()=>({domain:{domainKey:'HEALTH',label:'PRIVATE_DOMAIN',factSummary:'PRIVATE_FACT',dynamicPrompt:'PRIVATE_PROMPT'}})},UrlFetchApp:{fetch:(url,opts)=>{calls.push(JSON.parse(opts.payload));return {getResponseCode:()=>200,getContentText:()=>JSON.stringify({candidates:[{content:{parts:[{text:'Listen with care.'}]}}]})};}}};
  vm.createContext(sandbox);vm.runInContext(read('src/AppConfig.gs')+read('src/AIAdvisor.gs'),sandbox);
  const ai=sandbox.AIAdvisor;
  assert.equal(ai.generateStoryBrief_({settings:{AI_ENABLED:'true'}}).aiAvailable,false);
  assert.equal(calls.length,0);
  const cfg={settings:{AI_ENABLED:'true',AI_EXTERNAL_PROCESSING_CONSENT:'true'}};
  assert.equal(ai.generateStoryBrief_(cfg).aiAvailable,true);
  ai.askStoryAdvisor_('How can I listen better?',[{text:'PRIVATE_HISTORY'}],cfg,'HOME');
  ai.askDomainInsight_('HEALTH',cfg);
  assert.equal(calls.length,3);
  assert.equal(snapshotReads,1,'Successful generic story and chat must not read the family snapshot');
  assert.ok(!JSON.stringify(calls).includes('PRIVATE_'),'Automatic private records must not leave the app');
  assert.equal(ai.generateStoryBrief_({settings:{...cfg.settings,HIDE_PERSONAL_DATA:'true'}}).aiAvailable,false);
  assert.equal(calls.length,3);
  console.log('[PASS] AI consent and outbound data boundary');
}
testConsentBoundary();
testGalaxyLifecycle();
testBackendContracts();
testFrontendContracts();
console.log('\nAll Growing Together v2.0 verification checks passed.');

function testConnectedUniverse(){
  const source=read('src/JavaScript.html').match(/<script[^>]*>([\s\S]*?)<\/script>/i)[1];
  const exposed=source.replace('      init: init,','      init: init, __prefs:normalizeExperience,__universe:universeBackground,__items:buildDiscoveryItems,__state:state,__home:renderDashboard,__memory:renderMemorySky,__orbit:renderOxygenOrbit,__week:weeklyReflectionModel,');
  const sandbox={window:{},document:{addEventListener(){}}};vm.createContext(sandbox);vm.runInContext(exposed,sandbox);
  const app=sandbox.App,s=app.__state;
  assert.equal(app.__prefs({}).floatingLumi,true);
  assert.equal(app.__prefs({floatingLumi:false}).floatingLumi,false);
  assert.equal(app.__prefs({}).universeMode,'rhythm');
  assert.equal(app.__prefs({background:'silent'}).universeMode,'manual');
  const rhythm=app.__prefs({});
  for(const [hour,background] of [[0,'galaxy'],[5,'fluid'],[8,'fireflies'],[12,'constellation'],[16,'aurora'],[20,'galaxy']])assert.equal(app.__universe(rhythm,hour,'2026-12-13'),background);
  const daily=app.__prefs({universeMode:'daily'});
  assert.equal(app.__universe(daily,1,'2026-12-13'),app.__universe(daily,23,'2026-12-13'));
  assert.notEqual(app.__universe(daily,1,'2026-12-13'),app.__universe(daily,1,'2026-12-14'));
  assert.equal(app.__universe(app.__prefs({universeMode:'manual',background:'silent'}),12,'2026-12-13'),'silent');
  assert.equal(app.__prefs({lumiIdentity:'invalid'}).lumiIdentity,'star');
  s.screens=[{key:'CARE',displayName:'Care'}];
  s.screenCache={CARE:{sections:[{sourceKey:'S',title:'Records',primaryHeader:'Title',fields:[{headerName:'Title',sensitive:false}],rows:[{Title:'Sample record'}]}]}};
  assert.ok(app.__items().some(x=>x.title==='Sample record'));
  s.privacyMode=true;assert.ok(!app.__items().some(x=>x.kind==='record'));
  assert.equal(app.__memory({entries:[{kind:'Memory',title:'Private'}]}),'');
  s.privacyMode=false;s.appearance=app.__prefs({homeWidgets:[]});
  assert.ok(app.__home({child:{},actionQueue:[{title:'Essential care'}]}).includes('Essential care'));
  assert.equal((app.__memory({entries:[{kind:'Memory',title:'One'},{kind:'Small Win',title:'Two'}]}).match(/gt-memory-node/g)||[]).length,1);
  assert.ok(app.__orbit([['a','*','Morning','One']],{done:['a']},'a').includes('data-done="true"'));
  assert.equal(app.__week('2026-12-13',{'2026-12-07':{q_0:'Good'},'2026-12-06':{q_0:'Old'}},[],{}).days,1);
  console.log('[PASS] Connected Universe preferences, local search privacy, essential care and real-data graphics');
}
testConnectedUniverse();

function testImmunisationAndLivingUpgrades(){
  // 1. Backend visit grouping, chronological sorting, and privacy masking
  const gsSandbox={console,Utilities:{formatDate:(d)=>d.toISOString().slice(0,10)}};
  vm.createContext(gsSandbox);
  vm.runInContext([read('src/Utilities.gs'),read('src/Security.gs'),read('src/AppConfig.gs'),read('src/DataService.gs')].join('\n'),gsSandbox);
  const unsortedRows=[
    {_rowIndex:19,'Vaccine Name':'DTwP 2','Age Stage':'10 Weeks','Offset (Days)':70,'🔒 Due Date':'2027-02-07','Done':false,'🔒 Status':'Upcoming','Type / Route':'Intramuscular (Injection)'},
    {_rowIndex:15,'Vaccine Name':'DTwP 1','Age Stage':'6 Weeks','Offset (Days)':42,'🔒 Due Date':'2026-12-01','Done':false,'🔒 Status':'Overdue','Type / Route':'Intramuscular (Injection)','Notes / Reminders':'6-in-1 visit'},
    {_rowIndex:16,'Vaccine Name':'Rotavirus - 1','Age Stage':'6 Weeks','Offset (Days)':42,'🔒 Due Date':'2026-12-01','Done':false,'🔒 Status':'Overdue','Type / Route':'Oral (Drops)'},
    {_rowIndex:12,'Vaccine Name':'BCG','Age Stage':'Birth','Offset (Days)':0,'🔒 Due Date':'2025-12-16','Given Date':'2025-12-16','Done':true,'🔒 Status':'Completed','Type / Route':'Intradermal (Injection)','Place & Doctor':'City Clinic'}
  ];
  const ov=gsSandbox.DataService.summarizeImmunisationRows_(unsortedRows,'Asia/Kolkata',false);
  assert.equal(ov.total,4);
  assert.equal(ov.done,1);
  assert.equal(ov.overdue,2);
  assert.equal(ov.upcoming,1);
  assert.ok(ov.nextVisit && ov.nextVisit.isOverdue,'Overdue visit surfaces first');
  assert.equal(ov.nextVisit.vaccines.length,2,'Co-due vaccines at 6 Weeks grouped together');
  assert.equal(ov.nextSummaryTitle,'DTwP 1 (+1 more)');
  assert.ok(ov.nextUpcomingVisit && ov.nextUpcomingVisit.ageStage==='10 Weeks','Next upcoming visit after overdue is 10 Weeks');
  const maskedOv=gsSandbox.DataService.summarizeImmunisationRows_(unsortedRows,'Asia/Kolkata',true);
  assert.equal(maskedOv.items[0].ageStage,'••••••');
  assert.equal(maskedOv.items[0].placeDoctor,'••••••');

  // 2. Frontend schedule rendering (>30 doses, no raw Done/Offset clutter, filter + privacy)
  const source=read('src/JavaScript.html').match(/<script[^>]*>([\s\S]*?)<\/script>/i)[1];
  const exposed=source.replace('      init: init,','      init: init, __state:state,__immCard:renderImmunisationScheduleCard,__constellation:renderJourneyConstellation,__atmo:computeFamilyAtmosphereState,');
  const sandbox={window:{},document:{addEventListener(){}}};vm.createContext(sandbox);vm.runInContext(exposed,sandbox);
  const app=sandbox.App,s=app.__state;
  const manyRows=Array.from({length:36},(_,i)=>({
    _rowIndex:12+i,
    'Vaccine Name':'Vaccine-'+(i+1),
    'Age Stage':'Stage-'+Math.floor(i/3),
    'Offset (Days)':i*14,
    '🔒 Due Date':'2027-01-10',
    'Done':i<3,
    '🔒 Status':i<3?'Completed':(i<6?'Overdue':'Upcoming'),
    'Type / Route':i%2?'Oral (Drops)':'Intramuscular (Injection)'
  }));
  const immSec={sourceKey:'IMMUNISATION_SCHEDULE',title:'Immunisation Schedule',writeMode:'UPDATE_ONLY',fields:[],rows:manyRows};
  const cardHtml=app.__immCard(immSec,null,'');
  assert.ok(cardHtml.includes('id="immunisation-schedule-card"'));
  assert.ok(cardHtml.includes('Needs Attention First'));
  assert.ok(cardHtml.includes('Vaccine-36'),'All >30 vaccines remain visible across stages');
  assert.ok(!cardHtml.includes('Offset (Days)'),'No raw offset column clutter');
  assert.ok(cardHtml.includes('💧 Oral (Drops)'));
  s.privacyMode=true;
  const maskedCard=app.__immCard(immSec,null,'');
  assert.ok(!maskedCard.includes('Stage-0'),'Privacy mode masks Age Stage');

  // 3. FINORA atmosphere + constellation path-isolation + YUTORI Natural Sky
  assert.equal(app.__atmo({}),'unknown','Privacy mode forces unknown atmosphere');
  s.privacyMode=false;s.hasInitialized=true;
  assert.equal(app.__atmo({proactiveAlerts:[{severity:'urgent'}]}),'attention');
  assert.equal(app.__atmo({proactiveAlerts:[{severity:'soon'}]}),'watch');
  assert.equal(app.__atmo({analytics:{immunisationOverview:{done:3,overdue:0}}}),'healthy');
  const constHtml=app.__constellation({
    nodes:[{id:'CARE',screenKey:'CARE',label:'Care',metric:'3/50',detail:'Next',tone:'sage',x:18,y:26},{id:'FUTURE',screenKey:'FUTURE',label:'Future',metric:'1/5',detail:'Plan',tone:'gold',x:80,y:76}],
    edges:[['PULSE','CARE'],['PULSE','FUTURE']]
  });
  assert.ok(constHtml.includes('data-node-id="CARE"')&&constHtml.includes('data-edge="PULSE|CARE"'));
  assert.ok(constHtml.includes('is-path-active')&&constHtml.includes('is-path-dimmed'));
  const gSandbox={window:{},document:{createElement:()=>({getContext:()=>null}),addEventListener(){},removeEventListener(){}}};
  vm.createContext(gSandbox);vm.runInContext(read('src/Galaxy.html').match(/<script[^>]*>([\s\S]*?)<\/script>/i)[1],gSandbox);
  assert.equal(gSandbox.GTGalaxy.normalizeBackground('natural'),'natural');
  console.log('[PASS] Clear Immunisation Schedule, FINORA atmosphere/constellation & YUTORI Natural Sky');
}
testImmunisationAndLivingUpgrades();

function testHybridSyncQuickCompleteAndFamilyRoles(){
  // 1. Superseded / Not in Mode / Conditional vaccines excluded from pending + formula-safe quickCompleteRecord_
  let updatedArgs = null;
  const mockRepo = {
    fetchSheetRows_: (name) => {
      if (name === 'Immunisation Schedule') {
        return {
          missing: false,
          headers: ['Done', 'Age Stage', '🔒 Due Date', 'Given Date', '🔒 Status', 'Vaccine Name', 'Opted Channel', 'Offset (Days)'],
          rows: [
            {_rowIndex:15,_formulaColumns:['Done','🔒 Due Date','🔒 Status'],'Done':true,'Age Stage':'6 Weeks','Offset (Days)':42,'🔒 Due Date':'2026-12-16','Given Date':'2026-12-16','🔒 Status':'Completed','Vaccine Name':'Pentavalent-1','Opted Channel':'Govt (Free)'},
            {_rowIndex:18,_formulaColumns:['Done','🔒 Due Date','🔒 Status'],'Done':false,'Age Stage':'6 Weeks','Offset (Days)':42,'🔒 Due Date':'2026-12-16','Given Date':'','🔒 Status':'Superseded','Vaccine Name':'DTwP-1 / DTaP-1 + IPV-1 + Hib-1','Opted Channel':'Alt (Skip)'},
            {_rowIndex:22,_formulaColumns:['Done','🔒 Due Date','🔒 Status'],'Done':false,'Age Stage':'10 Weeks','Offset (Days)':70,'🔒 Due Date':'2027-01-13','Given Date':'','🔒 Status':'Upcoming','Vaccine Name':'Pentavalent-2','Opted Channel':'Govt (Free)'},
            {_rowIndex:24,_formulaColumns:['Done','🔒 Due Date','🔒 Status'],'Done':false,'Age Stage':'10 Weeks','Offset (Days)':70,'🔒 Due Date':'2027-01-13','Given Date':'','🔒 Status':'Not in Mode','Vaccine Name':'DTwP-2','Opted Channel':'Alt (Skip)'}
          ]
        };
      }
      if (name === 'Growth & Checkups (0-5Y)') {
        return { missing: false, headers: ['Visit / Age Stage', '🔒 Target Date', 'Visit Date', 'Actual Weight (kg)'], rows: [{_rowIndex:15,'Visit / Age Stage':'10 Weeks','🔒 Target Date':'2027-01-13','Visit Date':'','Actual Weight (kg)':''}] };
      }
      if (name === 'MASTER TIMELINE') {
        return { missing: false, headers: ['Task / Milestone', '🔒 Due Date', '🔒 Status'], rows: [{_rowIndex:7,'Task / Milestone':'Open Sukanya Samriddhi Yojana (SSY)','🔒 Due Date':'2026-12-10','🔒 Status':'Overdue'}] };
      }
      if (name === 'DOCUMENTS & IDENTITY') {
        return { missing: false, headers: ['Document Name', 'Status'], rows: [{_rowIndex:5,'Document Name':'Official Birth Certificate','Status':'Verified'},{_rowIndex:9,'Document Name':'Baal Aadhaar (Blue Aadhaar)','Status':'Pending'}] };
      }
      return { missing: false, headers: [], rows: [] };
    },
    getCentralDob_: () => '2026-11-04',
    readRangeGrid_: () => [],
    updateRecord_: (sheet, hr, fr, rIdx, updates, editable) => {
      updatedArgs = { sheet, rIdx, updates, editable };
      return { rowIndex: rIdx, sheetName: sheet };
    }
  };
  const gsSandbox = {
    console,
    Utilities: { formatDate: (d) => d.toISOString().slice(0, 10) },
    SpreadsheetRepository: mockRepo
  };
  vm.createContext(gsSandbox);
  vm.runInContext([read('src/Utilities.gs'), read('src/Security.gs'), read('src/AppConfig.gs'), read('src/DataService.gs')].join('\n'), gsSandbox);

  const immRows = mockRepo.fetchSheetRows_('Immunisation Schedule').rows;
  const ov = gsSandbox.DataService.summarizeImmunisationRows_(immRows, 'Asia/Kolkata', false);
  assert.equal(ov.total, 2, 'Only active non-superseded vaccines counted in active schedule');
  assert.equal(ov.inactiveCount, 2, 'Superseded and Not in Mode counted as inactive');
  assert.equal(ov.nextVisit.ageStage, '10 Weeks', 'Superseded DTwP-1 must not block 10 Weeks visit');
  assert.equal(ov.nextSummaryTitle, 'Pentavalent-2');

  const cfg = {
    settings: { TIME_ZONE: 'Asia/Kolkata', HIDE_PERSONAL_DATA: 'false' },
    sources: [{ sourceKey: 'IMMUNISATION_SCHEDULE', sheetName: 'Immunisation Schedule', headerRow: 11, firstDataRow: 12, writeMode: 'CONTROLLED_UPDATE' }],
    fieldsBySource: { IMMUNISATION_SCHEDULE: { 'Done': { editable: true }, 'Given Date': { editable: true } } },
    domainInsights: []
  };
  const qcRes = gsSandbox.DataService.quickCompleteRecord_('IMMUNISATION_SCHEDULE', 22, cfg);
  assert.ok(updatedArgs && updatedArgs.updates['Given Date'], 'Given Date written in 1-tap complete');
  assert.equal(updatedArgs.updates['Done'], undefined, 'Formula-protected Done column must not be overwritten');
  assert.deepEqual(qcRes.previousValues, { 'Given Date': '' }, 'Previous values snapshot captured for Undo');

  gsSandbox.DataService.undoQuickCompleteBatch_([{ sourceKey: 'IMMUNISATION_SCHEDULE', rowIndex: 22, previousValues: qcRes.previousValues }], cfg);
  assert.equal(updatedArgs.updates['Given Date'], '', 'Undo restores previous empty Given Date without touching Done');

  const bundleCfg = Object.assign({}, cfg, {
    sources: [
      ...cfg.sources,
      { sourceKey: 'GROWTH_CHECKUPS', sheetName: 'Growth & Checkups (0-5Y)', headerRow: 11, firstDataRow: 12, writeMode: 'CONTROLLED_UPDATE' },
      { sourceKey: 'MASTER_TIMELINE', sheetName: 'MASTER TIMELINE', headerRow: 4, firstDataRow: 5 },
      { sourceKey: 'DOCUMENTS_IDENTITY', sheetName: 'DOCUMENTS & IDENTITY', headerRow: 4, firstDataRow: 5 }
    ]
  });
  const clinicRes = gsSandbox.DataService.saveClinicVisitBundle_({
    visitDate: '2027-01-13',
    vaccineRowIndices: [22],
    growthRowIndex: 15,
    weightKg: '5.4',
    heightCm: '58.2'
  }, bundleCfg);
  assert.equal(clinicRes.completedVaccines, 1, 'Clinic visit marks selected vaccine rows completed');
  assert.equal(clinicRes.growthUpdated, true, 'Clinic visit updates paired growth checkup row');

  const preds = gsSandbox.DataService.buildProactivePredictions_(bundleCfg, 'Asia/Kolkata', { totalMonths: 1 }, { actualStartDate: 'Not Started Yet', comfortablePush: 5000 }, false);
  assert.ok(preds.some(p => p.id === 'pred_bundle_visit' && p.growthRowIndex === 15), 'Bundled 10 Weeks vaccine + growth visit predicted with growthRowIndex');
  assert.ok(preds.some(p => p.id === 'pred_fin_best_date'), 'Best SSY deposit timing before 5th predicted');
  assert.ok(preds.some(p => p.id === 'pred_doc_chain'), 'Birth Certificate -> Baal Aadhaar sequence predicted');

  // 2. Context-aware Ask Lumi + Family Roles + Clinic Visit Modal + Visual Stepper + Jar SVG + Done Today + Partial Vaccine Edit
  const source = read('src/JavaScript.html').match(/<script[^>]*>([\s\S]*?)<\/script>/i)[1];
  const exposed = source.replace('      init: init,', '      init: init, __state:state,__askCtx:askLumiContextPrompt,__role:setFamilyRole,__greet:getPersonalGreeting,__prefs:normalizeExperience,__preds:renderProactivePredictionsCard,__jarSvg:renderVisualThumbsUpJar,__scannable:formatScannableTitle,__immCard:renderImmunisationScheduleCard,__skySignals:computeSkyDataSignals,__doneToday:renderCompletedTodayCard,__storyView:renderCompanionStoryView,');
  const mockEl = () => ({ innerHTML: '', textContent: '', value: '', dataset: {}, style: {}, setAttribute(){}, getAttribute(){ return ''; }, classList: { add(){}, remove(){}, toggle(){}, contains(){ return true; } }, querySelector: () => null, focus(){} });
  const feSandbox = { window: {}, document: { documentElement: mockEl(), body: mockEl(), addEventListener() {}, getElementById: mockEl, querySelector: () => null, querySelectorAll: () => [] } };
  vm.createContext(feSandbox);
  vm.runInContext(exposed, feSandbox);
  const app = feSandbox.App, s = app.__state;
  s.hasInitialized = true;
  s.proactiveAlerts = [{ itemTitle: 'Open Sukanya Samriddhi Yojana (SSY)', category: 'Milestone', dueText: 'Overdue', detail: 'Open before month-end', screenKey: 'FUTURE', sourceKey: 'MASTER_TIMELINE', rowIndex: 7 }];
  app.__askCtx(0);
  assert.equal(s.activeFocusItem.title, 'Open Sukanya Samriddhi Yojana (SSY)');
  app.__role('aunt_uncle', 'Babai');
  assert.equal(s.appearance.familyRole, 'aunt_uncle');
  assert.ok(app.__greet().includes('Babai'));
  assert.equal(app.__prefs({ familyRole: 'invalid' }).familyRole, 'parent');
  const predHtml = app.__preds({ proactivePredictions: preds });
  assert.ok(predHtml.includes('Smart Brief') && predHtml.includes('Combine 10 Weeks') && predHtml.includes('Log Visit'));
  assert.ok(app.__jarSvg(1, 3).includes('gt-jar-bob-star'), 'Thumbs-Up Jar renders animated star gems');
  const split = app.__scannable('Open SSY (Thu, 10 Dec 2026 (6 days ago))');
  assert.equal(split.main, 'Open SSY');
  assert.equal(split.due, 'Thu, 10 Dec 2026 (6 days ago)');
  const immCardHtml = app.__immCard(null, ov, '');
  assert.ok(immCardHtml.includes('gt-imm-stepper') && immCardHtml.includes('Clinic Visit'), 'Immunisation card renders visual stepper & Clinic Visit bundle trigger');
  const doneHtml = app.__doneToday([{ title: 'Pentavalent-1', category: 'Vaccine · 6 Weeks', screenKey: 'CARE' }]);
  assert.ok(doneHtml.includes('Done Today') && doneHtml.includes('Pentavalent-1'), 'Done Today card surfaces today workbook completions');
  s.aiStatus = { configured: false, enabled: false, hasApiKey: true };
  assert.ok(app.__storyView({}).includes('Activate Gemini AI Now'), 'Lumi surfaces 1-click consent activation when API key exists without consent');

  // Verify partial vaccine update leaves optional unfilled fields unblocked while keeping APPEND required checks strict
  const partialEditRes = gsSandbox.DataService.saveQuickEntry_('RECORD_VACCINE', { _rowIndex: 22, 'Opted Channel': 'Private (Paid)', 'Place & Doctor': 'City Clinic' }, Object.assign({}, cfg, {
    forms: [{ formKey: 'RECORD_VACCINE', sourceKey: 'IMMUNISATION_SCHEDULE', mode: 'UPDATE', requiredFieldKeys: ['vaccine_name', 'vaccine_given_date'] }],
    fieldsBySource: { IMMUNISATION_SCHEDULE: { 'Opted Channel': { editable: true, fieldKey: 'opted_channel' }, 'Given Date': { editable: true, fieldKey: 'vaccine_given_date', required: true } } }
  }));
  assert.equal(partialEditRes.sheetName, 'Immunisation Schedule', 'Partial UPDATE allows editing details even before Given Date is entered');

  // Verify universal CONTROLLED_UPDATE editor updates/reopens completed records while blocking formula & READ_ONLY sources
  const genericEditRes = gsSandbox.DataService.updateSourceRecord_('IMMUNISATION_SCHEDULE', 22, { 'Given Date': '', 'Notes': 'Rescheduled by parent' }, Object.assign({}, cfg, {
    sources: [{ sourceKey: 'IMMUNISATION_SCHEDULE', sheetName: 'Immunisation Schedule', headerRow: 11, firstDataRow: 12, primaryHeader: 'Vaccine Name', writeMode: 'CONTROLLED_UPDATE' }]
  }));
  assert.equal(genericEditRes.sheetName, 'Immunisation Schedule');
  assert.equal(updatedArgs.updates['Given Date'], '', 'Reopen clears completion date safely');
  assert.ok(app.__jarSvg(2, 6).includes('gtJarAuraGrad') && app.__jarSvg(2, 6).includes('gt-jar-bob-star'), 'Dazzling Star Jar renders liquid aura and animated stars');

  // 3. Data-driven GTGalaxy celebrate hook
  const galaxySandbox = {};
  vm.createContext(galaxySandbox);
  vm.runInContext(read('src/Galaxy.html').match(/<script[^>]*>([\s\S]*?)<\/script>/i)[1], galaxySandbox);
  const noopCanvas = { width: 1, height: 1, getContext: () => null };
  const ctrl = galaxySandbox.GTGalaxy.create(noopCanvas, () => ({ background: 'planetary', progressRatio: 0.6, urgentCount: 1 }), { document: {} });
  assert.equal(typeof ctrl.celebrate, 'function', 'GTGalaxy exposes celebrate() burst trigger');
  ctrl.celebrate();

  console.log('[PASS] Hybrid vaccine sync, 1-tap undo, clinic visit bundle, visual stepper/jar, data-driven Galaxy & family roles');
}
testHybridSyncQuickCompleteAndFamilyRoles();

function testOneFamilyHomeLogDrawerAndPulse() {
  const js = read('src/JavaScript.html');
  assert.ok(js.includes('function readConfiguredWorldLinks()'), 'World links helper must exist');
  assert.ok(js.includes('function isChildSafeForm(f)'), 'Child-safe form filter must exist');
  assert.ok(js.includes('function openLifeThreadsFromMenu()'), 'Life Threads menu shortcut must exist');
  assert.ok(js.includes('openLifeThreadsFromMenu: openLifeThreadsFromMenu'), 'App must export openLifeThreadsFromMenu');
  assert.ok(js.includes("if (currentFamilyRole().key === 'child') return {};"), 'Child view must never read external world links');
  assert.ok(js.includes("host.worldDestination('yutori', 'today')"), 'Use the shared HTTPS destination validator for Today');
  assert.ok(js.includes("host.worldDestination('finora', 'review')"), 'Only send the review intent to FINORA');
  assert.ok(js.includes('All family logs ('), 'Unified + Log drawer must group all configured forms across tabs');
  assert.ok(js.includes('One Family Home'), 'Adult + Log drawer must show One Family Home section');
  assert.ok(js.includes('if (!isChild) {'), 'External links & sheet shortcut must be gated to non-child view');

  // Verify worldPulse_ isolation in Security.gs
  let published = null;
  let activeEmail = 'owner@example.test';
  const secSandbox = {
    console: { warn: () => {} },
    Session: { getActiveUser: () => ({ getEmail: () => activeEmail }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => k === 'WORLD_SYNC_EMAIL' ? 'owner@example.test' : '' }) },
    UniverseSky: { publishPulse: (w, p) => { published = { w, p }; } }
  };
  vm.createContext(secSandbox);
  vm.runInContext(read('src/Security.gs'), secSandbox);
  assert.equal(secSandbox.worldPulse_('family', () => ({ careDueSoon: true })), true);
  assert.equal(published.w, 'family');
  assert.equal(published.p.careDueSoon, true);
  published = null;
  activeEmail = 'other@example.test';
  assert.equal(secSandbox.worldPulse_('family', () => ({ careDueSoon: true })), false);
  assert.equal(published, null);
  secSandbox.UniverseSky = undefined;
  activeEmail = 'owner@example.test';
  assert.equal(secSandbox.worldPulse_('family', () => ({ careDueSoon: true })), false);

  // Verify DataService.gs uses immOverdue / immSummary (never undeclared immOv)
  assert.ok(!read('src/DataService.gs').includes('immOv '), 'DataService.gs must not reference undeclared immOv');

  // Verify allowlisted deep-link intent routing + synced Rewind timeline in Index.html
  assert.ok(js.includes('function resolveInitialIntent(screens)'), 'Intent router must exist');
  assert.ok(js.includes("role.key === 'child'") && js.includes("memories: 'JOURNAL'"), 'Intent router must stay child-safe');
  const idxHtml = read('src/Index.html');
  assert.ok(idxHtml.includes('id="timeline"') && idxHtml.includes('Rewind your year'), 'Synced universe must include Rewind multi-world timeline');
  console.log('[PASS] One Family Home unified +Log drawer, child-safe form gating & owner-only worldPulse_');
}
testOneFamilyHomeLogDrawerAndPulse();
