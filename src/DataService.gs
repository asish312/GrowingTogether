/**
 * Growing Together — Config-Driven Data Aggregation, Journey Constellation,
 * Stage 1 Living Companion Context, Vedic Quotes & Write Service
 */

var DataService = (function() {

  var VEDIC_BASE_URL = 'https://vedicscriptures.github.io/';
  var VEDIC_ENDPOINT = 'slok';
  var MINDFUL_VERSES = [
    [2, 47], [2, 48], [2, 50], [2, 70], [3, 19],
    [6, 5], [6, 26], [6, 35], [12, 13], [12, 15],
    [13, 8], [16, 1], [17, 15], [18, 66]
  ];

  var FALLBACK_VERSES = [
    {
      reference: 'Bhagavad Gita 2.47',
      slok: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
      transliteration: 'karmaṇy-evādhikāras te mā phaleṣu kadācana |\nmā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi ||',
      translation: 'You have a right to your dedicated actions alone, never to their fruits. Let not the reward be your motive, nor allow yourself to be attached to inaction.'
    },
    {
      reference: 'Bhagavad Gita 2.48',
      slok: 'योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय।\nसिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥',
      transliteration: 'yoga-sthaḥ kuru karmāṇi saṅgaṁ tyaktvā dhanañjaya |\nsiddhy-asiddhyoḥ samo bhūtvā samatvaṁ yoga ucyate ||',
      translation: 'Steadfast in equanimity, perform your duties without attachment, remaining balanced in both success and setback. This evenness of mind is true yoga.'
    },
    {
      reference: 'Bhagavad Gita 2.50',
      slok: 'बुद्धियुक्तो जहातीह उभे सुकृतदुष्कृते।\nतस्माद्योगाय युज्यस्व योगः कर्मसु कौशलम्॥',
      transliteration: 'buddhi-yukto jahātīha ubhe sukṛta-duṣkṛte |\ntasmād yogāya yujyasva yogaḥ karmasu kauśalam ||',
      translation: 'Endowed with clear wisdom, one rises above worry over outcomes. Commit yourself to mindful action — excellence and care in action is yoga.'
    },
    {
      reference: 'Bhagavad Gita 2.70',
      slok: 'आपूर्यमाणमचलप्रतिष्ठं समुद्रमापः प्रविशन्ति यद्वत्।\nतद्वत्कामा यं प्रविशन्ति सर्वे स शान्तिमाप्नोति न कामकामी॥',
      transliteration: 'āpūryamāṇam acala-pratiṣṭhaṁ samudram āpaḥ praviśanti yadvat |\ntadvat kāmā yaṁ praviśanti sarve sa śāntim āpnoti na kāma-kāmī ||',
      translation: 'Just as rivers flow into the ever-full, unmoving ocean without disturbing its stillness, one who remains centered amidst changing demands finds lasting peace.'
    },
    {
      reference: 'Bhagavad Gita 3.19',
      slok: 'तस्मादसक्तः सततं कार्यं कर्म समाचर।\nअसक्तो ह्याचरन्कर्म परमाप्नोति पूरुषः॥',
      transliteration: 'tasmād asaktaḥ satataṁ kāryaṁ karma samācara |\nasakto hy ācaran karma param āpnoti pūruṣaḥ ||',
      translation: 'Therefore, steadily carry out the work that needs to be done with calm detachment and care; steady, selfless action leads to true fulfillment.'
    },
    {
      reference: 'Bhagavad Gita 6.5',
      slok: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥',
      transliteration: 'uddhared ātmanātmānaṁ nātmānam avasādayet |\nātmaiva hy ātmano bandhur ātmaiva ripur ātmanaḥ ||',
      translation: 'Lift yourself up by your own steady mind; never let self-doubt weigh you down. Your own mind is your truest friend when guided with kindness.'
    },
    {
      reference: 'Bhagavad Gita 6.26',
      slok: 'यतो यतो निश्चलति मनश्चञ्चलमस्थिरम्।\nततस्ततो नियम्यैतदात्मन्येव वशं नयेत्॥',
      transliteration: 'yato yato niścalati manaś cañcalam asthiram |\ntatas tato niyamyaitad ātmany eva vaśaṁ nayet ||',
      translation: 'Whenever the restless mind wanders away from what matters, gently guide it back to center without frustration.'
    },
    {
      reference: 'Bhagavad Gita 6.35',
      slok: 'असंशयं महाबाहो मनो दुर्निग्रहं चलम्।\nअभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते॥',
      transliteration: 'asaṁśayaṁ mahā-bāho mano durnigrahaṁ calam |\nabhyāsena tu kaunteya vairāgyeṇa ca gṛhyate ||',
      translation: 'Undoubtedly the mind is restless and hard to steady, yet through patient daily practice and calm perspective, it becomes peaceful and focused.'
    },
    {
      reference: 'Bhagavad Gita 12.13',
      slok: 'अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च।\nनिर्ममो निरहङ्कारः समदुःखसुखः क्षमी॥',
      transliteration: 'adveṣṭā sarva-bhūtānāṁ maitraḥ karuṇa eva ca |\nnirmamo nirahaṅkāraḥ sama-duḥkha-sukhaḥ kṣamī ||',
      translation: 'Free from ill-will, friendly and compassionate toward all, humble, steady in joy and difficulty, and forgiving — such a spirit brings warmth to every home.'
    },
    {
      reference: 'Bhagavad Gita 12.15',
      slok: 'यस्मान्नोद्विजते लोको लोकान्नोद्विजते च यः।\nहर्षामर्षभयोद्वेगैर्मुक्तो यः स च मे प्रियः॥',
      transliteration: 'yasmān nodvijate loko lokān nodvijate ca yaḥ |\nharṣāmarṣa-bhayodvegair mukto yaḥ sa ca me priyaḥ ||',
      translation: 'One who brings no agitation to others and is not easily shaken by anxiety, envy, or fear walks through life with quiet grace.'
    },
    {
      reference: 'Bhagavad Gita 13.8',
      slok: 'अमानित्वमदम्भि त्वमहिंसा क्षान्तिरार्जवम्।\nआचार्योपासनं शौचं स्थैर्यमात्मविनिग्रहः॥',
      transliteration: 'amānitvam adambhitvam ahiṁsā kṣāntir ārjavam |\nācāryopāsanaṁ śaucaṁ sthairyam ātma-vinigrahaḥ ||',
      translation: 'Humility, sincerity, gentleness, patience, honesty, lifelong learning, cleanliness, steadiness, and self-mastery — these are the roots of wisdom.'
    },
    {
      reference: 'Bhagavad Gita 16.1',
      slok: 'अभयं सत्त्वसंशुद्धिर्ज्ञानयोगव्यवस्थितिः।\nदानं दमश्च यज्ञश्च स्वाध्यायस्तप आर्जवम्॥',
      transliteration: 'abhayaṁ sattva-saṁśuddhir jñāna-yoga-vyavasthitiḥ |\ndānaṁ damaś ca yajñaś ca svādhyāyas tapa ārjavam ||',
      translation: 'Fearlessness, purity of heart, dedication to learning, generosity, self-restraint, daily reflection, and straightforwardness shape a noble life.'
    },
    {
      reference: 'Bhagavad Gita 17.15',
      slok: 'अनुद्वेगकरं वाक्यं सत्यं प्रियहितं च यत्।\nस्वाध्यायाभ्यसनं चैव वाङ्मयं तप उच्यते॥',
      transliteration: 'anudvega-karaṁ vākyaṁ satyaṁ priya-hitaṁ ca yat |\nsvādhyāyābhyasanaṁ caiva vāṅ-mayaṁ tapa ucyate ||',
      translation: 'Speech that causes no distress, that is truthful, kind, and genuinely helpful, along with thoughtful daily study — this is the discipline of words.'
    },
    {
      reference: 'Bhagavad Gita 18.66',
      slok: 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।\nअहं त्वां सर्वपापेभ्यो मोक्षयिष्यमि मा शुचः॥',
      transliteration: 'sarva-dharmān parityajya mām ekaṁ śaraṇaṁ vraja |\naham tvāṁ sarva-pāpebhyo mokṣayiṣyāmi mā śucaḥ ||',
      translation: 'Let go of overwhelming worry and step forward with trust and steadiness; do not dwell in anxiety or guilt.'
    }
  ];

  var FAMILY_RULES = familyPrinciples_().map(function(p){ return p.action; });

  var DAILY_REFLECTION_PROMPTS = [
    'What did my child choose?',
    'What did I learn by watching quietly?',
    'Which attempt did I notice?',
    'When did we make time for play?',
    'What felt hard and what helped?',
    'Is there anything I want to repair?',
    'What moment would we like to remember?'
  ];

  var EMPTY_BOX_PROMPTS = [
    'Express genuine appreciation today instead of assuming your partner already knows.',
    'Put one small act of thoughtful support into the Empty Box before asking for anything out.',
    'Protect 15 unhurried minutes tonight for conversation, gratitude, or shared laughter.',
    'Notice one quiet thing your partner carried this week and thank them specifically.'
  ];

  var THUMBS_UP_QUICK_WINS = [
    { label: 'Restarted after losing momentum', tag: 'Recovery Win' },
    { label: 'Focused uninterrupted on a priority', tag: 'Deep Focus' },
    { label: 'Finished an open commitment', tag: 'Closure' },
    { label: 'Shared a calm, present family moment', tag: 'Empty Box' },
    { label: 'Captured a memory before the day passed', tag: 'Memory' }
  ];

  function getFallbackVedicQuote_(forceRandom) {
    if (forceRandom) {
      return FALLBACK_VERSES[Math.floor(Math.random() * FALLBACK_VERSES.length)];
    }
    var now = new Date();
    var start = new Date(now.getFullYear(), 0, 0);
    var dayOfYear = Math.floor((now - start) / 86400000);
    return FALLBACK_VERSES[dayOfYear % FALLBACK_VERSES.length];
  }

  function resolveQuoteEndpoint_(config, forceRandom) {
    if (forceRandom) {
      var randPair = MINDFUL_VERSES[Math.floor(Math.random() * MINDFUL_VERSES.length)];
      return VEDIC_ENDPOINT + '/' + randPair[0] + '/' + randPair[1] + '/';
    }

    var raw = (config && config.settings && config.settings.DAILY_QUOTE_ENDPOINT)
      ? String(config.settings.DAILY_QUOTE_ENDPOINT).trim()
      : VEDIC_ENDPOINT;
    var cleaned = raw.replace(/^\/+/, '');
    if (!cleaned || cleaned === VEDIC_ENDPOINT || cleaned === VEDIC_ENDPOINT + '/') {
      var now = new Date();
      var start = new Date(now.getFullYear(), 0, 0);
      var dayOfYear = Math.floor((now - start) / 86400000);
      var pair = MINDFUL_VERSES[dayOfYear % MINDFUL_VERSES.length];
      return VEDIC_ENDPOINT + '/' + pair[0] + '/' + pair[1] + '/';
    }
    if (cleaned.toLowerCase() === 'random') {
      var randomPair = MINDFUL_VERSES[Math.floor(Math.random() * MINDFUL_VERSES.length)];
      return VEDIC_ENDPOINT + '/' + randomPair[0] + '/' + randomPair[1] + '/';
    }
    if (cleaned.indexOf('|') !== -1) {
      var options = cleaned.split('|').map(function(item) {
        return item.trim().replace(/^\/+/, '');
      }).filter(Boolean);
      if (options.length > 0) {
        var today = new Date();
        var yearStart = new Date(today.getFullYear(), 0, 0);
        var doy = Math.floor((today - yearStart) / 86400000);
        return options[doy % options.length];
      }
    }
    return cleaned;
  }

  function fetchDailyVedicQuote_(config, forceRandom) {
    var timeZone = (config && config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata';
    var todayIso = AppUtils.formatIsoDate_(new Date(), timeZone) || 'today';
    var resolvedEndpoint = resolveQuoteEndpoint_(config, forceRandom);
    var cacheKey = ('vedic_daily_quote_' + todayIso + '_' + resolvedEndpoint).slice(0, 120);

    var cache = typeof CacheService !== 'undefined' ? CacheService.getScriptCache() : null;
    if (!forceRandom && cache) {
      var cached = cache.get(cacheKey);
      if (cached) {
        try { return JSON.parse(cached); } catch (e) {}
      }
    }

    if (typeof UrlFetchApp === 'undefined') {
      return getFallbackVedicQuote_(forceRandom);
    }

    var url = VEDIC_BASE_URL + resolvedEndpoint;

    try {
      var response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
      var code = response.getResponseCode();
      if (code !== 200) {
        console.warn('Vedic quote API returned status ' + code);
        return getFallbackVedicQuote_(forceRandom);
      }

      var data = JSON.parse(response.getContentText());
      var translation = '';
      if (data.tej && data.tej.et) translation = data.tej.et;
      else if (data.siva && data.siva.et) translation = data.siva.et;
      else if (data.purohit && data.purohit.et) translation = data.purohit.et;
      else if (data.adi && data.adi.et) translation = data.adi.et;
      else if (data.gambir && data.gambir.et) translation = data.gambir.et;

      var quoteObj = {
        reference: 'Bhagavad Gita ' + (data.chapter || 1) + '.' + (data.verse || 1),
        slok: String(data.slok || '').trim(),
        transliteration: String(data.transliteration || '').trim(),
        translation: String(translation || '').trim()
      };

      if (!quoteObj.slok || !quoteObj.translation) {
        return getFallbackVedicQuote_(forceRandom);
      }

      if (cache) cache.put(cacheKey, JSON.stringify(quoteObj), 21600);
      return quoteObj;
    } catch (err) {
      console.warn('Failed to fetch Vedic quote: ' + err.message);
      return getFallbackVedicQuote_(forceRandom);
    }
  }

  var ROADMAP_SCREEN_DEF = {
    key: 'ROADMAP',
    displayName: 'Roadmap',
    iconKey: 'roadmap',
    enabled: true,
    displayOrder: 6,
    layoutType: 'ROADMAP',
    description: 'Story-driven interactive timeline from Birth through Age 21'
  };

  function getScreensWithRoadmap_(config) {
    var list = (config && config.screens ? config.screens : []).slice();
    var hasRoadmap = list.some(function(s) { return String(s.key || '').toUpperCase() === 'ROADMAP'; });
    if (!hasRoadmap) list.push(ROADMAP_SCREEN_DEF);
    return list;
  }

  function fetchAllScreensPayload_(config, excludeScreenKey) {
    var results = {};
    var excludeUpper = excludeScreenKey ? String(excludeScreenKey).toUpperCase() : '';
    getScreensWithRoadmap_(config).forEach(function(scr) {
      var keyUpper = String(scr.key || '').toUpperCase();
      if (keyUpper && keyUpper !== excludeUpper) {
        results[scr.key] = fetchScreenPayload_(scr.key, config);
      }
    });
    return results;
  }

  function buildChildPayload_(config, hidePersonalData) {
    var timeZone = (config && config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata';
    var dobIso = SpreadsheetRepository.getCentralDob_(config.settings);
    var ageInfo = AppUtils.calculateAgeDetail_(dobIso, timeZone);

    if (hidePersonalData) {
      return {
        dob: dobIso ? '••••-••-••' : '',
        ageFormatted: '••••',
        togetherText: 'Age & DOB hidden',
        totalMonths: null,
        hidden: true
      };
    }

    return {
      dob: dobIso,
      ageFormatted: ageInfo.formatted,
      togetherText: ageInfo.togetherText,
      totalMonths: ageInfo.totalMonths,
      hidden: false
    };
  }

  function isExcludedSource_(src, upperKey) {
    var sName = String(src.sheetName || '').toUpperCase();
    if (upperKey === 'HOME' && (sName === 'SETUP & MASTER DATA' || sName === 'LIFE DASHBOARD')) return true;
    return false;
  }

  function parseRangeBand_(raw) {
    var txt = String(raw || '').trim();
    if (!txt) return null;
    var m = txt.match(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/);
    if (!m) return null;
    var min = parseFloat(m[1]);
    var max = parseFloat(m[2]);
    if (isNaN(min) || isNaN(max)) return null;
    return {
      min: min,
      max: max,
      mid: Number(((min + max) / 2).toFixed(1)),
      text: txt
    };
  }

  function fetchScreenPayload_(screenKey, config) {
    var upperKey = String(screenKey || 'HOME').toUpperCase();
    var hidePersonalData = AppUtils.parseBoolean_(config.settings.HIDE_PERSONAL_DATA, false);
    var childPayload = buildChildPayload_(config, hidePersonalData);

    if (upperKey === 'ROADMAP') {
      return buildRoadmapPayload_(ROADMAP_SCREEN_DEF, config, childPayload);
    }

    var screenDef = config.screens.filter(function(s) { return s.key.toUpperCase() === upperKey; })[0];
    if (!screenDef) {
      throw new Error('Screen "' + screenKey + '" is not enabled in APP CONFIG.');
    }

    if (upperKey === 'HOME' || screenDef.layoutType === 'DASHBOARD') {
      return buildDashboardPayload_(screenDef, config, childPayload);
    }

    var screenSources = config.sources.filter(function(src) {
      return src.screenKey.toUpperCase() === upperKey && !isExcludedSource_(src, upperKey);
    });

    var sections = screenSources.map(function(src) {
      return loadSourceSection_(src, config, hidePersonalData);
    });

    var analytics = buildScreenAnalytics_(upperKey, sections, config);
    var charts = buildChartsForScreen_(upperKey, sections, config);
    var littleWins = computeLittleWins_(config);
    var domainInsights = buildDomainInsightsForScreen_(upperKey, sections, config);
    var storyChronicle = upperKey === 'JOURNAL' ? buildStoryChronicle_(sections, childPayload) : null;
    var ageFocusStream = upperKey === 'EXPLORE' ? buildAgeFocusStream_(sections, childPayload) : null;

    return {
      screen: screenDef,
      child: childPayload,
      sections: sections,
      analytics: analytics,
      charts: charts,
      domainInsights: domainInsights,
      storyChronicle: storyChronicle,
      ageFocusStream: ageFocusStream,
      littleWins: upperKey === 'JOURNAL' ? littleWins : null,
      forms: config.forms.filter(function(f) { return f.screenKey.toUpperCase() === upperKey; })
    };
  }

  function buildDashboardPayload_(screenDef, config, childPayload) {
    var hidePersonalData = AppUtils.parseBoolean_(config.settings.HIDE_PERSONAL_DATA, false);
    var timeZone = (config && config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata';
    var homeSources = config.sources.filter(function(src) {
      return src.screenKey.toUpperCase() === 'HOME' && !isExcludedSource_(src, 'HOME');
    });

    var sections = homeSources.map(function(src) {
      return loadSourceSection_(src, config, hidePersonalData);
    });

    var highlights = [];
    var kpis = [];

    var immDone = 0;
    var immTotal = 0;
    var immOverdue = 0;
    var nextVaccineName = '';
    var nextVaccineDate = '';

    var careImmunSrc = findSource_(config, 'IMMUNISATION_SCHEDULE');
    if (careImmunSrc) {
      var imm = SpreadsheetRepository.fetchSheetRows_(careImmunSrc.sheetName, careImmunSrc.headerRow, careImmunSrc.firstDataRow);
      var immSummary = summarizeImmunisationRows_(imm.rows, timeZone, hidePersonalData);
      immTotal = immSummary.total;
      immDone = immSummary.done;
      immOverdue = immSummary.overdue;
      nextVaccineName = immSummary.nextSummaryTitle;
      nextVaccineDate = immSummary.nextVisit ? immSummary.nextVisit.dueDateReadable : '';
      kpis.push({
        emoji: '💉',
        label: 'Vaccines Done',
        value: immDone + ' / ' + immTotal,
        sub: immTotal > 0 ? Math.round((immDone / immTotal) * 100) + '% complete' : 'Schedule ready',
        screenKey: 'CARE',
        tone: 'coral'
      });
    }

    var tlDone = 0;
    var tlTotal = 0;
    var tlOverdue = 0;
    var nextTimelineTask = '';

    var timelineSrc = findSource_(config, 'MASTER_TIMELINE');
    if (timelineSrc) {
      var tl = SpreadsheetRepository.fetchSheetRows_(timelineSrc.sheetName, timelineSrc.headerRow, timelineSrc.firstDataRow);
      tlTotal = tl.rows.length;
      tlDone = tl.rows.filter(function(r) { return String(r['🔒 Status'] || r.Status || '').toLowerCase() === 'done'; }).length;
      tlOverdue = tl.rows.filter(function(r) { return String(r['🔒 Status'] || r.Status || '').toLowerCase() === 'overdue'; }).length;
      var nextTlRow = tl.rows.filter(function(r) {
        var st = String(r['🔒 Status'] || r.Status || '').toLowerCase();
        return st === 'overdue' || st === 'due soon' || st === 'upcoming';
      })[0];
      if (nextTlRow) nextTimelineTask = String(nextTlRow['Task / Milestone'] || '').trim();

      kpis.push({
        emoji: '🗓️',
        label: 'Milestones Done',
        value: tlDone + ' / ' + tlTotal,
        sub: tlOverdue > 0 ? tlOverdue + ' waiting for closure' : 'On track',
        screenKey: 'FUTURE',
        tone: 'gold'
      });
    }

    var corpus21Formatted = '-';
    var finProjSrc = findSource_(config, 'FINANCIAL_PROJECTIONS');
    if (finProjSrc) {
      var fp = SpreadsheetRepository.fetchSheetRows_(finProjSrc.sheetName, finProjSrc.headerRow, finProjSrc.firstDataRow, 10);
      var combinedRow = fp.rows.filter(function(r) { return String(r['Projection Scenario / Metric'] || '').indexOf('Combined Portfolio') !== -1; })[0];
      if (combinedRow) {
        var c21 = Number(combinedRow['Est. Corpus @ Age 21']);
        corpus21Formatted = isNaN(c21) ? '-' : formatCurrency_(c21, config.settings);
        kpis.push({
          emoji: '🌱',
          label: 'Est. @ Age 21',
          value: corpus21Formatted,
          sub: 'Illustrative Estimate',
          screenKey: 'FUTURE',
          tone: 'sage'
        });
      }
    }

    var memCount = 0;
    var recentMemories = [];
    var memSrc = findSource_(config, 'MEMORIES_MILESTONES');
    var mem = memSrc ? SpreadsheetRepository.fetchSheetRows_(memSrc.sheetName, memSrc.headerRow, memSrc.firstDataRow) : null;
    if (!hidePersonalData && typeof worldSync_ === 'function') {
      worldSync_('memory', function() {
        var dates = [];
        if (memSrc) {
          dates = mem.rows.filter(function(row) {
            return String(row['Milestone / Experience'] || '').trim() && row.Date;
          }).map(function(row) {
            return row.Date instanceof Date ? Utilities.formatDate(row.Date, timeZone, 'yyyy-MM-dd') : String(row.Date).slice(0,10);
          });
        }
        var journal = sharedMemoryDates_(timeZone);
        return memSrc || journal ? dates.concat(journal || []) : null;
      });
    }
    if (!hidePersonalData && typeof worldPulse_ === 'function') {
      worldPulse_('family', function() {
        var overdue = immOverdue > 0;
        var dueSoon = Boolean(immSummary && immSummary.nextVisit && immSummary.nextVisit.isDueSoon);
        return { careDueSoon: overdue || dueSoon };
      });
    }
    if (memSrc) {
      memCount = mem.rows.length;
      recentMemories = mem.rows.slice(-5).reverse().map(function(r) {
        return {
          date: r.Date || '',
          category: r.Category || 'Moment',
          title: r['Milestone / Experience'] || '',
          note: r["Child's Words / What Happened"] || ''
        };
      });
      kpis.push({
        emoji: '📸',
        label: 'Memories Saved',
        value: String(memCount),
        sub: 'Family Journal',
        screenKey: 'JOURNAL',
        tone: 'lavender'
      });
    }

    var screenRecordCounts = {};
    config.screens.forEach(function(scr) {
      if (scr.key === 'HOME') return;
      var scrSources = config.sources.filter(function(s) {
        return s.screenKey === scr.key && !isExcludedSource_(s, scr.key);
      });
      var totalForScreen = 0;
      var firstTitle = '';
      scrSources.forEach(function(s, idx) {
        var loaded = SpreadsheetRepository.fetchSheetRows_(s.sheetName, s.headerRow, s.firstDataRow);
        totalForScreen += loaded.rows.length;
        if (idx === 0) firstTitle = s.sheetName;
      });
      screenRecordCounts[scr.key] = totalForScreen;
      if (totalForScreen > 0) {
        highlights.push({
          screenKey: scr.key,
          screenName: scr.displayName,
          iconKey: scr.iconKey,
          sourceTitle: scr.description || firstTitle,
          totalRecords: totalForScreen
        });
      }
    });

    var littleWins = computeLittleWins_(config);

    var journeyConstellation = {
      center: {
        id: 'PULSE',
        label: childPayload.hidden ? 'Family Journey' : (childPayload.ageFormatted || 'Growing Together'),
        sub: childPayload.togetherText || 'Every small moment matters'
      },
      nodes: [
        {
          id: 'CARE',
          screenKey: 'CARE',
          label: 'Care & Growth',
          metric: immDone + '/' + immTotal + ' doses',
          detail: nextVaccineName ? ('Next: ' + nextVaccineName + (nextVaccineDate ? ' · ' + nextVaccineDate : '')) : 'All scheduled doses tracked',
          tone: immOverdue > 0 ? 'coral' : 'sage',
          x: 18,
          y: 26
        },
        {
          id: 'EXPLORE',
          screenKey: 'EXPLORE',
          label: 'Explore & Skills',
          metric: (screenRecordCounts.EXPLORE || 0) + ' pathways',
          detail: 'Zero-pressure curiosity, life skills, digital & mindful habits',
          tone: 'lavender',
          x: 82,
          y: 24
        },
        {
          id: 'FUTURE',
          screenKey: 'FUTURE',
          label: 'Future & Horizon',
          metric: corpus21Formatted !== '-' ? corpus21Formatted : (tlDone + '/' + tlTotal + ' milestones'),
          detail: nextTimelineTask ? ('Next closure: ' + nextTimelineTask) : (tlDone + ' of ' + tlTotal + ' milestones closed'),
          tone: 'gold',
          x: 80,
          y: 76
        },
        {
          id: 'JOURNAL',
          screenKey: 'JOURNAL',
          label: 'Journal & Wins',
          metric: memCount + ' memories · ' + (littleWins.momentsCaptured || 0) + ' jar wins',
          detail: 'Memories, capabilities & Thumbs-Up Jar moments',
          tone: 'coral',
          x: 20,
          y: 78
        }
      ],
      edges: [
        ['PULSE', 'CARE'],
        ['PULSE', 'EXPLORE'],
        ['PULSE', 'FUTURE'],
        ['PULSE', 'JOURNAL'],
        ['CARE', 'JOURNAL'],
        ['EXPLORE', 'FUTURE']
      ]
    };

    var companion = buildCompanionContext_(config, {
      child: childPayload,
      immDone: immDone,
      immTotal: immTotal,
      immOverdue: immOverdue,
      nextVaccineName: nextVaccineName,
      nextVaccineDate: nextVaccineDate,
      tlDone: tlDone,
      tlTotal: tlTotal,
      tlOverdue: tlOverdue,
      nextTimelineTask: nextTimelineTask,
      memCount: memCount,
      corpus21Formatted: corpus21Formatted,
      littleWins: littleWins
    });

    var actionQueue = buildActionQueue_(config, timeZone);
    var domainInsights = buildDomainInsightsForScreen_('HOME', sections, config);
    var finReality = buildFinancialReality_(config, sections);
    var livingStory = buildLivingStory_(config, childPayload, {
      immDone: immDone,
      immTotal: immTotal,
      tlDone: tlDone,
      tlTotal: tlTotal,
      tlOverdue: tlOverdue,
      nextTimelineTask: nextTimelineTask,
      corpus21Formatted: corpus21Formatted,
      littleWins: littleWins,
      memCount: memCount
    }, recentMemories, companion.sharedLog || []);
    var proactiveAlerts = buildProactiveAlerts_(config, timeZone, actionQueue, finReality, {
      immDone: immDone,
      immTotal: immTotal,
      tlOverdue: tlOverdue,
      memCount: memCount
    });
    var proactivePredictions = buildProactivePredictions_(config, timeZone, childPayload, finReality, hidePersonalData);
    var completedToday = buildCompletedToday_(config, timeZone, hidePersonalData);

    return {
      screen: screenDef,
      child: childPayload,
      sections: sections,
      analytics: { kpis: kpis, bars: [] },
      highlights: highlights,
      littleWins: littleWins,
      journeyConstellation: journeyConstellation,
      livingStory: livingStory,
      proactiveAlerts: proactiveAlerts,
      proactivePredictions: proactivePredictions,
      completedToday: completedToday,
      companion: companion,
      actionQueue: actionQueue,
      domainInsights: domainInsights,
      forms: config.forms
    };
  }

  function buildActionQueue_(config, timeZone) {
    var items = [];
    var hasForm = function(k) {
      return (config.forms || []).some(function(f) { return f.formKey === k; });
    };

    var immSrc = findSource_(config, 'IMMUNISATION_SCHEDULE');
    if (immSrc) {
      var imm = SpreadsheetRepository.fetchSheetRows_(immSrc.sheetName, immSrc.headerRow, immSrc.firstDataRow);
      var immSummary = summarizeImmunisationRows_(imm.rows, timeZone, AppUtils.parseBoolean_(config && config.settings && config.settings.HIDE_PERSONAL_DATA, false));
      var nextVisit = immSummary.nextVisit;
      if (nextVisit && nextVisit.vaccines.length > 0) {
        var firstDose = nextVisit.vaccines[0];
        var visitTitle = nextVisit.vaccines.length > 1
          ? (firstDose.vaccineName + ' (+' + (nextVisit.vaccines.length - 1) + ' more' + (nextVisit.ageStage ? ' · ' + nextVisit.ageStage : '') + ')')
          : (firstDose.vaccineName + (nextVisit.ageStage ? ' · ' + nextVisit.ageStage : ''));
        items.push({
          id: 'imm_' + (firstDose.rowIndex || 1),
          title: visitTitle,
          category: 'Vaccine',
          dueText: nextVisit.dueDateReadable || (nextVisit.isOverdue ? 'Overdue' : 'Upcoming'),
          dueDateIso: nextVisit.dueDateRaw || '',
          ageStage: nextVisit.ageStage || '',
          tone: nextVisit.isOverdue ? 'danger' : 'warning',
          screenKey: 'CARE',
          sourceKey: 'IMMUNISATION_SCHEDULE',
          rowIndex: firstDose.rowIndex || null,
          rowIndices: nextVisit.vaccines.map(function(v) { return v.rowIndex; }).filter(Boolean),
          formKey: hasForm('RECORD_VACCINE') ? 'RECORD_VACCINE' : '',
          quickCompleteSupported: true
        });
      }
    }

    var growthSrc = findSource_(config, 'GROWTH_CHECKUPS');
    if (growthSrc) {
      var gr = SpreadsheetRepository.fetchSheetRows_(growthSrc.sheetName, growthSrc.headerRow, growthSrc.firstDataRow);
      var nextVisit = gr.rows.filter(function(r) {
        return !r['Visit Date'] && !r['Actual Weight (kg)'];
      })[0];
      if (nextVisit) {
        items.push({
          id: 'growth_' + (nextVisit._rowIndex || 1),
          title: String(nextVisit['Visit / Age Stage'] || 'Growth Checkup') + ' Checkup',
          category: 'Growth',
          dueText: nextVisit['🔒 Target Date'] ? AppUtils.formatReadableDateWithDay_(nextVisit['🔒 Target Date'], timeZone) : 'Scheduled',
          dueDateIso: nextVisit['🔒 Target Date'] ? String(nextVisit['🔒 Target Date']) : '',
          ageStage: String(nextVisit['Visit / Age Stage'] || ''),
          tone: 'info',
          screenKey: 'CARE',
          sourceKey: 'GROWTH_CHECKUPS',
          rowIndex: nextVisit._rowIndex || null,
          formKey: hasForm('LOG_GROWTH_CHECKUP') ? 'LOG_GROWTH_CHECKUP' : '',
          quickCompleteSupported: true
        });
      }
    }

    var tlSrc = findSource_(config, 'MASTER_TIMELINE');
    if (tlSrc) {
      var tl = SpreadsheetRepository.fetchSheetRows_(tlSrc.sheetName, tlSrc.headerRow, tlSrc.firstDataRow);
      var nextTl = tl.rows.filter(function(r) {
        var st = String(r['🔒 Status'] || r.Status || '').toLowerCase();
        return st === 'overdue' || st === 'due soon' || st === 'upcoming';
      })[0];
      if (nextTl) {
        var tlSt = String(nextTl['🔒 Status'] || nextTl.Status || '').toLowerCase();
        items.push({
          id: 'tl_' + (nextTl._rowIndex || 1),
          title: String(nextTl['Task / Milestone'] || 'Milestone'),
          category: 'Milestone',
          dueText: nextTl['🔒 Due Date'] ? AppUtils.formatReadableDateWithDay_(nextTl['🔒 Due Date'], timeZone) : 'Upcoming',
          dueDateIso: nextTl['🔒 Due Date'] ? String(nextTl['🔒 Due Date']) : '',
          tone: tlSt === 'overdue' ? 'danger' : (tlSt === 'due soon' ? 'warning' : 'info'),
          screenKey: 'FUTURE',
          sourceKey: 'MASTER_TIMELINE',
          rowIndex: nextTl._rowIndex || null,
          formKey: hasForm('COMPLETE_MILESTONE') ? 'COMPLETE_MILESTONE' : '',
          quickCompleteSupported: true
        });
      }
    }

    var docSrc = findSource_(config, 'DOCUMENTS_IDENTITY');
    if (docSrc) {
      var docs = SpreadsheetRepository.fetchSheetRows_(docSrc.sheetName, docSrc.headerRow, docSrc.firstDataRow);
      var nextDoc = docs.rows.filter(function(r) {
        var st = String(r.Status || '').toLowerCase();
        return st === 'pending' || st === 'renewal due' || st === 'expired';
      })[0];
      if (nextDoc) {
        var docSt = String(nextDoc.Status || '').toLowerCase();
        items.push({
          id: 'doc_' + (nextDoc._rowIndex || 1),
          title: String(nextDoc['Document Name'] || 'Document'),
          category: 'Document',
          dueText: String(nextDoc.Status || 'Pending'),
          tone: (docSt === 'renewal due' || docSt === 'expired') ? 'danger' : 'warning',
          screenKey: 'FUTURE',
          sourceKey: 'DOCUMENTS_IDENTITY',
          rowIndex: nextDoc._rowIndex || null,
          formKey: hasForm('UPDATE_DOCUMENT') ? 'UPDATE_DOCUMENT' : ''
        });
      }
    }

    return items;
  }

  function buildCompanionContext_(config, summary) {
    var now = new Date();
    var dayIndex = Math.floor(now.getTime() / 86400000);
    var celebrations = [];
    var gentleReminders = [];

    if (summary.immDone > 0) {
      celebrations.push(summary.immDone + ' immunisation dose' + (summary.immDone === 1 ? '' : 's') + ' protected and logged.');
    }
    if (summary.tlDone > 0) {
      celebrations.push(summary.tlDone + ' master timeline milestone' + (summary.tlDone === 1 ? '' : 's') + ' finished cleanly.');
    }
    if (summary.littleWins && summary.littleWins.momentsCaptured > 0) {
      celebrations.push(summary.littleWins.momentsCaptured + ' meaningful moments inside your Thumbs-Up Jar across ' + summary.littleWins.meaningfulWeeks + ' week(s).');
    }
    if (summary.memCount > 0) {
      celebrations.push(summary.memCount + ' family memor' + (summary.memCount === 1 ? 'y' : 'ies') + ' preserved in Journal.');
    }
    if (celebrations.length === 0) {
      celebrations.push('Every small positive action today counts — drop your first win into the Thumbs-Up Jar.');
    }

    if (summary.tlOverdue > 0) {
      gentleReminders.push({
        principle: 'Finish What You Start',
        text: summary.tlOverdue + ' timeline task' + (summary.tlOverdue === 1 ? ' is' : 's are') + ' still open' + (summary.nextTimelineTask ? ' (starting with "' + summary.nextTimelineTask + '")' : '') + '. Close just one today — closure builds calm momentum.',
        screenKey: 'FUTURE',
        tone: 'gold'
      });
    }
    if (summary.nextVaccineName) {
      gentleReminders.push({
        principle: 'Care & Presence',
        text: 'Upcoming vaccine: ' + summary.nextVaccineName + (summary.nextVaccineDate ? ' (' + summary.nextVaccineDate + ')' : '') + '.',
        screenKey: 'CARE',
        tone: summary.immOverdue > 0 ? 'coral' : 'sage'
      });
    }
    gentleReminders.push({
      principle: 'The Empty Box Philosophy',
      text: EMPTY_BOX_PROMPTS[dayIndex % EMPTY_BOX_PROMPTS.length] + ' — J. Allan Petersen',
      screenKey: 'JOURNAL',
      tone: 'lavender'
    });

    var sharedLog = [];
    var compSrc = findSource_(config, 'COMPANION_LOG');
    if (compSrc) {
      var compFetched = SpreadsheetRepository.fetchSheetRows_(compSrc.sheetName, compSrc.headerRow, compSrc.firstDataRow);
      if (!compFetched.missing && compFetched.rows.length > 0) {
        sharedLog = compFetched.rows.slice(-20).reverse().map(function(r) {
          return {
            date: r.Date || '',
            type: r.Type || 'Thumbs-Up Win',
            entry: r.Entry || '',
            tag: r.Tag || '',
            done: r.Done === true || String(r.Done || '').toUpperCase() === 'TRUE'
          };
        });
      }
    }

    return {
      enabled: AppUtils.parseBoolean_(config && config.settings && config.settings.COMPANION_ENABLED, true),
      name: 'Lumi',
      subtitle: 'Living Family Companion · Stage 1',
      dailyRule: FAMILY_RULES[dayIndex % FAMILY_RULES.length],
      allRules: FAMILY_RULES.slice(),
      reflectionPrompts: DAILY_REFLECTION_PROMPTS.slice(),
      emptyBoxPrompt: EMPTY_BOX_PROMPTS[dayIndex % EMPTY_BOX_PROMPTS.length],
      thumbsUpQuickWins: THUMBS_UP_QUICK_WINS.slice(),
      celebrations: celebrations,
      gentleReminders: gentleReminders,
      sharedLog: sharedLog,
      hasSharedSheet: Boolean(compSrc),
      mindsetNote: 'Positive reinforcement and self-management principles — not a substitute for professional care when needed.'
    };
  }

  var LIVING_MOMENT_INVITATIONS = familyPrinciples_().map(function(p){
    return {principle:p.label, text:p.action};
  });

  function getChapterForAge_(totalMonths) {
    var m = Number(totalMonths);
    if (isNaN(m) || m < 0) m = 0;
    if (m < 3) {
      return {
        chapterNum: 'Chapter I',
        title: 'Trust, Voice & First Smiles',
        subtitle: 'Every calm feeding, gentle voice, and quiet hold teaches your baby that the world is safe and loving.'
      };
    }
    if (m < 6) {
      return {
        chapterNum: 'Chapter II',
        title: 'Reaching Toward Wonder',
        subtitle: 'Hands are discovering texture, eyes follow laughter, and small daily routines are turning into your family story.'
      };
    }
    if (m < 12) {
      return {
        chapterNum: 'Chapter III',
        title: 'First Words, Crawls & Brave Steps',
        subtitle: 'The floor is an entire universe of curiosity—give room to explore without rushing.'
      };
    }
    if (m < 24) {
      return {
        chapterNum: 'Chapter IV',
        title: 'Walking, Naming & Little Independence',
        subtitle: 'Big feelings and brave attempts sit side by side; calm patience builds lifelong confidence.'
      };
    }
    if (m < 60) {
      return {
        chapterNum: 'Chapter V',
        title: 'Curiosity, Play & Early Character',
        subtitle: 'Every "why?" is a doorway into how she sees life—listen with unhurried curiosity.'
      };
    }
    return {
      chapterNum: 'Chapter VI',
      title: 'Habits, Craft & Growing Wings',
      subtitle: 'Steady daily habits, honest warmth, and joyful challenges quietly shape who she becomes.'
    };
  }

  function buildLivingStory_(config, childPayload, summary, recentMemories, sharedLog) {
    var dayIndex = Math.floor(Date.now() / 86400000);
    var chapter = childPayload && childPayload.hidden
      ? { chapterNum: 'Current Chapter', title: 'Growing Together', subtitle: 'Every peaceful day adds a quiet verse to your family story.' }
      : getChapterForAge_(childPayload && childPayload.totalMonths);
    var moment = LIVING_MOMENT_INVITATIONS[dayIndex % LIVING_MOMENT_INVITATIONS.length];

    var memoryEcho = '';
    if (recentMemories && recentMemories.length > 0 && recentMemories[0].title) {
      var latest = recentMemories[0];
      memoryEcho = 'Last remembered moment' + (latest.date ? ' (' + latest.date + ')' : '') + ': "' + latest.title + '".';
    } else if (sharedLog && sharedLog.length > 0 && sharedLog[0].entry) {
      memoryEcho = 'Shared family win: "' + sharedLog[0].entry + '".';
    } else {
      memoryEcho = (summary.immDone || 0) + ' immunisation doses & ' + (summary.tlDone || 0) + ' milestones already protected—capture your first spoken/smiling memory today.';
    }

    var horizonLine = summary.corpus21Formatted && summary.corpus21Formatted !== '-'
      ? 'Long-term horizon: steady disciplined steps align toward ' + summary.corpus21Formatted + ' by Age 21 without sacrificing today\'s peace.'
      : (summary.nextTimelineTask
        ? 'Next calm closure: "' + summary.nextTimelineTask + '" keeps the family foundation tidy.'
        : 'Every calm record kept today turns future guesswork into clarity.');

    var togetherLine = (childPayload && !childPayload.hidden && childPayload.togetherText)
      ? childPayload.togetherText
      : 'One intentional day at a time';

    return {
      chapterLabel: chapter.chapterNum + ' · ' + chapter.title,
      chapterSubtitle: chapter.subtitle,
      togetherLine: togetherLine,
      memoryEcho: memoryEcho,
      livingMomentTitle: moment.principle,
      livingMomentText: moment.text,
      horizonLine: horizonLine,
      memoriesCount: summary.memCount || 0,
      narrativeText: chapter.chapterNum + ' (' + togetherLine + '): ' + chapter.subtitle + ' ' + memoryEcho + ' Today\'s focus: ' + moment.text
    };
  }

  function buildStoryChronicle_(sections, childPayload) {
    var entries = [];
    var memSec = findSection_(sections, 'MEMORIES_MILESTONES');
    if (memSec && memSec.rows) {
      memSec.rows.forEach(function(r) {
        var title = String(r['Milestone / Experience'] || '').trim();
        if (!title) return;
        entries.push({
          kind: 'Memory',
          date: String(r.Date || ''),
          tag: String(r.Category || 'Milestone'),
          title: title,
          note: String(r["Child's Words / What Happened"] || ''),
          tone: 'lavender'
        });
      });
    }
    var capSec = findSection_(sections, 'CAPABILITY_PORTFOLIO');
    if (capSec && capSec.rows) {
      capSec.rows.forEach(function(r) {
        var title = String(r['Small Win'] || r['Chosen Challenge'] || '').trim();
        if (!title) return;
        entries.push({
          kind: 'Small Win',
          date: String(r.Date || ''),
          tag: String(r['Capability Domain'] || 'Growth'),
          title: title,
          note: String(r.Observation || r['Response to Difficulty'] || ''),
          tone: 'sage'
        });
      });
    }
    entries.sort(function(a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    });

    var chapter = childPayload && childPayload.hidden
      ? { chapterNum: 'Family Book', title: 'Moments That Stay', subtitle: 'Real memories outlast any checklist.' }
      : getChapterForAge_(childPayload && childPayload.totalMonths);

    return {
      chapterLabel: chapter.chapterNum + ' · ' + chapter.title,
      chapterSubtitle: chapter.subtitle,
      totalEntries: entries.length,
      entries: entries.slice(0, 12)
    };
  }

  function ageRangeMatchesMonths_(text, months) {
    var s = String(text || '').toLowerCase();
    if (!s) return false;
    var y = Number(months || 0) / 12;
    if (s.indexOf('ongoing') !== -1 || s.indexOf('daily') !== -1 || s.indexOf('weekly') !== -1 || s.indexOf('anytime') !== -1) return true;
    var mMatch = s.match(/(\d+)\s*[-–]\s*(\d+)\s*y/);
    if (mMatch) {
      var minY = Number(mMatch[1]);
      var maxY = Number(mMatch[2]);
      return y >= Math.max(0, minY - 0.15) && y <= maxY + 0.5;
    }
    if (y < 1 && s.indexOf('infancy') !== -1) return true;
    if (y >= 1 && y < 3 && s.indexOf('toddler') !== -1) return true;
    if (y >= 3 && y < 6 && s.indexOf('preschool') !== -1) return true;
    if (y >= 6 && y <= 10 && s.indexOf('primary') !== -1) return true;
    return false;
  }

  function buildAgeFocusStream_(sections, childPayload) {
    var months = childPayload && !childPayload.hidden ? Number(childPayload.totalMonths || 0) : 1;
    var years = months / 12;
    var windowLabel = years < 1 ? '0–1Y Infancy Window' : (years < 3 ? '1–3Y Toddler Window' : (years < 6 ? '3–5Y Preschool Window' : (years < 13 ? '6–12Y Primary & Preteen' : '13–21Y Teen & Wings')));
    var items = [];

    var eduSec = findSection_(sections, 'EDUCATION_LEARNING');
    if (eduSec && eduSec.rows) {
      eduSec.rows.forEach(function(r) {
        if (ageRangeMatchesMonths_(r['Age Stage'], months) && items.length < 3) {
          items.push({
            pillar: 'Curiosity & Language',
            title: String(r['Learning Area'] || r.Domain || ''),
            idea: String(r['Activity / Goal'] || r['Observation & Notes'] || ''),
            tag: String(r['Age Stage'] || windowLabel),
            tone: 'sage'
          });
        }
      });
    }

    var digiSec = findSection_(sections, 'DIGITAL_AI');
    if (digiSec && digiSec.rows) {
      digiSec.rows.forEach(function(r) {
        if (ageRangeMatchesMonths_(r['Suggested Age'] || r.Stage, months) && items.length < 5) {
          items.push({
            pillar: 'AI-Era Human Strength',
            title: String(r.Skill || ''),
            idea: 'Build human curiosity, conversation, and imagination before passive screens (' + String(r['Suggested Age'] || '0–5Y') + ').',
            tag: String(r['Suggested Age'] || 'AI-Era Core'),
            tone: 'lavender'
          });
        }
      });
    }

    var lifeSec = findSection_(sections, 'LIFE_SKILLS');
    if (lifeSec && lifeSec.rows) {
      lifeSec.rows.forEach(function(r) {
        if (ageRangeMatchesMonths_(r['Suggested Age'] || r.Category, months) && items.length < 6) {
          items.push({
            pillar: 'Life Autonomy',
            title: String(r.Skill || ''),
            idea: 'Gentle everyday modelling: ' + String(r.Category || 'Life Habit') + ' (' + String(r['Suggested Age'] || '') + ').',
            tag: String(r['Suggested Age'] || 'Life Skill'),
            tone: 'gold'
          });
        }
      });
    }

    var mindSec = findSection_(sections, 'MINDFUL_LIVING');
    if (mindSec && mindSec.rows) {
      mindSec.rows.slice(0, 2).forEach(function(r) {
        items.push({
          pillar: 'Mindful Family Ritual',
          title: String(r.Practice || ''),
          idea: String(r['Family Activity'] || r['Joyful Reflection'] || ''),
          tag: String(r.Frequency || 'Daily'),
          tone: 'coral'
        });
      });
    }

    return {
      stageWindow: windowLabel,
      totalMatched: items.length,
      items: items.slice(0, 6)
    };
  }

  function buildProactiveAlerts_(config, timeZone, actionQueue, reality, summary) {
    var alerts = [];
    (actionQueue || []).forEach(function(item) {
      var severity = item.tone === 'danger' ? 'urgent' : (item.tone === 'warning' ? 'soon' : 'gentle');
      if (alerts.length < 3) {
        alerts.push({
          id: 'alert_' + item.id,
          severity: severity,
          emoji: item.category === 'Vaccine' ? '💉' : (item.category === 'Growth' ? '📏' : (item.category === 'Document' ? '📄' : '🗓️')),
          title: item.title + ' (' + item.dueText + ')',
          itemTitle: item.title,
          category: item.category,
          dueText: item.dueText,
          dueDateIso: item.dueDateIso || '',
          detail: item.category === 'Vaccine'
            ? 'Scheduled immunisation window approaching — check clinic notes or mark done in 1 tap.'
            : (item.category + ' action waiting for clean closure ("Finish What You Start").'),
          ctaLabel: item.formKey ? 'Edit Details' : 'View Details',
          quickCompleteSupported: Boolean(item.quickCompleteSupported && item.rowIndex),
          screenKey: item.screenKey,
          sourceKey: item.sourceKey,
          rowIndex: item.rowIndex || null,
          rowIndices: item.rowIndices || null,
          formKey: item.formKey || '',
          aiPrompt: 'What are the best practical steps, timing tips, and checklist for "' + item.title + '" (' + item.dueText + ')?'
        });
      }
    });

    if (reality && String(reality.actualStartDate || '').toLowerCase().indexOf('not started') !== -1) {
      alerts.push({
        id: 'alert_fin_start',
        severity: 'soon',
        emoji: '🪙',
        title: 'Future SIP Plan · Ready to Mark Started (Planned: ' + reality.tentativeStartDate + ')',
        detail: 'Starting comfortably at ' + formatCurrency_(reality.comfortablePush, config.settings) + '/mo with ' + reality.stepUpPct + '% step-up keeps Age-18 college funding at ~' + reality.age18CoveragePct + '%.',
        ctaLabel: 'Open Future Simulator',
        screenKey: 'FUTURE',
        sourceKey: 'FINANCIAL_ACCOUNTS',
        rowIndex: null,
        formKey: '',
        aiPrompt: 'Should we begin with SSY or Mutual Fund SIP at ' + formatCurrency_(reality.comfortablePush, config.settings) + '/mo right now, and how do we start calmly?'
      });
    }

    return alerts.slice(0, 4);
  }

  function buildRoadmapPayload_(screenDef, config, childPayload) {
    var timeZone = (config && config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata';
    var loadAll = function(sKey) {
      var src = findSource_(config, sKey);
      if (!src) return [];
      return SpreadsheetRepository.fetchSheetRows_(src.sheetName, src.headerRow, src.firstDataRow).rows || [];
    };

    var immRows = loadAll('IMMUNISATION_SCHEDULE');
    var grRows = loadAll('GROWTH_CHECKUPS');
    var memRows = loadAll('MEMORIES_MILESTONES');
    var capRows = loadAll('CAPABILITY_PORTFOLIO');
    var tlRows = loadAll('MASTER_TIMELINE');
    var eduRows = loadAll('EDUCATION_LEARNING');
    var skillRows = loadAll('SKILLS_ACTIVITIES');
    var goalRows = loadAll('FINANCIAL_GOALS');
    var reality = buildFinancialReality_(config, []);

    var immSummary = summarizeImmunisationRows_(immRows, timeZone, AppUtils.parseBoolean_(config && config.settings && config.settings.HIDE_PERSONAL_DATA, false));
    var measuredGr = grRows.filter(function(r) { return r['Actual Weight (kg)']; });
    var latestGr = measuredGr[measuredGr.length - 1];
    var birthGr = measuredGr[0];
    var mCount = childPayload && !childPayload.hidden ? Number(childPayload.totalMonths || 0) : 1;

    var pastFacts = [];
    if (birthGr) pastFacts.push('Birth Check: ' + birthGr['Actual Weight (kg)'] + ' kg' + (birthGr['Actual Length (cm)'] ? ', ' + birthGr['Actual Length (cm)'] + ' cm' : ''));
    if (memRows.length > 0) pastFacts.push('Earliest saved memory: "' + (memRows[0]['Milestone / Experience'] || 'Welcome') + '"');
    pastFacts.push(immSummary.done + ' early vaccine doses completed safely');

    var presentFacts = [];
    if (latestGr) presentFacts.push('Latest Growth (' + (latestGr['Visit / Age Stage'] || 'Latest') + '): ' + latestGr['Actual Weight (kg)'] + ' kg');
    if (immSummary.nextVisit) presentFacts.push('Next Vaccine Visit: ' + immSummary.nextSummaryTitle + (immSummary.nextVisit.dueDateReadable ? ' (' + immSummary.nextVisit.dueDateReadable + ')' : ''));
    presentFacts.push(memRows.length + ' Memories & ' + capRows.length + ' Capability Wins preserved');

    var infancyNext = immSummary.pendingItems.slice(0, 3).map(function(v) { return v.vaccineName; }).filter(Boolean);
    var tlOpen = tlRows.filter(function(r) { return String(r['🔒 Status'] || r.Status || '').toLowerCase() !== 'done'; });

    var eras = [
      {
        id: 'ERA_BIRTH',
        eraTag: 'Look Back · Day 0',
        title: 'Birth & Homecoming',
        ageRange: 'Birth – 1 Month',
        status: 'past',
        emoji: '🌙',
        narrative: 'Where her story began: first breath, newborn health clearances, and coming home into a loving family.',
        facts: pastFacts,
        actionLabel: '📸 Add Early Memory',
        formKey: 'ADD_MEMORY',
        screenKey: 'JOURNAL',
        aiQuestion: 'Reflect on how far we have come since birth and suggest one sweet early memory note worth preserving before details fade.'
      },
      {
        id: 'ERA_PRESENT',
        eraTag: 'You Are Here',
        title: (getChapterForAge_(mCount).chapterNum + ' · ' + getChapterForAge_(mCount).title),
        ageRange: childPayload.hidden ? 'Present Chapter' : (childPayload.togetherText || 'Present'),
        status: 'current',
        emoji: '✦',
        narrative: getChapterForAge_(mCount).subtitle,
        facts: presentFacts,
        actionLabel: '🎯 Log Today\'s Checkup / Win',
        formKey: 'LOG_SMALL_WIN',
        screenKey: 'HOME',
        aiQuestion: 'Based on where we stand right now (' + presentFacts.join('; ') + '), what 2 gentle things matter most this week?'
      },
      {
        id: 'ERA_INFANCY',
        eraTag: 'Ahead · First Year',
        title: 'Sensory Wonder & Early Protection',
        ageRange: '6 Weeks – 12 Months',
        status: mCount >= 12 ? 'past' : (mCount >= 2 ? 'current' : 'future'),
        emoji: '🍼',
        narrative: 'Primary vaccinations, smiling back, rolling, sitting, first solid tastes, and Aadhaar/Passport paperwork closure.',
        facts: [
          infancyNext.length > 0 ? ('Upcoming shots: ' + infancyNext.join(', ')) : 'Primary infant series tracked',
          tlOpen.length > 0 ? ('Open milestone: ' + (tlOpen[0]['Task / Milestone'] || 'Legal/ID closure')) : 'Early milestones on track',
          'Start SIP comfort plan: ' + formatCurrency_(reality.comfortablePush, config.settings) + '/mo'
        ],
        actionLabel: '🩺 View Care & Schedule',
        formKey: '',
        screenKey: 'CARE',
        aiQuestion: 'How do we make the 6-week to 12-month infant phase joyful and smooth for vaccines, rolling, and bonding?'
      },
      {
        id: 'ERA_TODDLER',
        eraTag: 'Ages 1 – 5 Years',
        title: 'First Words, Play & Foundation Years',
        ageRange: 'Preschool & Curiosity',
        status: mCount >= 60 ? 'past' : 'future',
        emoji: '🎨',
        narrative: 'Bilingual home songs, playful curiosity without rote pressure, potty & kindness autonomy, and booster checkups.',
        facts: [
          eduRows.length + ' learning pathways staged in Education & Languages',
          skillRows.length + ' gentle sensory/movement explorations ready',
          'Keep screen-free storytelling strong before passive screens'
        ],
        actionLabel: '🧭 Open Explore Pillars',
        formKey: '',
        screenKey: 'EXPLORE',
        aiQuestion: 'What home environment and screen-free play habits prepare best for Ages 1 to 5 without over-scheduling?'
      },
      {
        id: 'ERA_SCHOOL',
        eraTag: 'Ages 6 – 15 Years',
        title: 'Character, Craft & Independent Habits',
        ageRange: 'School & Discovery Horizon',
        status: 'future',
        emoji: '📚',
        narrative: 'Critical thinking alongside AI literacy, emotional resilience via Small Wins, and compounding investments working quietly.',
        facts: [
          'Schooling buffer planned alongside steady SIP step-up (' + reality.stepUpPct + '%/yr)',
          'AI & Digital Readiness pathways mature at the child\'s pace',
          'Practice Empty Box relationships & 2–3 daily priorities as family values'
        ],
        actionLabel: '🗓️ Check Master Timeline',
        formKey: '',
        screenKey: 'FUTURE',
        aiQuestion: 'How does the family workbook help bridge childhood curiosity (ages 6-15) into healthy digital and financial habits?'
      },
      {
        id: 'ERA_HORIZON',
        eraTag: 'Ages 18 & 21',
        title: 'Higher Education & True Wings',
        ageRange: reality.yearsTo18 + 'Y to Age 18 · ' + reality.yearsTo21 + 'Y to Age 21',
        status: 'future',
        emoji: '🎓',
        narrative: 'Inflation-adjusted higher studies and calm financial freedom built out of consistent step-ups, never stressful panic.',
        facts: [
          'Realistic Step-Up @ 18Y: ' + formatCurrency_(reality.realisticCorpus18, config.settings) + ' (~' + reality.age18CoveragePct + '% of UG+Prof need)',
          'Realistic Step-Up @ 21Y: ' + formatCurrency_(reality.realisticCorpus21, config.settings),
          goalRows.length + ' inflation-adjusted long-term goals tracked cleanly'
        ],
        actionLabel: '🌱 Open Future Simulator',
        formKey: '',
        screenKey: 'FUTURE',
        aiQuestion: 'Explain our Age-18 and Age-21 financial horizon calmly counting inflation and how annual SIP step-ups bridge any gap.'
      }
    ];

    var currentIdx = eras.findIndex(function(e) { return e.status === 'current'; });
    if (currentIdx < 0) currentIdx = 1;

    var roadmapBars = [{
      title: '🗺️ Journey Progress Across Life Pillars',
      points: [
        { label: 'Vaccines Protected', value: immSummary.done, total: immSummary.total, formattedValue: immSummary.done + ' / ' + immSummary.total },
        { label: 'Growth Visits Logged', value: measuredGr.length, total: grRows.length, formattedValue: measuredGr.length + ' / ' + grRows.length },
        { label: 'Memories Saved', value: memRows.length, countOnly: true, formattedValue: String(memRows.length) },
        { label: 'Timeline Milestones Done', value: tlRows.length - tlOpen.length, total: tlRows.length, formattedValue: (tlRows.length - tlOpen.length) + ' / ' + tlRows.length }
      ]
    }];

    return {
      screen: screenDef,
      child: childPayload,
      sections: [],
      roadmap: {
        currentIndex: currentIdx,
        eras: eras,
        horizonYears18: reality.yearsTo18,
        horizonYears21: reality.yearsTo21,
        comfortablePush: reality.comfortablePush,
        stepUpCorpus18: reality.realisticCorpus18
      },
      analytics: {
        kpis: [
          { emoji: '🕰️', label: 'Current Chapter', value: getChapterForAge_(mCount).chapterNum, sub: childPayload.hidden ? 'Active' : childPayload.togetherText, tone: 'gold' },
          { emoji: '📸', label: 'Moments Lived', value: String(memRows.length + capRows.length), sub: memRows.length + ' memories · ' + capRows.length + ' wins', tone: 'lavender' },
          { emoji: '🩺', label: 'Care Protected', value: immSummary.done + ' / ' + immSummary.total, sub: measuredGr.length + ' growth visits logged', tone: 'sage' },
          { emoji: '🌱', label: 'Age 18 Horizon', value: formatCurrency_(reality.realisticCorpus18, config.settings), sub: reality.yearsTo18 + ' yrs · ' + reality.age18CoveragePct + '% covered', tone: 'coral' }
        ],
        bars: roadmapBars,
        lineCharts: []
      },
      domainInsights: buildDomainInsightsForScreen_('HOME', [], config),
      forms: config.forms
    };
  }

  function buildAdvisorSnapshot_(config, screenContext) {
    var hidePersonalData = AppUtils.parseBoolean_(config.settings.HIDE_PERSONAL_DATA, false);
    var child = buildChildPayload_(config, hidePersonalData);
    var homeScreenDef = (config.screens || []).filter(function(s) { return s.key === 'HOME'; })[0] || { key: 'HOME', displayName: 'Home', layoutType: 'DASHBOARD' };
    var dash = buildDashboardPayload_(homeScreenDef, config, child);

    var recentMemories = [];
    var memSrc = findSource_(config, 'MEMORIES_MILESTONES');
    if (memSrc) {
      var mem = SpreadsheetRepository.fetchSheetRows_(memSrc.sheetName, memSrc.headerRow, memSrc.firstDataRow);
      recentMemories = mem.rows.slice(-5).map(function(r) {
        return {
          date: r.Date || '',
          category: r.Category || '',
          title: r['Milestone / Experience'] || ''
        };
      });
    }

    var recentWins = [];
    var capSrc = findSource_(config, 'CAPABILITY_PORTFOLIO');
    if (capSrc) {
      var cap = SpreadsheetRepository.fetchSheetRows_(capSrc.sheetName, capSrc.headerRow, capSrc.firstDataRow);
      recentWins = cap.rows.slice(-5).map(function(r) {
        return {
          domain: r['Capability Domain'] || '',
          challenge: r['Chosen Challenge'] || '',
          smallWin: r['Small Win'] || ''
        };
      });
    }

    var screenSummary = '';
    if (screenContext && String(screenContext).toUpperCase() !== 'HOME') {
      var scUpper = String(screenContext).toUpperCase();
      var domList = (config.domainInsights || []).filter(function(d) {
        return d.screenKey === scUpper || scUpper === 'ROADMAP';
      }).slice(0, 3);
      if (domList.length > 0) {
        screenSummary = domList.map(function(d) { return summarizeSingleDomain_(d, config).label + ': ' + summarizeSingleDomain_(d, config).factSummary; }).join(' | ');
      }
    }

    return {
      appName: (config.settings && config.settings.APP_NAME) || 'Growing Together',
      childStage: child.hidden ? 'Privacy Mode Active' : (child.togetherText + ' (' + child.ageFormatted + ')'),
      activeScreen: String(screenContext || 'HOME').toUpperCase(),
      activeScreenSummary: screenSummary,
      proactiveAlerts: dash.proactiveAlerts || [],
      livingStory: dash.livingStory || null,
      kpis: (dash.analytics && dash.analytics.kpis) || [],
      celebrations: (dash.companion && dash.companion.celebrations) || [],
      gentleReminders: (dash.companion && dash.companion.gentleReminders) || [],
      recentMemories: recentMemories,
      recentWins: recentWins,
      littleWins: dash.littleWins || {}
    };
  }

  function findMatchingHeader_(fields, rows, exactCandidates, predicate) {
    var headers = (fields || []).map(function(f) { return f.headerName; });
    if (rows && rows.length > 0) {
      Object.keys(rows[0]).forEach(function(k) {
        if (k.indexOf('_') !== 0 && headers.indexOf(k) === -1) {
          headers.push(k);
        }
      });
    }
    for (var i = 0; i < exactCandidates.length; i++) {
      if (headers.indexOf(exactCandidates[i]) !== -1) return exactCandidates[i];
    }
    if (predicate) {
      for (var j = 0; j < headers.length; j++) {
        if (predicate(String(headers[j] || '').toLowerCase())) {
          return headers[j];
        }
      }
    }
    return '';
  }

  function buildScreenAnalytics_(screenKey, sections, config) {
    var kpis = [];
    var bars = [];
    var lineCharts = [];
    var progress = [];
    var clinicalBaseline = null;
    var financialHighlights = null;
    var immunisationOverview = null;
    var timeZone = (config && config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata';

    if (screenKey === 'CARE') {
      var immSec = findSection_(sections, 'IMMUNISATION_SCHEDULE');
      if (immSec && immSec.rows.length > 0) {
        var immOverview = summarizeImmunisationRows_(immSec.rows, timeZone, AppUtils.parseBoolean_(config && config.settings && config.settings.HIDE_PERSONAL_DATA, false));
        immunisationOverview = immOverview;
        var nextVisit = immOverview.nextVisit;
        var nextSub = nextVisit
          ? ((nextVisit.ageStage ? nextVisit.ageStage + ' · ' : '') + (nextVisit.dueDateReadable || nextVisit.status))
          : 'Schedule complete';
        kpis.push({ emoji: '💉', label: 'Completed Doses', value: immOverview.done + ' / ' + immOverview.total, sub: immOverview.pct + '% done', tone: 'sage' });
        kpis.push({
          emoji: '🩺',
          label: nextVisit && nextVisit.isOverdue ? 'Due First (Overdue)' : 'Next Vaccine Visit',
          value: nextVisit ? immOverview.nextSummaryTitle : 'All Done',
          sub: nextSub,
          tone: nextVisit && nextVisit.isOverdue ? 'coral' : 'gold'
        });
        progress.push({ title: '🛡️ Immunisation Progress', completed: immOverview.done, total: immOverview.total, warn: immOverview.overdue });
      }

      if (typeof SpreadsheetRepository.readRangeGrid_ === 'function') {
        var baseGrid = SpreadsheetRepository.readRangeGrid_('Growth & Checkups (0-5Y)', 'B5:L8');
        if (baseGrid && baseGrid.length >= 3) {
          clinicalBaseline = {
            targetHeightCm: (baseGrid[0] && baseGrid[0][3]) || '',
            targetHeightFt: (baseGrid[1] && baseGrid[1][3]) || '',
            targetRangeMin: (baseGrid[2] && baseGrid[2][1]) || '',
            targetRangeMax: (baseGrid[2] && baseGrid[2][3]) || '',
            birthWeight: (baseGrid[0] && baseGrid[0][6]) || '',
            dischargeWeight: (baseGrid[0] && baseGrid[0][8]) || '',
            latestWeight: (baseGrid[1] && baseGrid[1][6]) || '',
            totalGain: (baseGrid[1] && baseGrid[1][8]) || '',
            hearingScreen: (baseGrid[2] && baseGrid[2][6]) || '',
            nbsScreen: (baseGrid[2] && baseGrid[2][8]) || ''
          };
        }
      }

      var growthSec = findSection_(sections, 'GROWTH_CHECKUPS');
      if (growthSec && growthSec.rows.length > 0) {
        var weightPoints = [];
        var lengthPoints = [];
        var headPoints = [];

        var lengthActualKey = findMatchingHeader_(
          growthSec.fields,
          growthSec.rows,
          ['Actual Length (cm)', 'Actual Height (cm)', 'Actual Length / Height (cm)', 'Length (cm)', 'Height (cm)'],
          function(l) {
            return l.indexOf('actual') !== -1 && (l.indexOf('length') !== -1 || l.indexOf('height') !== -1);
          }
        );
        var lengthIdealKey = findMatchingHeader_(
          growthSec.fields,
          growthSec.rows,
          ['WHO Length 50th', 'WHO Height 50th', 'WHO Length/Height 50th', 'WHO Length 50th (cm)', 'WHO Height 50th (cm)'],
          function(l) {
            return l.indexOf('who') !== -1 && (l.indexOf('length') !== -1 || l.indexOf('height') !== -1) && l.indexOf('range') === -1;
          }
        );
        var headActualKey = findMatchingHeader_(
          growthSec.fields,
          growthSec.rows,
          ['Actual Head Circ. (cm)', 'Actual Head Circumference (cm)', 'Head Circumference (cm)'],
          function(l) {
            return l.indexOf('actual') !== -1 && l.indexOf('head') !== -1;
          }
        );
        var headIdealKey = findMatchingHeader_(
          growthSec.fields,
          growthSec.rows,
          ['WHO Head 50th', 'WHO Head Circumference 50th', 'WHO Head Circ. 50th'],
          function(l) {
            return l.indexOf('who') !== -1 && (l.indexOf('head') !== -1 || l.indexOf('hc') !== -1) && l.indexOf('range') === -1;
          }
        );
        var weightRangeKey = findMatchingHeader_(growthSec.fields, growthSec.rows, ['WHO Weight Range (3rd-97th)'], null);
        var lengthRangeKey = findMatchingHeader_(growthSec.fields, growthSec.rows, ['WHO Length Range (3rd-97th)'], null);
        var headRangeKey = findMatchingHeader_(growthSec.fields, growthSec.rows, ['WHO HC Range (3rd-97th)', 'WHO Head Range (3rd-97th)'], null);

        growthSec.rows.forEach(function(r) {
          var stageLabel = String(r['Visit / Age Stage'] || 'Visit');
          var wt = Number(r['Actual Weight (kg)']);
          var hasActualWt = !isNaN(wt) && wt > 0;
          var whoWt = parseFloat(String(r['WHO Weight 50th'] || '').replace(/[^\d.]/g, ''));
          var hasWhoWt = !isNaN(whoWt) && whoWt > 0;
          var wtBand = weightRangeKey ? parseRangeBand_(r[weightRangeKey]) : null;
          if (hasActualWt || hasWhoWt) {
            weightPoints.push({
              label: stageLabel,
              actual: hasActualWt ? wt : null,
              ideal: hasWhoWt ? whoWt : null,
              rangeBand: wtBand ? wtBand.text : ''
            });
          }

          if (lengthActualKey || lengthIdealKey) {
            var ln = lengthActualKey ? Number(r[lengthActualKey]) : NaN;
            var hasActualLn = !isNaN(ln) && ln > 0;
            var whoLn = lengthIdealKey ? parseFloat(String(r[lengthIdealKey] || '').replace(/[^\d.]/g, '')) : NaN;
            var hasWhoLn = !isNaN(whoLn) && whoLn > 0;
            var lnBand = lengthRangeKey ? parseRangeBand_(r[lengthRangeKey]) : null;
            if (hasActualLn || hasWhoLn) {
              lengthPoints.push({
                label: stageLabel,
                actual: hasActualLn ? ln : null,
                ideal: hasWhoLn ? whoLn : null,
                rangeBand: lnBand ? lnBand.text : ''
              });
            }
          }

          var hdBand = headRangeKey ? parseRangeBand_(r[headRangeKey]) : null;
          if (headActualKey || headIdealKey || hdBand) {
            var hd = headActualKey ? Number(r[headActualKey]) : NaN;
            var hasActualHd = !isNaN(hd) && hd > 0;
            var whoHd = headIdealKey ? parseFloat(String(r[headIdealKey] || '').replace(/[^\d.]/g, '')) : NaN;
            var hasWhoHd = !isNaN(whoHd) && whoHd > 0;
            var idealHd = hasWhoHd ? whoHd : (hdBand ? hdBand.mid : null);
            if (hasActualHd || idealHd !== null) {
              headPoints.push({
                label: stageLabel,
                actual: hasActualHd ? hd : null,
                ideal: idealHd,
                rangeBand: hdBand ? hdBand.text : ''
              });
            }
          }
        });

        if (weightPoints.length > 0) {
          var latestW = weightPoints.filter(function(p) { return p.actual !== null; }).slice(-1)[0];
          lineCharts.push({
            id: 'weight',
            title: '⚖️ Weight Trajectory vs WHO 50th (kg)',
            unit: 'kg',
            actualLabel: 'Actual Weight',
            idealLabel: 'WHO 50th Ideal',
            accentColor: '#F5B544',
            storySummary: latestW
              ? ('Latest checkup (' + latestW.label + '): ' + latestW.actual + ' kg vs ' + (latestW.ideal || '-') + ' kg WHO 50th — steady weight growth alongside calm feeding.')
              : 'Weight measurements plot automatically against WHO 50th percentiles as checkups are logged.',
            points: weightPoints.slice(0, 12)
          });
        }

        if (lengthPoints.length > 0) {
          var latestL = lengthPoints.filter(function(p) { return p.actual !== null; }).slice(-1)[0];
          lineCharts.push({
            id: 'length',
            title: '📏 Length Trajectory vs WHO 50th (cm)',
            unit: 'cm',
            actualLabel: 'Actual Length',
            idealLabel: 'WHO 50th Ideal',
            accentColor: '#34F5C5',
            storySummary: latestL
              ? ('Measured ' + latestL.actual + ' cm at ' + latestL.label + ' compared with ' + (latestL.ideal || '-') + ' cm WHO 50th.')
              : 'Track length peacefully over months — growth curves smooth out natural spurts.',
            points: lengthPoints.slice(0, 12)
          });
        }

        if (headPoints.length > 0) {
          var latestH = headPoints.filter(function(p) { return p.actual !== null; }).slice(-1)[0];
          lineCharts.push({
            id: 'head',
            title: '🧠 Head Circumference vs WHO Range Mid (cm)',
            unit: 'cm',
            actualLabel: 'Actual Head Circ.',
            idealLabel: headIdealKey ? 'WHO 50th Ideal' : 'WHO 3rd–97th Mid',
            accentColor: '#FB7185',
            storySummary: latestH
              ? ('Latest cranial measure (' + latestH.label + '): ' + latestH.actual + ' cm within WHO 3rd–97th reference band.')
              : 'Healthy head circumference tracks brain growth effortlessly during routine well-child visits.',
            points: headPoints.slice(0, 12)
          });
        }
      }
    } else if (screenKey === 'EXPLORE') {
      var skillsSec = findSection_(sections, 'SKILLS_ACTIVITIES');
      var eduSec = findSection_(sections, 'EDUCATION_LEARNING');
      var lifeSec = findSection_(sections, 'LIFE_SKILLS');
      var digiSec = findSection_(sections, 'DIGITAL_AI');
      var mindSec = findSection_(sections, 'MINDFUL_LIVING');

      if (skillsSec && skillsSec.rows.length > 0) {
        var byDomain = countByField_(skillsSec.rows, 'Domain');
        kpis.push({ emoji: '🎨', label: 'Skills & Activities', value: String(skillsSec.rows.length), sub: 'Zero-pressure interests', tone: 'gold' });
        bars.push({ title: '✨ Explorations by Interest Area', points: mapCountsToPoints_(byDomain) });
      }
      if (eduSec && eduSec.rows.length > 0) {
        kpis.push({ emoji: '📚', label: 'Education Areas', value: String(eduSec.rows.length), sub: 'Curiosity & languages', tone: 'sage' });
      }
      if (lifeSec && lifeSec.rows.length > 0) {
        kpis.push({ emoji: '🌱', label: 'Life Skills', value: String(lifeSec.rows.length), sub: 'Autonomy & safety', tone: 'lavender' });
      }
      if (mindSec && mindSec.rows.length > 0) {
        var practisedCount = mindSec.rows.filter(function(r) { return r['Last Practised']; }).length;
        kpis.push({ emoji: '🧘', label: 'Mindful Habits', value: practisedCount + ' / ' + mindSec.rows.length, sub: 'Peace & presence', tone: 'coral' });
      }
      var pillarPoints = [
        { label: 'Education & Languages', value: eduSec ? eduSec.rows.length : 0 },
        { label: 'Skills & Activities', value: skillsSec ? skillsSec.rows.length : 0 },
        { label: 'Life Skills & Safety', value: lifeSec ? lifeSec.rows.length : 0 },
        { label: 'Digital & AI Readiness', value: digiSec ? digiSec.rows.length : 0 },
        { label: 'Mindful Living', value: mindSec ? mindSec.rows.length : 0 }
      ].filter(function(p) { return p.value > 0; });
      if (pillarPoints.length > 0) {
        bars.push({ title: '🧭 5-Pillar Exploration Balance', points: pillarPoints });
      }
    } else if (screenKey === 'FUTURE') {
      var ledgerSec = findSection_(sections, 'INVESTMENT_LEDGER');
      var totalInvested = 0;
      if (ledgerSec) {
        var byScheme = {};
        ledgerSec.rows.forEach(function(r) {
          var amt = Number(r['Contribution Amount']);
          if (!isNaN(amt)) {
            totalInvested += amt;
            var schemeName = String(r.Scheme || r['Account / Scheme'] || 'Other').trim();
            byScheme[schemeName] = (byScheme[schemeName] || 0) + amt;
          }
        });
        kpis.push({ emoji: '🪙', label: 'Actual Invested', value: formatCurrency_(totalInvested, config.settings), sub: ledgerSec.rows.length + ' ledger entries', tone: 'gold' });
        var schemePoints = Object.keys(byScheme).map(function(sName) {
          return { label: sName, value: Math.round(byScheme[sName]), formattedValue: formatCurrency_(byScheme[sName], config.settings) };
        });
        if (schemePoints.length > 0) {
          bars.push({ title: '🪙 Actual Contributions by Scheme', points: schemePoints });
        }
      }

      var projSec = findSection_(sections, 'FINANCIAL_PROJECTIONS');
      if (projSec && projSec.rows.length > 0) {
        var combined = projSec.rows.filter(function(r) { return String(r['Projection Scenario / Metric'] || '').indexOf('Combined Portfolio') !== -1; })[0];
        if (combined) {
          var est15 = Number(combined['Est. Corpus @ Age 15']) || 0;
          var est18 = Number(combined['Est. Corpus @ Age 18']) || 0;
          var est21 = Number(combined['Est. Corpus @ Age 21']) || 0;
          kpis.push({ emoji: '🌱', label: 'Est. Corpus @ 21Y', value: formatCurrency_(est21, config.settings), sub: 'Illustrative Estimate', tone: 'sage' });
          lineCharts.push({
            id: 'projectedCorpus',
            title: '📈 Projected Combined Corpus (Illustrative Estimate)',
            unit: '',
            valueFormat: 'currency',
            currencySymbol: (config.settings && config.settings.CURRENCY_SYMBOL) || '₹',
            actualLabel: 'Projected Corpus (Estimate)',
            summaryLabel: 'Target',
            accentColor: '#34F5C5',
            storySummary: 'Shows baseline compounding at flat planned SIP; use the Realistic Step-Up Simulator above to see how 10%/yr step-ups dramatically accelerate Age-18 readiness.',
            points: [
              { label: 'Age 15', actual: Math.round(est15), formattedActual: formatCurrency_(est15, config.settings) },
              { label: 'Age 18', actual: Math.round(est18), formattedActual: formatCurrency_(est18, config.settings) },
              { label: 'Age 21', actual: Math.round(est21), formattedActual: formatCurrency_(est21, config.settings) }
            ]
          });
        }
      }

      var goalsSec = findSection_(sections, 'FINANCIAL_GOALS');
      if (goalsSec && goalsSec.rows.length > 0) {
        var goalPoints = [];
        goalsSec.rows.forEach(function(r) {
          var cost = Number(r['Future Estimated Cost']);
          if (!isNaN(cost) && cost > 0) {
            goalPoints.push({
              label: String(r.Goal || 'Goal'),
              value: Math.round(cost),
              formattedValue: formatCurrency_(cost, config.settings)
            });
          }
        });
        if (goalPoints.length > 0) {
          bars.push({ title: '🎯 Inflation-Adjusted Goal Estimates', points: goalPoints });
        }
      }

      var tlSec = findSection_(sections, 'MASTER_TIMELINE');
      if (tlSec && tlSec.rows.length > 0) {
        var tlDoneCount = tlSec.rows.filter(function(r) { return String(r['🔒 Status'] || r.Status || '').toLowerCase() === 'done'; }).length;
        var tlOverdueCount = tlSec.rows.filter(function(r) { return String(r['🔒 Status'] || r.Status || '').toLowerCase() === 'overdue'; }).length;
        progress.push({ title: '🗓️ Timeline Milestones', completed: tlDoneCount, total: tlSec.rows.length, warn: tlOverdueCount });
        kpis.push({ emoji: '🗓️', label: 'Timeline Done', value: tlDoneCount + ' / ' + tlSec.rows.length, sub: tlOverdueCount > 0 ? tlOverdueCount + ' waiting closure' : 'On track', tone: 'lavender' });
      }

      var docSec = findSection_(sections, 'DOCUMENTS_IDENTITY');
      if (docSec && docSec.rows.length > 0) {
        var verified = docSec.rows.filter(function(r) { return String(r.Status || '').toLowerCase() === 'verified'; }).length;
        progress.push({ title: '📄 Documents Verified', completed: verified, total: docSec.rows.length, warn: 0 });
        kpis.push({ emoji: '📄', label: 'Documents Verified', value: verified + ' / ' + docSec.rows.length, sub: 'Identity & legal', tone: 'coral' });
      }

      if (typeof SpreadsheetRepository.readRangeGrid_ === 'function') {
        var sfGrid = SpreadsheetRepository.readRangeGrid_('FINANCIAL PLANNING', 'A29:C39');
        var ledGrid = SpreadsheetRepository.readRangeGrid_('INVESTMENT LEDGER', 'A5:I10');
        var sfMetrics = [];
        (sfGrid || []).forEach(function(row) {
          var lbl = String(row[0] || '').trim();
          var val = String(row[1] || '').trim();
          var note = String(row[2] || '').trim();
          if (lbl && val && lbl.indexOf('E.') !== 0) {
            sfMetrics.push({ label: lbl, value: val, note: note });
          }
        });
        var ledgerSummary = [];
        if (ledGrid && ledGrid.length >= 2) {
          [0, 1].forEach(function(rIdx) {
            var r = ledGrid[rIdx] || [];
            for (var c = 0; c + 1 < r.length; c += 2) {
              if (String(r[c] || '').trim()) {
                ledgerSummary.push({ label: String(r[c]).trim(), value: String(r[c + 1] || '').trim() });
              }
            }
          });
        }
        var contributors = [];
        if (ledGrid && ledGrid.length >= 6) {
          var cHeaders = ledGrid[4] || [];
          var cVals = ledGrid[5] || [];
          for (var ci = 0; ci < cHeaders.length; ci++) {
            var ch = String(cHeaders[ci] || '').trim();
            if (ch) contributors.push({ label: ch, value: String(cVals[ci] || '₹0').trim() });
          }
        }
        if (sfMetrics.length > 0 || ledgerSummary.length > 0) {
          financialHighlights = {
            shortfallMetrics: sfMetrics,
            ledgerSummary: ledgerSummary,
            contributors: contributors
          };
        }
      }

      var financialReality = buildFinancialReality_(config, sections);
      if (financialHighlights) {
        financialHighlights.reality = financialReality;
      } else {
        financialHighlights = { shortfallMetrics: [], ledgerSummary: [], contributors: [], reality: financialReality };
      }
    } else if (screenKey === 'JOURNAL') {
      var memSec = findSection_(sections, 'MEMORIES_MILESTONES');
      if (memSec && memSec.rows.length > 0) {
        kpis.push({ emoji: '📸', label: 'Memories Logged', value: String(memSec.rows.length), sub: 'Family journal', tone: 'coral' });
        var memCats = countByField_(memSec.rows, 'Category');
        bars.push({ title: '💛 Memories by Category', points: mapCountsToPoints_(memCats) });
      }

      var capSec = findSection_(sections, 'CAPABILITY_PORTFOLIO');
      if (capSec && capSec.rows.length > 0) {
        var winsCount = capSec.rows.filter(function(r) { return String(r['Small Win'] || '').trim() !== ''; }).length;
        kpis.push({ emoji: '🌟', label: 'Small Wins Jar', value: String(winsCount), sub: capSec.rows.length + ' capability entries', tone: 'gold' });
        var capDomains = countByField_(capSec.rows, 'Capability Domain');
        bars.push({ title: '🌱 Capabilities Practised by Skill Area', points: mapCountsToPoints_(capDomains) });
      }

      var monthlyCounts = {};
      [memSec, capSec].forEach(function(secItem) {
        if (!secItem || !secItem.rows) return;
        var dHdr = secItem.dateHeader || 'Date';
        secItem.rows.forEach(function(r) {
          var rawDate = r[dHdr] || r.Date;
          if (!rawDate) return;
          var parsed = new Date(rawDate);
          if (isNaN(parsed.getTime())) return;
          var mLabel = (typeof Utilities !== 'undefined' && Utilities.formatDate)
            ? Utilities.formatDate(parsed, timeZone, 'MMM yyyy')
            : (parsed.toLocaleString('en-US', { month: 'short' }) + ' ' + parsed.getFullYear());
          monthlyCounts[mLabel] = (monthlyCounts[mLabel] || 0) + 1;
        });
      });
      var monthlyPoints = mapCountsToPoints_(monthlyCounts);
      if (monthlyPoints.length > 0) {
        bars.push({ title: '🗓️ Memories & Wins Over Time', points: monthlyPoints });
      }
    }

    return {
      kpis: kpis,
      bars: bars,
      lineCharts: lineCharts,
      progress: progress,
      clinicalBaseline: clinicalBaseline,
      immunisationOverview: immunisationOverview,
      financialHighlights: financialHighlights
    };
  }

  /**
   * Normalizes, sorts chronologically, and groups immunisation rows by Age Stage & Due Date
   * so multiple vaccines due at the same clinic visit appear together clearly.
   */
  function isImmunisationDone_(r) {
    if (!r) return false;
    var doneVal = r.Done;
    if (doneVal === true || doneVal === 1 || String(doneVal).trim().toLowerCase() === 'true' || String(doneVal).trim() === '1') return true;
    if (r['Given Date'] !== undefined && r['Given Date'] !== null && String(r['Given Date']).trim() !== '') return true;
    var st = String(r['🔒 Status'] || r.Status || '').trim().toLowerCase();
    return st === 'completed' || st === 'done';
  }

  function isImmunisationInactive_(r) {
    if (!r || isImmunisationDone_(r)) return false;
    var st = String(r['🔒 Status'] || r.Status || '').trim().toLowerCase();
    if (st === 'superseded' || st === 'not in mode' || st === 'conditional' || st === 'skipped / n/a' || st === 'skipped' || st === 'n/a' || st === 'optional') {
      return true;
    }
    var opted = String(r['Opted Channel'] || '').trim().toLowerCase();
    if (opted === 'skipped / n/a' || opted === 'skipped') return true;
    return false;
  }

  function parseImmunisationSortKey_(r, idx) {
    var rawOff = r['Offset (Days)'];
    if (rawOff !== undefined && rawOff !== null && rawOff !== '' && !isNaN(Number(rawOff))) {
      return Number(rawOff);
    }
    var due = r['🔒 Due Date'] || r['Due Date'];
    if (due) {
      var ts = Date.parse(String(due));
      if (!isNaN(ts)) return Math.floor(ts / 86400000) + 100000;
    }
    return 1000000 + idx;
  }

  function summarizeImmunisationRows_(rows, timeZone, hidePersonalData) {
    var list = Array.isArray(rows) ? rows : [];
    var items = list.map(function(r, idx) {
      var done = isImmunisationDone_(r);
      var inactive = isImmunisationInactive_(r);
      var rawStatus = String(r['🔒 Status'] || r.Status || '').trim();
      var stLower = rawStatus.toLowerCase();
      var status = done ? 'Completed' : (rawStatus || 'Upcoming');
      var isOverdue = !done && !inactive && stLower === 'overdue';
      var isDueSoon = !done && !inactive && (stLower === 'due soon' || stLower === 'due');
      var dueRaw = r['🔒 Due Date'] || r['Due Date'] || '';
      var givenRaw = r['Given Date'] || '';
      var ageStage = hidePersonalData ? '••••••' : String(r['Age Stage'] || r['Stage'] || '').trim();
      var placeDoctor = hidePersonalData ? '••••••' : String(r['Place & Doctor'] || '').trim();
      return {
        vaccineName: String(r['Vaccine Name'] || r.Vaccine || 'Scheduled Vaccine').trim(),
        ageStage: ageStage,
        dueDateRaw: dueRaw ? String(dueRaw) : '',
        dueDateReadable: dueRaw ? AppUtils.formatReadableDateWithDay_(dueRaw, timeZone) : '',
        givenDateReadable: givenRaw ? AppUtils.formatReadableDateWithDay_(givenRaw, timeZone) : '',
        done: done,
        inactive: inactive,
        status: status,
        isOverdue: isOverdue,
        isDueSoon: isDueSoon,
        route: String(r['Type / Route'] || r['Route'] || '').trim(),
        channel: String(r['Opted Channel'] || r['Hybrid Plan'] || '').trim(),
        notes: String(r['Notes / Reminders'] || r['Notes'] || '').trim(),
        brand: String(r['Brand Name'] || '').trim(),
        manufacturer: String(r['Manufacturer'] || '').trim(),
        batchNo: String(r['Batch No.'] || '').trim(),
        placeDoctor: placeDoctor,
        rowIndex: r._rowIndex || null,
        sortKey: parseImmunisationSortKey_(r, idx),
        order: idx
      };
    });

    items.sort(function(a, b) {
      if (a.sortKey !== b.sortKey) return a.sortKey - b.sortKey;
      return a.order - b.order;
    });

    var activeItems = items.filter(function(x) { return !x.inactive; });
    var inactiveItems = items.filter(function(x) { return x.inactive; });
    var doneItems = activeItems.filter(function(x) { return x.done; });
    var pendingItems = activeItems.filter(function(x) { return !x.done; });
    var overdueCount = pendingItems.filter(function(x) { return x.isOverdue; }).length;
    var upcomingCount = pendingItems.length - overdueCount;

    var visitMap = Object.create(null);
    var visits = [];
    pendingItems.forEach(function(it) {
      var vKey = (it.ageStage || 'Scheduled Visit') + '|' + (it.dueDateRaw || '');
      if (!visitMap[vKey]) {
        visitMap[vKey] = {
          key: vKey,
          ageStage: it.ageStage || 'Scheduled Visit',
          dueDateRaw: it.dueDateRaw,
          dueDateReadable: it.dueDateReadable,
          isOverdue: false,
          isDueSoon: false,
          status: it.status,
          vaccines: []
        };
        visits.push(visitMap[vKey]);
      }
      var vg = visitMap[vKey];
      vg.vaccines.push(it);
      if (it.isOverdue) { vg.isOverdue = true; vg.status = 'Overdue'; }
      else if (it.isDueSoon && !vg.isOverdue) { vg.isDueSoon = true; vg.status = 'Due Soon'; }
    });

    var overdueVisits = visits.filter(function(v) { return v.isOverdue; });
    var upcomingVisits = visits.filter(function(v) { return !v.isOverdue; });
    var nextVisit = overdueVisits[0] || upcomingVisits[0] || null;
    var nextUpcomingVisit = upcomingVisits[0] || null;

    var nextSummaryTitle = '';
    if (nextVisit && nextVisit.vaccines.length > 0) {
      var firstV = nextVisit.vaccines[0].vaccineName;
      nextSummaryTitle = nextVisit.vaccines.length > 1
        ? (firstV + ' (+' + (nextVisit.vaccines.length - 1) + ' more)')
        : firstV;
    }

    return {
      total: activeItems.length,
      allRowsTotal: items.length,
      inactiveCount: inactiveItems.length,
      done: doneItems.length,
      overdue: overdueCount,
      upcoming: upcomingCount,
      pct: activeItems.length > 0 ? Math.round((doneItems.length / activeItems.length) * 100) : 0,
      nextVisit: nextVisit,
      nextUpcomingVisit: nextUpcomingVisit,
      overdueVisitCount: overdueVisits.length,
      nextSummaryTitle: nextSummaryTitle,
      pendingItems: pendingItems,
      items: items
    };
  }

  function buildFinancialReality_(config, sections) {
    var reality = {
      surplusMonthly: 0,
      comfortablePush: 5000,
      stepUpPct: 10,
      schoolingBuffer: 0,
      tentativeStartDate: '2026-12-01',
      actualStartDate: 'Not Started Yet',
      effectiveStartDate: '2026-12-01',
      yearsTo18: 17.9,
      yearsTo21: 20.9,
      realisticCorpus18: 0,
      realisticCorpus21: 0,
      age18CoveragePct: 0,
      age18Target: 7992039,
      age21Target: 17618418,
      baseReturnPct: 12,
      plannedMonthly: 3500
    };

    var dobIso = SpreadsheetRepository.getCentralDob_(config.settings);
    if (dobIso) {
      var dob = new Date(dobIso);
      if (!isNaN(dob.getTime())) {
        var now = new Date();
        var age18Date = new Date(dob.getFullYear() + 18, dob.getMonth(), dob.getDate());
        var age21Date = new Date(dob.getFullYear() + 21, dob.getMonth(), dob.getDate());
        reality.yearsTo18 = Math.max(1, Number(((age18Date - now) / (365.25 * 86400000)).toFixed(1)));
        reality.yearsTo21 = Math.max(1, Number(((age21Date - now) / (365.25 * 86400000)).toFixed(1)));
      }
    }

    var goalsSec = findSection_(sections, 'FINANCIAL_GOALS');
    if (goalsSec && goalsSec.rows && goalsSec.rows.length > 0) {
      var sum18 = 0;
      var sum21 = 0;
      goalsSec.rows.forEach(function(r) {
        var cost = Number(r['Future Estimated Cost']) || 0;
        var tAge = Number(r['Target Age']) || 21;
        if (tAge <= 18) sum18 += cost;
        else sum21 += cost;
      });
      if (sum18 > 0) reality.age18Target = Math.round(sum18);
      if (sum21 > 0) reality.age21Target = Math.round(sum21);
    }

    if (typeof SpreadsheetRepository.readRangeGrid_ === 'function') {
      var fGrid = SpreadsheetRepository.readRangeGrid_('FINANCIAL PLANNING', 'A43:C54');
      var kv = {};
      (fGrid || []).forEach(function(row) {
        var k = String(row[0] || '').trim();
        if (k) kv[k] = String(row[1] || '').trim();
      });
      var parseNum = function(s) {
        var n = parseFloat(String(s || '').replace(/[^\d.-]/g, ''));
        return isNaN(n) ? null : n;
      };
      if (kv['Monthly Household Surplus / Capacity (Optional)'] !== undefined) {
        var sur = parseNum(kv['Monthly Household Surplus / Capacity (Optional)']);
        if (sur !== null) reality.surplusMonthly = sur;
      }
      if (kv['Comfortable Monthly Push for Child'] !== undefined) {
        var push = parseNum(kv['Comfortable Monthly Push for Child']);
        if (push !== null && push > 0) reality.comfortablePush = push;
      }
      if (kv['Annual SIP Step-Up %'] !== undefined) {
        var su = parseNum(kv['Annual SIP Step-Up %']);
        if (su !== null) reality.stepUpPct = su <= 1 ? Math.round(su * 100) : Math.round(su);
      }
      if (kv['Schooling & Early Buffer (Ages 3-17)'] !== undefined) {
        var sb = parseNum(kv['Schooling & Early Buffer (Ages 3-17)']);
        if (sb !== null) reality.schoolingBuffer = sb;
      }
      if (kv['Tentative Planned Start Date']) reality.tentativeStartDate = kv['Tentative Planned Start Date'];
      if (kv['Actual Start Date (Auto)']) reality.actualStartDate = kv['Actual Start Date (Auto)'];
      if (kv['Effective Planning Start Date']) reality.effectiveStartDate = kv['Effective Planning Start Date'];
      if (kv['Years Remaining to Age 18']) {
        var y18 = parseNum(kv['Years Remaining to Age 18']);
        if (y18 !== null && y18 > 0) reality.yearsTo18 = y18;
      }
      if (kv['Years Remaining to Age 21']) {
        var y21 = parseNum(kv['Years Remaining to Age 21']);
        if (y21 !== null && y21 > 0) reality.yearsTo21 = y21;
      }
    }

    var computeStepUp = function(monthly, annualStepPct, annualReturnPct, years) {
      var r = annualReturnPct / 100;
      var g = annualStepPct / 100;
      if (Math.abs(r - g) < 0.0005) {
        return Math.round(monthly * 12 * years * Math.pow(1 + r, years - 1));
      }
      return Math.round(monthly * 12 * ((Math.pow(1 + r, years) - Math.pow(1 + g, years)) / (r - g)));
    };

    reality.realisticCorpus18 = computeStepUp(reality.comfortablePush, reality.stepUpPct, reality.baseReturnPct, reality.yearsTo18);
    reality.realisticCorpus21 = computeStepUp(reality.comfortablePush, reality.stepUpPct, reality.baseReturnPct, reality.yearsTo21);
    reality.age18CoveragePct = reality.age18Target > 0
      ? Math.min(100, Math.round((reality.realisticCorpus18 / reality.age18Target) * 100))
      : 0;

    return reality;
  }

  function summarizeSingleDomain_(domCfg, config) {
    var timeZone = (config && config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata';
    var facts = [];
    var suggestion = domCfg.offlineRule || 'Stay calm and consistent.';

    var loadRows = function(sKey) {
      var src = findSource_(config, sKey);
      if (!src) return [];
      return SpreadsheetRepository.fetchSheetRows_(src.sheetName, src.headerRow, src.firstDataRow).rows || [];
    };

    if (domCfg.domainKey === 'HEALTH') {
      var immRows = loadRows('IMMUNISATION_SCHEDULE');
      var immSum = summarizeImmunisationRows_(immRows, timeZone, AppUtils.parseBoolean_(config.settings && config.settings.HIDE_PERSONAL_DATA, false));
      var nv = immSum.nextVisit;
      var grRows = loadRows('GROWTH_CHECKUPS');
      var measured = grRows.filter(function(r) { return r['Actual Weight (kg)']; });
      var latestGr = measured[measured.length - 1];
      facts.push(immSum.done + '/' + immSum.total + ' active vaccines done' + (nv ? '; next: ' + immSum.nextSummaryTitle + (nv.dueDateReadable ? ' (' + nv.dueDateReadable + ')' : '') : ''));
      if (latestGr) {
        facts.push('Latest weight (' + latestGr['Visit / Age Stage'] + '): ' + latestGr['Actual Weight (kg)'] + ' kg');
        suggestion = 'Keep next checkup (' + (nv ? nv.ageStage : 'upcoming') + ') measurements ready to log Weight, Length & Head Circ.';
      }
    } else if (domCfg.domainKey === 'IDENTITY_LEGAL') {
      var tlRows = loadRows('MASTER_TIMELINE');
      var docRows = loadRows('DOCUMENTS_IDENTITY');
      var tlDone = tlRows.filter(function(r) { return String(r['🔒 Status'] || '').toLowerCase() === 'done'; }).length;
      var tlOverdue = tlRows.filter(function(r) { return String(r['🔒 Status'] || '').toLowerCase() === 'overdue'; }).length;
      var docVerified = docRows.filter(function(r) { return String(r.Status || '').toLowerCase() === 'verified'; }).length;
      var nextDoc = docRows.filter(function(r) { return String(r.Status || '').toLowerCase() === 'pending'; })[0];
      facts.push(tlDone + '/' + tlRows.length + ' timeline tasks done (' + tlOverdue + ' overdue) · ' + docVerified + '/' + docRows.length + ' documents verified');
      if (nextDoc) suggestion = 'Next small closure: verify or collect "' + nextDoc['Document Name'] + '".';
    } else if (domCfg.domainKey === 'FINANCIAL') {
      var ledRows = loadRows('INVESTMENT_LEDGER');
      var reality = buildFinancialReality_(config, []);
      var actualSum = ledRows.reduce(function(acc, r) { return acc + (Number(r['Contribution Amount']) || 0); }, 0);
      facts.push('Start: ' + (reality.actualStartDate === 'Not Started Yet' ? ('Tentative ' + reality.tentativeStartDate + ' (not started yet)') : ('Started ' + reality.actualStartDate)) + ' · Actual invested: ' + formatCurrency_(actualSum, config.settings));
      suggestion = 'Pushing ' + formatCurrency_(reality.comfortablePush, config.settings) + '/mo with ' + reality.stepUpPct + '% yearly step-up projects ~' + formatCurrency_(reality.realisticCorpus18, config.settings) + ' by Age 18 (' + reality.age18CoveragePct + '% of UG+Prof need).';
    } else if (domCfg.domainKey === 'EDUCATION') {
      var eduRows = loadRows('EDUCATION_LEARNING');
      var activeEdu = eduRows.filter(function(r) { return String(r['Interest Level'] || '').toLowerCase().indexOf('not') === -1; });
      facts.push(activeEdu.length + ' of ' + eduRows.length + ' curiosity stages active (including optional home languages)');
      suggestion = activeEdu.length === 0 ? 'At early infancy, simple talking, singing & picture books are enough — zero academic pressure.' : 'Stay playful and notice what sparks joy naturally.';
    } else if (domCfg.domainKey === 'SKILLS_ACTIVITIES') {
      var skRows = loadRows('SKILLS_ACTIVITIES');
      var activeSk = skRows.filter(function(r) { return String(r['Status / Decision'] || '').toLowerCase() !== 'not introduced'; });
      facts.push(activeSk.length + ' active explorations across ' + skRows.length + ' optional interests');
    } else if (domCfg.domainKey === 'LIFE_SKILLS') {
      var lsRows = loadRows('LIFE_SKILLS');
      var activeLs = lsRows.filter(function(r) { return String(r.Readiness || '').toLowerCase().indexOf('not') === -1; });
      facts.push(activeLs.length + ' of ' + lsRows.length + ' independence & safety habits active');
    } else if (domCfg.domainKey === 'DIGITAL_AI') {
      var aiRows = loadRows('DIGITAL_AI');
      var activeAi = aiRows.filter(function(r) { return String(r['Status / Interest'] || '').toLowerCase().indexOf('not') === -1; });
      facts.push(activeAi.length + ' of ' + aiRows.length + ' human-first readiness skills active (curiosity, storytelling, patterns)');
    } else if (domCfg.domainKey === 'MINDFUL_LIVING') {
      var mlRows = loadRows('MINDFUL_LIVING');
      var practised = mlRows.filter(function(r) { return String(r['Last Practised'] || '').trim() !== ''; }).length;
      var compRows = loadRows('COMPANION_LOG');
      facts.push(mlRows.length + ' family practices (' + practised + ' logged recently) · ' + compRows.length + ' shared Companion entries');
    }

    return {
      domainKey: domCfg.domainKey,
      label: domCfg.label,
      screenKey: domCfg.screenKey,
      parentPriority: domCfg.parentPriority,
      dynamicPrompt: domCfg.dynamicPrompt,
      offlineRule: domCfg.offlineRule,
      factSummary: facts.join(' · ') || 'Ready in workbook.',
      mindfulSuggestion: suggestion
    };
  }

  function buildDomainInsightsForScreen_(upperKey, sections, config) {
    var list = (config && config.domainInsights) ? config.domainInsights : [];
    var filtered = upperKey === 'HOME'
      ? list
      : list.filter(function(d) { return String(d.screenKey || '').toUpperCase() === upperKey; });
    return filtered.map(function(d) {
      return summarizeSingleDomain_(d, config);
    });
  }

  function buildDomainSnapshot_(domainKey, config) {
    var list = (config && config.domainInsights) ? config.domainInsights : [];
    var domCfg = list.filter(function(d) { return d.domainKey === domainKey; })[0];
    if (!domCfg) return null;
    var hidePersonalData = AppUtils.parseBoolean_(config.settings && config.settings.HIDE_PERSONAL_DATA, false);
    var child = buildChildPayload_(config, hidePersonalData);
    var summary = summarizeSingleDomain_(domCfg, config);
    return {
      childStage: child.hidden ? 'Privacy Mode Active' : (child.togetherText + ' (' + child.ageFormatted + ')'),
      domain: summary
    };
  }

  function findSource_(config, sourceKey) {
    return config.sources.filter(function(s) { return s.sourceKey === sourceKey; })[0] || null;
  }

  function findSection_(sections, sourceKey) {
    return sections.filter(function(s) { return s.sourceKey === sourceKey; })[0] || null;
  }

  function countByField_(rows, header) {
    var counts = {};
    rows.forEach(function(r) {
      var k = String(r[header] || 'Other').trim();
      counts[k] = (counts[k] || 0) + 1;
    });
    return counts;
  }

  function mapCountsToPoints_(countsObj) {
    return Object.keys(countsObj).map(function(k) {
      return { label: k, value: countsObj[k] };
    });
  }

  function formatCurrency_(num, settings) {
    var sym = (settings && settings.CURRENCY_SYMBOL) || '₹';
    var n = Number(num) || 0;
    if (n >= 10000000) return sym + (n / 10000000).toFixed(2) + ' Cr';
    if (n >= 100000) return sym + (n / 100000).toFixed(2) + ' L';
    return sym + Math.round(n).toLocaleString('en-IN');
  }

  // Both the detail view and server mutations use the same column policy.
  function recordInputs_(src, headers, fields) {
    if (src.writeMode !== 'CONTROLLED_UPDATE') return [];
    return headers.filter(function(h) {
      if (!h || /^(_|🔒|WHO )/.test(h) || h === src.primaryHeader || /^(Age Stage|Target Age \(Days\)|Offset \(Days\))$/i.test(h)) return false;
      const rule = fields[h];
      return !rule || (rule.editable && rule.visible !== false);
    });
  }

  function loadSourceSection_(src, config, hidePersonalData) {
    var maxRows = (src.sourceKey === 'FINANCIAL_GOALS') ? 6 : (src.sourceKey === 'FINANCIAL_ACCOUNTS' ? 3 : (src.sourceKey === 'FINANCIAL_PROJECTIONS' ? 7 : null));
    var fetched = SpreadsheetRepository.fetchSheetRows_(src.sheetName, src.headerRow, src.firstDataRow, maxRows);
    var fieldConfigs = config.fieldsBySource[src.sourceKey] || {};

    var filteredRows = fetched.rows;
    if (src.sourceKey === 'EDUCATION_LEARNING' || src.sourceKey === 'SKILLS_ACTIVITIES') {
      filteredRows = filteredRows.filter(function(r) {
        var st = String(r['Status / Decision'] || r.Status || r['🔒 Status'] || '').trim().toLowerCase();
        return st !== 'not introduced';
      });
    }

    var safeRows = filteredRows.map(function(row) {
      return Security.redactRow_(row, fieldConfigs, hidePersonalData);
    });

    var displayFields = buildDisplayFields_(fetched.headers, fieldConfigs, safeRows);

    if (src.sortBy) {
      safeRows.sort(function(a, b) {
        var va = String(a[src.sortBy] || '');
        var vb = String(b[src.sortBy] || '');
        return src.sortDir === 'ASC' ? va.localeCompare(vb) : vb.localeCompare(va);
      });
    } else if (src.dateHeader) {
      safeRows.sort(function(a, b) {
        return String(b[src.dateHeader] || '').localeCompare(String(a[src.dateHeader] || ''));
      });
    }

    var groupOpts = src.groupByOptions && src.groupByOptions.length > 0 ? src.groupByOptions : [];
    if (groupOpts.length === 0) {
      ['Domain', 'Category', 'Age Stage', 'Status', '🔒 Status', 'Status / Decision', 'Scheme'].forEach(function(candidate) {
        if (fetched.headers.indexOf(candidate) !== -1) groupOpts.push(candidate);
      });
    }

    return {
      sourceKey: src.sourceKey,
      title: src.sheetName,
      missing: fetched.missing,
      writeMode: src.writeMode,
      editableHeaders: hidePersonalData ? [] : recordInputs_(src, fetched.headers, fieldConfigs),
      isReferenceGuide: src.sourceKey === 'CLINICAL_GUIDE',
      hideGenericCard: src.sourceKey === 'FINANCIAL_SHORTFALL',
      primaryHeader: src.primaryHeader || (displayFields[0] ? displayFields[0].headerName : ''),
      secondaryHeader: src.secondaryHeader || (displayFields[1] ? displayFields[1].headerName : ''),
      dateHeader: src.dateHeader || (fetched.headers.indexOf('Date') !== -1 ? 'Date' : ''),
      categoryHeader: src.categoryHeader,
      statusHeader: src.statusHeader || findFirstHeader_(fetched.headers, ['Status', '🔒 Status', 'Status / Decision', 'Readiness', 'Interest Level']),
      statusStyles: config.statusStylesBySource[src.sourceKey] || {},
      groupByOptions: groupOpts,
      fields: displayFields,
      rows: safeRows
    };
  }

  function findFirstHeader_(headers, candidates) {
    for (var i = 0; i < candidates.length; i++) {
      if (headers.indexOf(candidates[i]) !== -1) return candidates[i];
    }
    return '';
  }

  function buildDisplayFields_(sheetHeaders, fieldConfigs, rows) {
    var result = [];
    sheetHeaders.forEach(function(h, idx) {
      var cfg = fieldConfigs[h];
      if (cfg) {
        if (cfg.visible) {
          var copy = Object.assign({}, cfg);
          if (copy.fieldType === 'SELECT' && (!copy.options || copy.options.length === 0)) {
            copy.options = inferSelectOptions_(h, rows);
          }
          result.push(copy);
        }
      } else {
        result.push({
          headerName: h,
          displayLabel: h.replace('🔒 ', ''),
          visible: true,
          displayOrder: idx + 1,
          fieldType: 'TEXT',
          editable: false,
          required: false,
          options: []
        });
      }
    });
    result.sort(function(a, b) { return a.displayOrder - b.displayOrder; });
    return result;
  }

  function inferSelectOptions_(headerName, rows) {
    var seen = {};
    var opts = [];
    rows.forEach(function(r) {
      var v = String(r[headerName] || '').trim();
      if (v && !seen[v]) {
        seen[v] = true;
        opts.push(v);
      }
    });
    return opts;
  }

  function buildChartsForScreen_(screenKey, sections, config) {
    var screenCharts = config.charts.filter(function(c) {
      return c.screenKey.toUpperCase() === screenKey;
    });

    return screenCharts.map(function(c) {
      var section = sections.filter(function(s) { return s.sourceKey === c.sourceKey; })[0];
      var points = [];
      if (section && section.rows.length > 0) {
        section.rows.forEach(function(r) {
          var label = r[c.labelHeader];
          var val = Number(r[c.valueHeader]);
          if (label && !isNaN(val)) {
            points.push({ label: String(label), value: val });
          }
        });
      }
      return {
        chartKey: c.chartKey,
        title: c.title,
        chartType: c.chartType,
        points: points.slice(0, 12)
      };
    }).filter(function(c) { return c.points.length > 0; });
  }

  function computeLittleWins_(config) {
    if (!AppUtils.parseBoolean_(config.settings.LITTLE_WINS_ENABLED, true)) {
      return { enabled: false };
    }

    var weeksSet = {};
    var recentCount = 0;
    ['MEMORIES_MILESTONES', 'CAPABILITY_PORTFOLIO'].forEach(function(sKey) {
      var src = findSource_(config, sKey);
      if (!src) return;
      var fetched = SpreadsheetRepository.fetchSheetRows_(src.sheetName, src.headerRow, src.firstDataRow);
      fetched.rows.forEach(function(r) {
        var wk = AppUtils.getIsoWeekKey_(r.Date || r[src.dateHeader]);
        if (wk) {
          weeksSet[wk] = true;
          recentCount++;
        }
      });
    });

    var msgs = config.appreciationMessages;
    var msgIndex = Math.abs(Object.keys(weeksSet).length) % msgs.length;

    return {
      enabled: true,
      title: config.settings.LITTLE_WINS_TITLE || 'Thumbs-Up Jar · Our Little Wins',
      meaningfulWeeks: Object.keys(weeksSet).length,
      momentsCaptured: recentCount,
      affirmation: msgs[msgIndex]
    };
  }

  function saveQuickEntry_(formKey, formValues, config) {
    if (!formValues || typeof formValues !== 'object' || Array.isArray(formValues)) throw new Error('Invalid entry fields.');
    Object.keys(formValues).forEach(function(k){
      var v=formValues[k];
      if (v!==null && ['string','number','boolean'].indexOf(typeof v)===-1) throw new Error('Invalid field value.');
      if (typeof v==='string' && v.length>20000) throw new Error('Entry field is too long.');
      if (typeof v==='number' && !isFinite(v)) throw new Error('Invalid numeric field.');
    });
    var formDef = config.forms.filter(function(f) { return f.formKey === formKey; })[0];
    if (!formDef) {
      throw new Error('Quick-entry form "' + formKey + '" is not configured in APP CONFIG.');
    }

    var sourceDef = config.sources.filter(function(s) { return s.sourceKey === formDef.sourceKey; })[0];
    if (!sourceDef) {
      throw new Error('Source "' + formDef.sourceKey + '" for form "' + formKey + '" not found.');
    }

    if (sourceDef.writeMode === 'READ_ONLY') {
      throw new Error('Source "' + sourceDef.sheetName + '" is configured as READ_ONLY.');
    }

    var fieldConfigs = config.fieldsBySource[sourceDef.sourceKey] || {};
    var isUpdateMode = String(formDef.mode || '').toUpperCase().indexOf('UPDATE') !== -1;
    var editableHeaders = [];
    for (var h in fieldConfigs) {
      if (Object.prototype.hasOwnProperty.call(fieldConfigs, h) && fieldConfigs[h].editable) {
        editableHeaders.push(h);
        var isRequired = !isUpdateMode && (fieldConfigs[h].required || (formDef.requiredFieldKeys && formDef.requiredFieldKeys.indexOf(fieldConfigs[h].fieldKey) !== -1));
        if (isRequired && (formValues[h] === undefined || formValues[h] === null || String(formValues[h]).trim() === '')) {
          throw new Error('Required field "' + fieldConfigs[h].displayLabel + '" cannot be empty.');
        }
      }
    }
    var existingRowForUpdate = null;
    if (isUpdateMode && sourceDef.writeMode === 'CONTROLLED_UPDATE') {
      var peekRows = SpreadsheetRepository.fetchSheetRows_(sourceDef.sheetName, sourceDef.headerRow || 1, sourceDef.firstDataRow || 2);
      var peekIdx = Number(formValues._rowIndex);
      existingRowForUpdate = (peekRows.rows || []).filter(function(r) { return Number(r._rowIndex) === peekIdx; })[0] || null;
      var peekFormulas = (existingRowForUpdate && Array.isArray(existingRowForUpdate._formulaColumns)) ? existingRowForUpdate._formulaColumns : [];
      (peekRows.headers || []).forEach(function(hdr) {
        if (!hdr || hdr === sourceDef.primaryHeader || /^🔒/.test(hdr) || peekFormulas.indexOf(hdr) !== -1) return;
        if (Object.prototype.hasOwnProperty.call(formValues, hdr) && editableHeaders.indexOf(hdr) === -1) {
          editableHeaders.push(hdr);
        }
      });
    }

    if (editableHeaders.length === 0) {
      throw new Error('No editable fields are approved in APP CONFIG for "' + sourceDef.sourceKey + '".');
    }

    var cleanValues = Object.assign({}, formValues);
    var rIdx = Number(cleanValues._rowIndex);
    delete cleanValues._rowIndex;

    if (String(formDef.mode || '').toUpperCase().indexOf('UPDATE') !== -1) {
      if (!rIdx && sourceDef.primaryHeader && cleanValues[sourceDef.primaryHeader]) {
        rIdx = SpreadsheetRepository.findRowIndexByHeaderValue_(
          sourceDef.sheetName,
          sourceDef.headerRow || 1,
          sourceDef.firstDataRow || 2,
          sourceDef.primaryHeader,
          cleanValues[sourceDef.primaryHeader]
        );
        delete cleanValues[sourceDef.primaryHeader];
      }
      // If a derived field (such as formula-driven Done in Immunisation Schedule) is paired
      // with its source input (e.g., Given Date), drop the formula column instead of failing.
      var existingRow = (SpreadsheetRepository.fetchSheetRows_(sourceDef.sheetName, sourceDef.headerRow || 1, sourceDef.firstDataRow || 2).rows || [])
        .filter(function(r) { return Number(r._rowIndex) === Number(rIdx); })[0];
      if (existingRow && Array.isArray(existingRow._formulaColumns) && existingRow._formulaColumns.length > 0) {
        var nonFormulaKeys = Object.keys(cleanValues).filter(function(k) {
          return existingRow._formulaColumns.indexOf(k) === -1;
        });
        if (nonFormulaKeys.length > 0) {
          existingRow._formulaColumns.forEach(function(fc) { delete cleanValues[fc]; });
        }
      }
      return SpreadsheetRepository.updateRecord_(
        sourceDef.sheetName,
        sourceDef.headerRow || 1,
        sourceDef.firstDataRow || 2,
        rIdx,
        cleanValues,
        editableHeaders
      );
    }

    return SpreadsheetRepository.appendRecord_(
      sourceDef.sheetName,
      sourceDef.headerRow || 1,
      sourceDef.firstDataRow || 2,
      cleanValues,
      editableHeaders
    );
  }

  function buildSettingsPayload_(config) {
    var setupGrid = typeof SpreadsheetRepository.readRangeGrid_ === 'function'
      ? SpreadsheetRepository.readRangeGrid_('SETUP & MASTER DATA', 'B5:B24')
      : [];
    var finGrid = typeof SpreadsheetRepository.readRangeGrid_ === 'function'
      ? SpreadsheetRepository.readRangeGrid_('FINANCIAL PLANNING', 'B43:B45')
      : [];

    var cellVal = function(grid, rowOffset, fallback) {
      return (grid && grid[rowOffset] && grid[rowOffset][0] !== undefined && String(grid[rowOffset][0]).trim() !== '')
        ? String(grid[rowOffset][0]).trim()
        : fallback;
    };

    var aiInfo = typeof AIAdvisor !== 'undefined'
      ? AIAdvisor.getGeminiConfig_(config && config.settings)
      : { configured: false, enabled: false, model: 'gemini-2.5-flash' };

    return {
      settings: Security.publicSettings_((config && config.settings) || {}),
      canManageGemini: Security.isWorkbookOwner_(),
      domainInsights: (config && config.domainInsights ? config.domainInsights : []).map(function(d) {
        return Object.assign({}, d);
      }),
      profile: {
        childName: cellVal(setupGrid, 0, ''),
        dob: SpreadsheetRepository.getCentralDob_((config && config.settings) || {}) || cellVal(setupGrid, 1, ''),
        dueSoonDays: cellVal(setupGrid, 6, '30'),
        docAlertDays: cellVal(setupGrid, 7, '90'),
        plannedSsyMonthly: cellVal(setupGrid, 16, '2500'),
        plannedMfMonthly: cellVal(setupGrid, 17, '1000'),
        plannedStartDate: cellVal(setupGrid, 19, '01-Dec-2026'),
        comfortablePush: cellVal(finGrid, 0, '5000'),
        stepUpPctRaw: cellVal(finGrid, 1, '10%'),
        schoolingBuffer: cellVal(finGrid, 2, '0')
      },
      aiStatus: {
        configured: Boolean(aiInfo.configured),
        enabled: Boolean(aiInfo.enabled),
        hasApiKey: Boolean(aiInfo.hasApiKey),
        aiEnabledSetting: Boolean(aiInfo.aiEnabledSetting),
        consentSetting: Boolean(aiInfo.consentSetting),
        model: aiInfo.model || 'gemini-2.5-flash'
      }
    };
  }

  function settingsNumber_(raw, min, max, integer) {
    var value = typeof raw === 'string' ? raw.trim() : typeof raw === 'number' ? String(raw) : '';
    var n = Number(value);
    if (!/^\d+(?:\.\d+)?$/.test(value) || !Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n))) {
      throw new Error('Enter a number between ' + min + ' and ' + max + '.');
    }
    return n;
  }

  function settingsDate_(raw) {
    if (typeof raw !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new Error('Use a valid calendar date.');
    var date = new Date(raw + 'T00:00:00Z');
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== raw) throw new Error('Use a valid calendar date.');
    return date;
  }

  function saveDynamicSettings_(payload, config, role) {
    var result = { settingsUpdated: [], cellsUpdated: [], domainUpdated: null, geminiUpdated: false };

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Invalid settings.');
    var settings = payload.settings || {};
    var current = config.settings || {};
    var changesPolicy = false;
    ['AI_ENABLED','AI_EXTERNAL_PROCESSING_CONSENT','AI_INCLUDE_WORKBOOK_CONTEXT','HIDE_PERSONAL_DATA'].forEach(function(key) {
      if (settings[key] === undefined) return;
      if (!/^(true|false)$/i.test(String(settings[key]))) throw new Error('Choose an enabled or disabled privacy setting.');
      if (String(settings[key]).toLowerCase() !== String(current[key]).toLowerCase()) changesPolicy = true;
    });
    var gemini = payload.gemini || {};
    var model = String(gemini.model || '').trim();
    var apiKey = String(gemini.apiKey || '').trim();
    if (model && !/^[a-zA-Z0-9._-]{1,128}$/.test(model)) throw new Error('Invalid Gemini model name.');
    if (apiKey && (typeof gemini.apiKey !== 'string' || /\s/.test(apiKey) || apiKey.length > 512)) throw new Error('Invalid Gemini key.');
    var props = (apiKey || model) ? PropertiesService.getScriptProperties() : null;
    var changeModel = model && model !== (props.getProperty('GEMINI_MODEL') || 'gemini-2.5-flash');
    if ((apiKey || changeModel || (changesPolicy && role !== 'parent')) && !Security.isWorkbookOwner_()) {
      throw new Error('Only the workbook owner can change Gemini credentials or model. A parent or owner can change privacy and AI consent.');
    }
    if (settings.CACHE_TTL_SECONDS !== undefined) settingsNumber_(settings.CACHE_TTL_SECONDS, 60, 21600, true);

    var filtered = {};
    if (payload.settings && typeof SpreadsheetRepository.updateAppSettings_ === 'function') {
      var allowedSettingKeys = [
        'APP_NAME', 'APP_SUBTITLE', 'DEFAULT_THEME', 'AMBIENT_SKY_ENABLED',
        'HIDE_PERSONAL_DATA', 'COMPANION_ENABLED', 'AI_ENABLED',
        'LITTLE_WINS_ENABLED', 'LITTLE_WINS_TITLE', 'DAILY_QUOTE_ENDPOINT',
        'CACHE_TTL_SECONDS', 'WELCOME_MESSAGES', 'AI_EXTERNAL_PROCESSING_CONSENT',
        'AI_INCLUDE_WORKBOOK_CONTEXT'
      ];
      allowedSettingKeys.forEach(function(k) {
        if (payload.settings[k] !== undefined) filtered[k] = String(payload.settings[k]);
      });
    }
    if (payload && payload.profile && typeof SpreadsheetRepository.updateAllowedCells_ === 'function') {
      var p = payload.profile;
      var cellOps = [];
      if (p.childName !== undefined) cellOps.push({ sheetName: 'SETUP & MASTER DATA', cellA1: 'B5', value: String(p.childName).trim() });
      if (p.dob !== undefined && String(p.dob).trim()) cellOps.push({ sheetName: 'SETUP & MASTER DATA', cellA1: 'B6', value: settingsDate_(p.dob) });
      if (p.dueSoonDays !== undefined) cellOps.push({ sheetName: 'SETUP & MASTER DATA', cellA1: 'B11', value: settingsNumber_(p.dueSoonDays, 7, 180, true) });
      if (p.docAlertDays !== undefined) cellOps.push({ sheetName: 'SETUP & MASTER DATA', cellA1: 'B12', value: settingsNumber_(p.docAlertDays, 15, 365, true) });
      if (p.plannedSsyMonthly !== undefined) cellOps.push({ sheetName: 'SETUP & MASTER DATA', cellA1: 'B21', value: settingsNumber_(p.plannedSsyMonthly, 0, Number.MAX_SAFE_INTEGER, false) });
      if (p.plannedMfMonthly !== undefined) cellOps.push({ sheetName: 'SETUP & MASTER DATA', cellA1: 'B22', value: settingsNumber_(p.plannedMfMonthly, 0, Number.MAX_SAFE_INTEGER, false) });
      if (p.plannedStartDate !== undefined && String(p.plannedStartDate).trim()) cellOps.push({ sheetName: 'SETUP & MASTER DATA', cellA1: 'B24', value: settingsDate_(p.plannedStartDate) });
      if (p.comfortablePush !== undefined) cellOps.push({ sheetName: 'FINANCIAL PLANNING', cellA1: 'B43', value: settingsNumber_(p.comfortablePush, 0, Number.MAX_SAFE_INTEGER, false) });
      if (p.stepUpPctRaw !== undefined) {
        var stepText = String(p.stepUpPctRaw).trim();
        var stepNum = settingsNumber_(stepText.replace(/%$/, ''), 0, 100, false);
        cellOps.push({ sheetName: 'FINANCIAL PLANNING', cellA1: 'B44', value: stepNum > 1 || /%$/.test(stepText) ? stepNum / 100 : stepNum });
      }
      if (p.schoolingBuffer !== undefined) cellOps.push({ sheetName: 'FINANCIAL PLANNING', cellA1: 'B45', value: settingsNumber_(p.schoolingBuffer, 0, Number.MAX_SAFE_INTEGER, false) });

      if (cellOps.length > 0) {
        result.cellsUpdated = SpreadsheetRepository.updateAllowedCells_(cellOps);
      }
    }

    if (Object.keys(filtered).length > 0) {
      result.settingsUpdated = SpreadsheetRepository.updateAppSettings_(filtered);
    }

    if (payload && payload.domainInsight && payload.domainInsight.domainKey && typeof SpreadsheetRepository.updateDomainInsightConfig_ === 'function') {
      result.domainUpdated = SpreadsheetRepository.updateDomainInsightConfig_(payload.domainInsight.domainKey, payload.domainInsight);
    }

    if (apiKey || changeModel) {
      var updates = {};
      if (apiKey) updates.GEMINI_API_KEY = apiKey;
      if (changeModel) updates.GEMINI_MODEL = model;
      props.setProperties(updates);
      result.geminiUpdated = true;
    }

    SpreadsheetRepository.clearAllCaches_();
    return result;
  }

  /**
   * Builds deterministic, cross-sheet predictions & best-date recommendations
   * linking Immunisation Schedule, Growth Checkups, Master Timeline, Documents & Financial Planning.
   */
  function buildProactivePredictions_(config, timeZone, childPayload, reality, hidePersonalData) {
    if (hidePersonalData) return [];
    var tz = timeZone || 'Asia/Kolkata';
    var predictions = [];
    var loadAll = function(sKey) {
      var src = findSource_(config, sKey);
      if (!src) return [];
      return SpreadsheetRepository.fetchSheetRows_(src.sheetName, src.headerRow, src.firstDataRow).rows || [];
    };

    var immSummary = summarizeImmunisationRows_(loadAll('IMMUNISATION_SCHEDULE'), tz, false);
    var grRows = loadAll('GROWTH_CHECKUPS');
    var nextGrowth = grRows.filter(function(r) { return !r['Visit Date'] && !r['Actual Weight (kg)']; })[0];
    var nv = immSummary.nextVisit;

    if (nv && nv.vaccines && nv.vaccines.length > 0) {
      var vaccineNames = nv.vaccines.map(function(v) { return v.vaccineName; }).join(', ');
      var channelHint = nv.vaccines[0].channel ? (' (' + nv.vaccines[0].channel + ')') : '';
      var matchedGrowth = nextGrowth && (
        (nextGrowth['🔒 Target Date'] && nv.dueDateRaw && String(nextGrowth['🔒 Target Date']).slice(0, 10) === String(nv.dueDateRaw).slice(0, 10)) ||
        (nextGrowth['Visit / Age Stage'] && nv.ageStage && String(nextGrowth['Visit / Age Stage']).toLowerCase() === String(nv.ageStage).toLowerCase())
      );
      if (matchedGrowth) {
        predictions.push({
          id: 'pred_bundle_visit',
          tone: nv.isOverdue ? 'danger' : 'gold',
          emoji: '📅',
          tag: 'Best Date · Combined Visit',
          title: (nv.isOverdue ? 'Catch-Up Clinic Visit: ' : 'Combine ' + nv.ageStage + ' Visit on ') + (nv.dueDateReadable || 'Next Scheduled Date'),
          detail: 'Bundle ' + nv.vaccines.length + ' vaccine(s) (' + vaccineNames + ')' + channelHint + ' with the ' + nextGrowth['Visit / Age Stage'] + ' weight & length checkup in one trip.',
          bestDate: nv.dueDateReadable || '',
          screenKey: 'CARE',
          sourceKey: 'IMMUNISATION_SCHEDULE',
          rowIndex: nv.vaccines[0].rowIndex || null,
          rowIndices: nv.vaccines.map(function(v) { return v.rowIndex; }).filter(Boolean),
          stageLabel: nv.ageStage || '',
          vaccinesList: vaccineNames,
          growthRowIndex: nextGrowth._rowIndex || null
        });
      } else {
        predictions.push({
          id: 'pred_next_vaccine',
          tone: nv.isOverdue ? 'danger' : 'sage',
          emoji: '💉',
          tag: nv.isOverdue ? 'Catch-Up Window' : 'Optimal Vaccine Date',
          title: (nv.ageStage || 'Next Visit') + ' · ' + (nv.dueDateReadable || nv.status),
          detail: 'Scheduled doses' + channelHint + ': ' + vaccineNames + '.',
          bestDate: nv.dueDateReadable || '',
          screenKey: 'CARE',
          sourceKey: 'IMMUNISATION_SCHEDULE',
          rowIndex: nv.vaccines[0].rowIndex || null,
          rowIndices: nv.vaccines.map(function(v) { return v.rowIndex; }).filter(Boolean),
          stageLabel: nv.ageStage || '',
          vaccinesList: vaccineNames,
          growthRowIndex: null
        });
      }
    }

    var tlRows = loadAll('MASTER_TIMELINE');
    var openTl = tlRows.filter(function(r) {
      var st = String(r['🔒 Status'] || r.Status || '').toLowerCase();
      return st === 'overdue' || st === 'due soon';
    });
    var ssyOpen = openTl.filter(function(r) { return String(r['Task / Milestone'] || '').toLowerCase().indexOf('sukanya') !== -1; })[0];
    if (ssyOpen || (reality && String(reality.actualStartDate || '').toLowerCase().indexOf('not started') !== -1)) {
      predictions.push({
        id: 'pred_fin_best_date',
        tone: ssyOpen ? 'warning' : 'gold',
        emoji: '🪙',
        tag: 'Best Financial Window',
        title: ssyOpen ? 'Open SSY this month & deposit before the 5th' : 'Start SIP & deposit SSY before the 5th of the month',
        detail: 'Deposits made on or before the 5th earn full-month SSY interest (8.2%). Starting at ' + formatCurrency_(reality ? reality.comfortablePush : 5000, config.settings) + '/mo keeps Age-18 readiness strong.',
        bestDate: 'Before 5th of month',
        screenKey: 'FUTURE',
        sourceKey: ssyOpen ? 'MASTER_TIMELINE' : 'FINANCIAL_ACCOUNTS',
        rowIndex: ssyOpen ? (ssyOpen._rowIndex || null) : null
      });
    }

    var docRows = loadAll('DOCUMENTS_IDENTITY');
    var birthDocOk = docRows.some(function(r) {
      return String(r['Document Name'] || '').toLowerCase().indexOf('birth') !== -1 && String(r.Status || '').toLowerCase() === 'verified';
    });
    var pendingAadhaar = docRows.filter(function(r) {
      return String(r['Document Name'] || '').toLowerCase().indexOf('aadhaar') !== -1 && String(r.Status || '').toLowerCase() === 'pending';
    })[0];
    if (birthDocOk && pendingAadhaar) {
      var aadhaarTl = openTl.filter(function(r) { return String(r['Task / Milestone'] || '').toLowerCase().indexOf('aadhaar') !== -1; })[0];
      predictions.push({
        id: 'pred_doc_chain',
        tone: 'info',
        emoji: '📄',
        tag: 'Ready Next · Sequence',
        title: 'Birth Certificate ready → Apply for Baal Aadhaar',
        detail: 'No biometrics needed under age 5. ' + (aadhaarTl && aadhaarTl['🔒 Due Date'] ? ('Target window: ' + AppUtils.formatReadableDateWithDay_(aadhaarTl['🔒 Due Date'], tz) + '.') : 'Link to parent Aadhaar when ready.'),
        bestDate: aadhaarTl && aadhaarTl['🔒 Due Date'] ? AppUtils.formatReadableDateWithDay_(aadhaarTl['🔒 Due Date'], tz) : '',
        screenKey: 'FUTURE',
        sourceKey: 'DOCUMENTS_IDENTITY',
        rowIndex: pendingAadhaar._rowIndex || null
      });
    }

    return predictions.slice(0, 4);
  }

  /**
   * Single-tap completion for supported sheets. Inspects _formulaColumns on the target row
   * so derived formula cells (like formula-driven Done) are preserved automatically.
   */
  function quickCompleteRecord_(sourceKey, rowIndex, config) {
    var key = String(sourceKey || '').toUpperCase();
    var rIdx = Number(rowIndex);
    if (!key || !Number.isInteger(rIdx) || rIdx < 2) {
      throw new Error('Invalid record reference for quick completion.');
    }
    var sourceDef = findSource_(config, key);
    if (!sourceDef) {
      throw new Error('Source "' + key + '" is not configured in APP CONFIG.');
    }
    if (sourceDef.writeMode === 'READ_ONLY') {
      throw new Error('Source "' + sourceDef.sheetName + '" is read-only.');
    }

    var timeZone = (config && config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata';
    var todayIso = AppUtils.formatIsoDate_(new Date(), timeZone);
    var fetched = SpreadsheetRepository.fetchSheetRows_(sourceDef.sheetName, sourceDef.headerRow || 1, sourceDef.firstDataRow || 2);
    var targetRow = (fetched.rows || []).filter(function(r) { return Number(r._rowIndex) === rIdx; })[0];
    if (!targetRow) {
      throw new Error('Record #' + rIdx + ' not found. Please refresh.');
    }
    var formulas = Array.isArray(targetRow._formulaColumns) ? targetRow._formulaColumns : [];
    var fieldConfigs = config.fieldsBySource[key] || {};
    var editableHeaders = Object.keys(fieldConfigs).filter(function(h) { return fieldConfigs[h] && fieldConfigs[h].editable; });
    if (editableHeaders.length === 0) {
      editableHeaders = fetched.headers.filter(function(h) { return formulas.indexOf(h) === -1; });
    }

    var updates = {};
    if (key === 'IMMUNISATION_SCHEDULE') {
      if (fetched.headers.indexOf('Given Date') !== -1 && formulas.indexOf('Given Date') === -1) {
        updates['Given Date'] = todayIso;
        if (editableHeaders.indexOf('Given Date') === -1) editableHeaders.push('Given Date');
      }
      if (fetched.headers.indexOf('Done') !== -1 && formulas.indexOf('Done') === -1) {
        updates['Done'] = true;
        if (editableHeaders.indexOf('Done') === -1) editableHeaders.push('Done');
      }
    } else if (key === 'MASTER_TIMELINE') {
      if (fetched.headers.indexOf('Completed Date') !== -1 && formulas.indexOf('Completed Date') === -1) {
        updates['Completed Date'] = todayIso;
        if (editableHeaders.indexOf('Completed Date') === -1) editableHeaders.push('Completed Date');
      }
    } else if (key === 'GROWTH_CHECKUPS') {
      if (fetched.headers.indexOf('Visit Date') !== -1 && formulas.indexOf('Visit Date') === -1) {
        updates['Visit Date'] = todayIso;
        if (editableHeaders.indexOf('Visit Date') === -1) editableHeaders.push('Visit Date');
      }
    } else if (key === 'DOCUMENTS_IDENTITY') {
      if (fetched.headers.indexOf('Status') !== -1 && formulas.indexOf('Status') === -1) {
        updates['Status'] = 'Verified';
        if (editableHeaders.indexOf('Status') === -1) editableHeaders.push('Status');
      }
    } else if (key === 'MINDFUL_LIVING') {
      if (fetched.headers.indexOf('Last Practised') !== -1 && formulas.indexOf('Last Practised') === -1) {
        updates['Last Practised'] = todayIso;
        if (editableHeaders.indexOf('Last Practised') === -1) editableHeaders.push('Last Practised');
      }
    }

    if (Object.keys(updates).length === 0) {
      throw new Error('No editable completion field found for "' + sourceDef.sheetName + '". Use Edit Details instead.');
    }

    var previousValues = {};
    Object.keys(updates).forEach(function(colName) {
      var prev = targetRow[colName];
      previousValues[colName] = (prev === undefined || prev === null) ? '' : prev;
    });

    var res = SpreadsheetRepository.updateRecord_(
      sourceDef.sheetName,
      sourceDef.headerRow || 1,
      sourceDef.firstDataRow || 2,
      rIdx,
      updates,
      editableHeaders
    );
    res.previousValues = previousValues;
    res.sourceKey = key;
    return res;
  }

  function quickCompleteVisit_(sourceKey, rowIndices, config) {
    var list = Array.isArray(rowIndices) ? rowIndices.slice(0, 10) : [];
    if (list.length === 0) throw new Error('No visit rows supplied.');
    var results = [];
    for (var i = 0; i < list.length; i++) {
      results.push(quickCompleteRecord_(sourceKey, list[i], config));
    }
    return { completedCount: results.length, updates: results };
  }

  /**
   * Reverts a recent 1-tap completion using the exact prior non-formula field snapshot.
   */
  function undoQuickCompleteBatch_(items, config) {
    var list = Array.isArray(items) ? items.slice(0, 12) : [];
    if (list.length === 0) throw new Error('Nothing to undo.');
    var restored = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i] || {};
      var key = String(item.sourceKey || '').toUpperCase();
      var rIdx = Number(item.rowIndex);
      var prev = item.previousValues;
      if (!key || !Number.isInteger(rIdx) || rIdx < 2 || !prev || typeof prev !== 'object') {
        throw new Error('Invalid undo payload.');
      }
      var sourceDef = findSource_(config, key);
      if (!sourceDef || sourceDef.writeMode === 'READ_ONLY') {
        throw new Error('Source "' + key + '" cannot be modified.');
      }
      var fetched = SpreadsheetRepository.fetchSheetRows_(sourceDef.sheetName, sourceDef.headerRow || 1, sourceDef.firstDataRow || 2);
      var targetRow = (fetched.rows || []).filter(function(r) { return Number(r._rowIndex) === rIdx; })[0];
      if (!targetRow) throw new Error('Record #' + rIdx + ' no longer exists.');
      var formulas = Array.isArray(targetRow._formulaColumns) ? targetRow._formulaColumns : [];
      var fieldConfigs = config.fieldsBySource[key] || {};
      var editableHeaders = Object.keys(fieldConfigs).filter(function(h) { return fieldConfigs[h] && fieldConfigs[h].editable; });
      if (editableHeaders.length === 0) editableHeaders = fetched.headers.filter(function(h) { return formulas.indexOf(h) === -1; });

      var restoreUpdates = {};
      Object.keys(prev).forEach(function(col) {
        if (formulas.indexOf(col) !== -1 || fetched.headers.indexOf(col) === -1) return;
        if (editableHeaders.indexOf(col) === -1) editableHeaders.push(col);
        restoreUpdates[col] = prev[col] === null || prev[col] === undefined ? '' : prev[col];
      });
      if (Object.keys(restoreUpdates).length > 0) {
        restored.push(SpreadsheetRepository.updateRecord_(
          sourceDef.sheetName,
          sourceDef.headerRow || 1,
          sourceDef.firstDataRow || 2,
          rIdx,
          restoreUpdates,
          editableHeaders
        ));
      }
    }
    return { restoredCount: restored.length, restored: restored };
  }

  /**
   * Commits a combined Pediatric Clinic Visit (selected vaccines + optional Growth checkup metrics)
   * in one user action while preserving all formula cells.
   */
  function saveClinicVisitBundle_(bundle, config) {
    if (!bundle || typeof bundle !== 'object') throw new Error('Invalid clinic visit bundle.');
    var timeZone = (config && config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata';
    var rawDate = String(bundle.visitDate || '').trim();
    var visitDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : AppUtils.formatIsoDate_(new Date(), timeZone);
    var doctorPlace = bundle.doctorPlace ? String(bundle.doctorPlace).trim().slice(0, 140) : '';
    var notes = bundle.notes ? String(bundle.notes).trim().slice(0, 500) : '';
    var vaccineRows = Array.isArray(bundle.vaccineRowIndices) ? bundle.vaccineRowIndices.slice(0, 10) : [];

    var completedVaccines = 0;
    var rollbackItems = [];
    var immDef = findSource_(config, 'IMMUNISATION_SCHEDULE');
    if (immDef && immDef.writeMode !== 'READ_ONLY' && vaccineRows.length > 0) {
      var immFetched = SpreadsheetRepository.fetchSheetRows_(immDef.sheetName, immDef.headerRow || 1, immDef.firstDataRow || 2);
      var immFields = config.fieldsBySource.IMMUNISATION_SCHEDULE || {};
      var immEditable = Object.keys(immFields).filter(function(h) { return immFields[h] && immFields[h].editable; });
      if (immEditable.length === 0) immEditable = immFetched.headers.slice();

      for (var i = 0; i < vaccineRows.length; i++) {
        var rIdx = Number(vaccineRows[i]);
        if (!Number.isInteger(rIdx) || rIdx < 2) continue;
        var row = (immFetched.rows || []).filter(function(r) { return Number(r._rowIndex) === rIdx; })[0];
        if (!row) continue;
        var formulas = Array.isArray(row._formulaColumns) ? row._formulaColumns : [];
        var updates = {};
        if (immFetched.headers.indexOf('Given Date') !== -1 && formulas.indexOf('Given Date') === -1) {
          updates['Given Date'] = visitDate;
          if (immEditable.indexOf('Given Date') === -1) immEditable.push('Given Date');
        }
        if (immFetched.headers.indexOf('Done') !== -1 && formulas.indexOf('Done') === -1) {
          updates['Done'] = true;
          if (immEditable.indexOf('Done') === -1) immEditable.push('Done');
        }
        if (doctorPlace) {
          var placeCol = immFetched.headers.filter(function(h) { return /place|doctor|clinic|hospital/i.test(h) && formulas.indexOf(h) === -1; })[0];
          if (placeCol) {
            updates[placeCol] = doctorPlace;
            if (immEditable.indexOf(placeCol) === -1) immEditable.push(placeCol);
          }
        }
        if (notes && immFetched.headers.indexOf('Notes') !== -1 && formulas.indexOf('Notes') === -1) {
          updates['Notes'] = notes;
          if (immEditable.indexOf('Notes') === -1) immEditable.push('Notes');
        }
        if (Object.keys(updates).length > 0) {
          var prev = {};
          Object.keys(updates).forEach(function(k) { prev[k] = row[k] === undefined || row[k] === null ? '' : row[k]; });
          SpreadsheetRepository.updateRecord_(immDef.sheetName, immDef.headerRow || 1, immDef.firstDataRow || 2, rIdx, updates, immEditable);
          rollbackItems.push({ sourceKey: 'IMMUNISATION_SCHEDULE', rowIndex: rIdx, previousValues: prev });
          completedVaccines++;
        }
      }
    }

    var growthUpdated = false;
    var gIdx = Number(bundle.growthRowIndex);
    var gDef = findSource_(config, 'GROWTH_CHECKUPS');
    if (gDef && gDef.writeMode !== 'READ_ONLY' && Number.isInteger(gIdx) && gIdx >= 2) {
      var gFetched = SpreadsheetRepository.fetchSheetRows_(gDef.sheetName, gDef.headerRow || 1, gDef.firstDataRow || 2);
      var gRow = (gFetched.rows || []).filter(function(r) { return Number(r._rowIndex) === gIdx; })[0];
      if (gRow) {
        var gFormulas = Array.isArray(gRow._formulaColumns) ? gRow._formulaColumns : [];
        var gFields = config.fieldsBySource.GROWTH_CHECKUPS || {};
        var gEditable = Object.keys(gFields).filter(function(h) { return gFields[h] && gFields[h].editable; });
        if (gEditable.length === 0) gEditable = gFetched.headers.filter(function(h) { return gFormulas.indexOf(h) === -1; });
        var gUpdates = {};
        if (gFetched.headers.indexOf('Visit Date') !== -1 && gFormulas.indexOf('Visit Date') === -1) {
          gUpdates['Visit Date'] = visitDate;
          if (gEditable.indexOf('Visit Date') === -1) gEditable.push('Visit Date');
        }
        var wNum = parseFloat(String(bundle.weightKg || '').trim());
        if (isFinite(wNum) && wNum > 0.3 && wNum < 60) {
          var wCol = gFetched.headers.filter(function(h) { return /weight/i.test(h) && gFormulas.indexOf(h) === -1; })[0];
          if (wCol) { gUpdates[wCol] = wNum; if (gEditable.indexOf(wCol) === -1) gEditable.push(wCol); }
        }
        var hNum = parseFloat(String(bundle.heightCm || '').trim());
        if (isFinite(hNum) && hNum > 20 && hNum < 200) {
          var hCol = gFetched.headers.filter(function(h) { return /length|height/i.test(h) && gFormulas.indexOf(h) === -1; })[0];
          if (hCol) { gUpdates[hCol] = hNum; if (gEditable.indexOf(hCol) === -1) gEditable.push(hCol); }
        }
        if (notes) {
          var nCol = gFetched.headers.filter(function(h) { return /note|remark|observation/i.test(h) && gFormulas.indexOf(h) === -1; })[0];
          if (nCol) { gUpdates[nCol] = notes; if (gEditable.indexOf(nCol) === -1) gEditable.push(nCol); }
        }
        if (Object.keys(gUpdates).length > 0) {
          var gPrev = {};
          Object.keys(gUpdates).forEach(function(k) { gPrev[k] = gRow[k] === undefined || gRow[k] === null ? '' : gRow[k]; });
          SpreadsheetRepository.updateRecord_(gDef.sheetName, gDef.headerRow || 1, gDef.firstDataRow || 2, gIdx, gUpdates, gEditable);
          rollbackItems.push({ sourceKey: 'GROWTH_CHECKUPS', rowIndex: gIdx, previousValues: gPrev });
          growthUpdated = true;
        }
      }
    }

    if (completedVaccines === 0 && !growthUpdated) {
      throw new Error('No editable vaccine or growth cells matched for this visit.');
    }
    return { visitDate: visitDate, completedVaccines: completedVaccines, growthUpdated: growthUpdated, rollbackItems: rollbackItems };
  }

  /**
   * Syncs personal view/role preferences per Google user (no PII or sheet mutations).
   */
  function getUserMemberPreferences_() {
    try {
      if (typeof PropertiesService === 'undefined' || !PropertiesService.getUserProperties) return null;
      var raw = PropertiesService.getUserProperties().getProperty('GT_MEMBER_PREFS_V1');
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Collects completed vaccines, checkups, milestones, memories, and wins recorded today in the sheet.
   */
  function buildCompletedToday_(config, timeZone, hidePersonalData) {
    if (hidePersonalData) return [];
    var tz = timeZone || 'Asia/Kolkata';
    var todayIso = AppUtils.formatIsoDate_(new Date(), tz);
    var items = [];
    var pushIfToday = function(dateVal, title, category, screenKey) {
      if (!dateVal) return;
      var iso = /^\d{4}-\d{2}-\d{2}/.test(String(dateVal).trim())
        ? String(dateVal).trim().slice(0, 10)
        : AppUtils.formatIsoDate_(dateVal, tz);
      if (iso === todayIso && title) {
        items.push({ title: String(title), category: category, screenKey: screenKey });
      }
    };
    var loadAll = function(sKey) {
      var src = findSource_(config, sKey);
      if (!src) return [];
      return SpreadsheetRepository.fetchSheetRows_(src.sheetName, src.headerRow, src.firstDataRow).rows || [];
    };

    loadAll('IMMUNISATION_SCHEDULE').forEach(function(r) {
      if (r['Given Date']) pushIfToday(r['Given Date'], r['Vaccine Name'], 'Vaccine · ' + (r['Age Stage'] || 'Done'), 'CARE');
    });
    loadAll('GROWTH_CHECKUPS').forEach(function(r) {
      if (r['Visit Date']) pushIfToday(r['Visit Date'], (r['Visit / Age Stage'] || 'Checkup') + (r['Actual Weight (kg)'] ? (' · ' + r['Actual Weight (kg)'] + ' kg') : ''), 'Growth Checkup', 'CARE');
    });
    loadAll('MASTER_TIMELINE').forEach(function(r) {
      if (r['Completed Date']) pushIfToday(r['Completed Date'], r['Task / Milestone'], 'Milestone Completed', 'FUTURE');
    });
    loadAll('MEMORIES_MILESTONES').forEach(function(r) {
      pushIfToday(r.Date, r['Milestone / Experience'], 'Memory', 'JOURNAL');
    });
    loadAll('CAPABILITY_PORTFOLIO').forEach(function(r) {
      pushIfToday(r.Date, r['Small Win'] || r['Chosen Challenge'], 'Small Win', 'JOURNAL');
    });
    loadAll('HEALTH_HISTORY').forEach(function(r) {
      pushIfToday(r.Date, r['Visit / Event'], 'Health Note', 'CARE');
    });
    loadAll('COMPANION_LOG').forEach(function(r) {
      pushIfToday(r.Date, r.Entry, r.Type || 'Living Studio', 'HOME');
    });
    return items.slice(0, 20);
  }

  /**
   * Direct controlled-update writer for any editable non-formula column on any CONTROLLED_UPDATE source
   * (supports modifying or reopening completed items without requiring an entry in E. QUICK ACTION REGISTRY).
   */
  function updateSourceRecord_(sourceKey, rowIndex, formValues, config) {
    var key = String(sourceKey || '').toUpperCase();
    var rIdx = Number(rowIndex);
    if (!key || !Number.isInteger(rIdx) || rIdx < 2) throw new Error('Invalid record reference.');
    var sourceDef = findSource_(config, key);
    if (!sourceDef) throw new Error('Source "' + key + '" not found.');
    if (sourceDef.writeMode === 'READ_ONLY' || sourceDef.writeMode === 'APPEND_ONLY') {
      throw new Error('Source "' + sourceDef.sheetName + '" does not allow row updates.');
    }
    var fetched = SpreadsheetRepository.fetchSheetRows_(sourceDef.sheetName, sourceDef.headerRow || 1, sourceDef.firstDataRow || 2);
    var targetRow = (fetched.rows || []).filter(function(r) { return Number(r._rowIndex) === rIdx; })[0];
    if (!targetRow) throw new Error('Record #' + rIdx + ' not found. Please refresh.');
    var formulas = Array.isArray(targetRow._formulaColumns) ? targetRow._formulaColumns : [];
    if (AppUtils.parseBoolean_((config.settings||{}).HIDE_PERSONAL_DATA, false))
      throw new Error('Personal records are hidden.');
    var editableHeaders = recordInputs_(sourceDef, fetched.headers, (config.fieldsBySource||{})[key]||{});
    var cleanValues = {};
    Object.keys(formValues || {}).forEach(function(k) {
      if (k === '_rowIndex' || k === '_expected') return;
      if (formulas.indexOf(k) !== -1 || editableHeaders.indexOf(k) === -1) return;
      var v = formValues[k];
      if (!['string','boolean','number'].includes(typeof v)) throw Error('Invalid value.');
      if (k === 'Done' && typeof v !== 'boolean') throw Error('Invalid completion state.');
      if (/date/i.test(k) && v !== '') {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw Error('Use a valid date.');
        const zone = SpreadsheetRepository.getSpreadsheet_().getSpreadsheetTimeZone();
        const parsed = Utilities.parseDate(v,zone,'yyyy-MM-dd');
        if (Utilities.formatDate(parsed,zone,'yyyy-MM-dd') !== v ||
            (k === 'Given Date' && v > Utilities.formatDate(new Date(), zone, 'yyyy-MM-dd'))) throw Error('Check the date.');
        v = parsed;
      }
      cleanValues[k] = v;
    });
    if (Object.keys(cleanValues).length === 0) throw new Error('No editable changes to save.');
    return SpreadsheetRepository.updateRecord_(
      sourceDef.sheetName,
      sourceDef.headerRow || 1,
      sourceDef.firstDataRow || 2,
      rIdx,
      cleanValues,
      editableHeaders,
      formValues._expected
    );
  }

  function saveUserMemberPreferences_(prefs) {
    if (!prefs || typeof prefs !== 'object' || Array.isArray(prefs)) throw new Error('Invalid member preferences.');
    var clean = {
      familyRole: String(prefs.familyRole || 'parent').replace(/[^a-z_]/g, '').slice(0, 24) || 'parent',
      familyMemberName: String(prefs.familyMemberName || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 40),
      palette: String(prefs.palette || 'starlight').replace(/[^a-z]/g, '').slice(0, 20) || 'starlight',
      universeMode: String(prefs.universeMode || 'rhythm').replace(/[^a-z]/g, '').slice(0, 16) || 'rhythm',
      background: String(prefs.background || 'galaxy').replace(/[^a-z]/g, '').slice(0, 20) || 'galaxy',
      theme: prefs.theme === 'light' ? 'light' : 'dark'
    };
    if (typeof PropertiesService !== 'undefined' && PropertiesService.getUserProperties) {
      PropertiesService.getUserProperties().setProperty('GT_MEMBER_PREFS_V1', JSON.stringify(clean));
    }
    return clean;
  }

  /**
   * Builds a compact, de-identified operational summary of the linked workbook tabs
   * and APP CONFIG dynamic prompts for optional Stage 2 Gemini guidance when consented.
   */
  function buildWorkbookOperationalContext_(config) {
    var hidePersonalData = AppUtils.parseBoolean_(config && config.settings && config.settings.HIDE_PERSONAL_DATA, false);
    if (hidePersonalData) return null;
    var timeZone = (config && config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata';
    var child = buildChildPayload_(config, false);
    var reality = buildFinancialReality_(config, []);
    var predictions = buildProactivePredictions_(config, timeZone, child, reality, false);
    var immSrc = findSource_(config, 'IMMUNISATION_SCHEDULE');
    var immSummary = immSrc
      ? summarizeImmunisationRows_(SpreadsheetRepository.fetchSheetRows_(immSrc.sheetName, immSrc.headerRow, immSrc.firstDataRow).rows, timeZone, false)
      : null;
    var domainPrompts = (config && config.domainInsights ? config.domainInsights : [])
      .filter(function(d) { return d.enabled !== false; })
      .map(function(d) {
        return d.label + ' [' + (d.sourceKeys || []).join(',') + ']: ' + (d.dynamicPrompt || d.parentPriority || '');
      });

    return {
      schemaMap: 'Central DOB anchors Immunisation Schedule (Offset Days), Growth Checkups (Target Age Days), Master Timeline (Target Age Months), Documents (Expiry/Renewal), Financial Planning (Years to 18/21). Education, Skills, Life Skills, Digital/AI, Mindful Living, Memories, Capabilities and Companion Log capture daily life without pressure.',
      ageStage: child.ageFormatted || 'Active stage',
      totalMonths: child.totalMonths,
      immunisation: immSummary ? {
        done: immSummary.done,
        total: immSummary.total,
        overdue: immSummary.overdue,
        nextVisitStage: immSummary.nextVisit ? immSummary.nextVisit.ageStage : '',
        nextVisitDate: immSummary.nextVisit ? immSummary.nextVisit.dueDateReadable : '',
        nextVaccines: immSummary.nextVisit ? immSummary.nextVisit.vaccines.map(function(v) { return v.vaccineName; }) : []
      } : null,
      predictions: predictions.map(function(p) {
        return { tag: p.tag, title: p.title, detail: p.detail, bestDate: p.bestDate };
      }),
      domainPrompts: domainPrompts
    };
  }

  return {
    FAMILY_RULES: FAMILY_RULES,
    DAILY_REFLECTION_PROMPTS: DAILY_REFLECTION_PROMPTS,
    fetchDailyVedicQuote_: fetchDailyVedicQuote_,
    fetchAllScreensPayload_: fetchAllScreensPayload_,
    fetchScreenPayload_: fetchScreenPayload_,
    getScreensWithRoadmap_: getScreensWithRoadmap_,
    buildAdvisorSnapshot_: buildAdvisorSnapshot_,
    buildDomainSnapshot_: buildDomainSnapshot_,
    buildLivingStory_: buildLivingStory_,
    buildFinancialReality_: buildFinancialReality_,
    buildCompanionContext_: buildCompanionContext_,
    buildSettingsPayload_: buildSettingsPayload_,
    saveDynamicSettings_: saveDynamicSettings_,
    saveQuickEntry_: saveQuickEntry_,
    quickCompleteRecord_: quickCompleteRecord_,
    quickCompleteVisit_: quickCompleteVisit_,
    undoQuickCompleteBatch_: undoQuickCompleteBatch_,
    saveClinicVisitBundle_: saveClinicVisitBundle_,
    getUserMemberPreferences_: getUserMemberPreferences_,
    saveUserMemberPreferences_: saveUserMemberPreferences_,
    updateSourceRecord_: updateSourceRecord_,
    buildCompletedToday_: buildCompletedToday_,
    buildProactivePredictions_: buildProactivePredictions_,
    buildWorkbookOperationalContext_: buildWorkbookOperationalContext_,
    summarizeImmunisationRows_: summarizeImmunisationRows_
  };

})();
