/**
 * Growing Together — Config-Driven Data Aggregation, Analytics, Quotes & Write Service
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
      slok: 'କର୍ମଣ୍ୟେବାଧିକାରସ୍ତେ ମା ଫଲେଷୁ କଦାଚନ।\nମା କର୍ମଫଲହେତୁର୍ଭୂର୍ମା ତେ ସଙ୍ଗୋଽସ୍ତ୍ୱକର୍ମଣି॥',
      transliteration: 'karmaṇy-evādhikāras te mā phaleṣu kadācana |\nmā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi ||',
      translation: 'ତୁମର କେବଳ ନିଜର କର୍ତ୍ତବ୍ୟ କର୍ମ କରିବାରେ ହିଁ ଅଧିକାର ଅଛି, କର୍ମର ଫଳରେ କେବେ ନୁହେଁ। ତୁମେ କର୍ମଫଳର କାରଣ ହୁଅ ନାହିଁ କିମ୍ବା ଅକର୍ମରେ (କର୍ମ ନ କରିବାରେ) ତୁମର ଆସକ୍ତି ନ ରହୁ।'
    },
    {
      reference: 'Bhagavad Gita 2.48',
      slok: 'ଯୋଗସ୍ଥଃ କୁରୁ କର୍ମାଣି ସଙ୍ଗଂ ତ୍ୟକ୍ତ୍ୱା ଧନଞ୍ଜୟ।\nସିଦ୍ଧ୍ୟସିଦ୍ଧ୍ୟୋଃ ସମୋ ଭୂତ୍ୱା ସମତ୍ୱଂ ଯୋଗ ଉଚ୍ୟତେ॥',
      transliteration: 'yoga-sthaḥ kuru karmāṇi saṅgaṁ tyaktvā dhanañjaya |\nsiddhy-asiddhyoḥ samo bhūtvā samatvaṁ yoga ucyate ||',
      translation: 'ହେ ଧନଞ୍ଜୟ, ଆସକ୍ତି ତ୍ୟାଗ କରି ଏବଂ ସଫଳତା ଓ ବିଫଳତାରେ ସମାନ ଭାବ ରଖି ଯୋଗରେ ସ୍ଥିତ ହୋଇ ନିଜର କର୍ତ୍ତବ୍ୟ କର୍ମ କର। ଏହି ସମତ୍ୱ ଭାବକୁ ହିଁ ଯୋଗ କୁହାଯାଏ।'
    },
    {
      reference: 'Bhagavad Gita 2.50',
      slok: 'ବୁଦ୍ଧିଯୁକ୍ତୋ ଜହାତୀହ ଉଭେ ସୁକୃତଦୁଷ୍କୃତେ।\nତସ୍ମାଦ୍ ଯୋଗାୟ ଯୁଜ୍ୟସ୍ୱ ଯୋଗଃ କର୍ମସୁ କୌଶଲମ୍॥',
      transliteration: 'buddhi-yukto jahātīha ubhe sukṛta-duṣkṛte |\ntasmād yogāya yujyasva yogaḥ karmasu kauśalam ||',
      translation: 'ସମବୁଦ୍ଧିରେ ଯୁକ୍ତ ବ୍ୟକ୍ତି ଏହି ଜନ୍ମରେ ହିଁ ପୁଣ୍ୟ ଓ ପାପ ଉଭୟକୁ ତ୍ୟାଗ କରନ୍ତି। ତେଣୁ ତୁମେ ଯୋଗରେ ଯୁକ୍ତ ହୁଅ, କାରଣ କର୍ମରେ କୁଶଳତା ହିଁ ଯୋଗ ଅଟେ।'
    },
    {
      reference: 'Bhagavad Gita 2.70',
      slok: 'ଆପୂର୍ୟମାଣମଚଲପ୍ରତିଷ୍ଠଂ ସମୁଦ୍ରମାପଃ ପ୍ରବିଶନ୍ତି ଯଦ୍ୱତ୍।\nତଦ୍ୱତ୍କାମା ଯଂ ପ୍ରବିଶନ୍ତି ସର୍ବେ ସ ଶାନ୍ତିମାପ୍ନୋତି ନ କାମକାମୀ॥',
      transliteration: 'āpūryamāṇam acala-pratiṣṭhaṁ samudram āpaḥ praviśanti yadvat |\ntadvat kāmā yaṁ praviśanti sarve sa śāntim āpnoti na kāma-kāmī ||',
      translation: 'ଯେପରି ସର୍ବଦା ଜଳପୂର୍ଣ୍ଣ ଓ ଅଚଳ ସମୁଦ୍ରରେ ନଦୀମାନଙ୍କର ଜଳ ପ୍ରବେଶ କଲେ ମଧ୍ୟ ସମୁଦ୍ର ବିଚଳିତ ହୁଏ ନାହିଁ, ସେହିପରି ଯେଉଁ ବ୍ୟକ୍ତିଙ୍କ ମନରେ ସମସ୍ତ କାମନା ପ୍ରବେଶ କଲେ ମଧ୍ୟ ସେ ଶାନ୍ତ ରହନ୍ତି, ସେ ହିଁ ପରମ ଶାନ୍ତି ଲାଭ କରନ୍ତି; ଭୋଗକାମୀ ନୁହନ୍ତି।'
    },
    {
      reference: 'Bhagavad Gita 3.19',
      slok: 'ତସ୍ମାଦସକ୍ତଃ ସତତଂ କାର୍ଯ୍ୟଂ କର୍ମ ସମାଚର।\nଅସକ୍ତୋ ହ୍ୟାଚରନ୍ କର୍ମ ପରମାପ୍ନୋତି ପୂରୁଷଃ॥',
      transliteration: 'tasmād asaktaḥ satataṁ kāryaṁ karma samācara |\nasakto hy ācaran karma param āpnoti pūruṣaḥ ||',
      translation: 'ତେଣୁ ଆସକ୍ତିରହିତ ହୋଇ ନିରନ୍ତର ନିଜର କର୍ତ୍ତବ୍ୟ କର୍ମ କରିଚାଲ। କାରଣ ଅନାସକ୍ତ ଭାବରେ କର୍ମ କରିବା ଦ୍ୱାରା ମନୁଷ୍ୟ ପରମ ପଦ ପ୍ରାପ୍ତ ହୁଏ।'
    },
    {
      reference: 'Bhagavad Gita 6.5',
      slok: 'ଉଦ୍ଧରେଦାତ୍ମନାତ୍ମାନଂ ନାତ୍ମାନମବସାଦୟେତ୍।\nଆତ୍ମୈବ ହ୍ୟାତ୍ମନୋ ବନ୍ଧୁରାତ୍ମୈବ ରିପୁରାତ୍ମନଃ॥',
      transliteration: 'uddhared ātmanātmānaṁ nātmānam avasādayet |\nātmaiva hy ātmano bandhur ātmaiva ripur ātmanaḥ ||',
      translation: 'ନିଜ ମନ ଦ୍ୱାରା ନିଜର ଉଦ୍ଧାର କର, ନିଜକୁ କେବେ ହେଲେ ଅବନତ କର ନାହିଁ। କାରଣ ମନ ହିଁ ନିଜର ପ୍ରକୃତ ବନ୍ଧୁ ଏବଂ ମନ ହିଁ ନିଜର ଶତ୍ରୁ ହୋଇପାରେ।'
    },
    {
      reference: 'Bhagavad Gita 6.26',
      slok: 'ଯତୋ ଯତୋ ନିଶ୍ଚଲତି ମନଶ୍ଚଞ୍ଚଲମସ୍ଥିରମ୍।\nତତସ୍ତତୋ ନିୟମ୍ୟୈତଦାତ୍ମନ୍ୟେବ ବଶଂ ନୟେତ୍॥',
      transliteration: 'yato yato niścalati manaś cañcalam asthiram |\ntatas tato niyamyaitad ātmany eva vaśaṁ nayet ||',
      translation: 'ଚଞ୍ଚଳ ଓ ଅସ୍ଥିର ମନ ଯେଉଁ ଯେଉଁ ବିଷୟ ଆଡ଼କୁ ଧାବିତ ହୁଏ, ସେସବୁଠାରୁ ମନକୁ ସଂଯତ କରି ପୁନର୍ବାର ଆତ୍ମାରେ ହିଁ ବଶୀଭୂତ କରିବା ଉଚିତ।'
    },
    {
      reference: 'Bhagavad Gita 6.35',
      slok: 'ଅସଂଶୟଂ ମହାବାହୋ ମନୋ ଦୁର୍ନିଗ୍ରହଂ ଚଲମ୍।\nଅଭ୍ୟାସେନ ତୁ କୌନ୍ତେୟ ବୈରାଗ୍ୟେଣ ଚ ଗୃହ୍ୟତେ॥',
      transliteration: 'asaṁśayaṁ mahā-bāho mano durnigrahaṁ calam |\nabhyāsena tu kaunteya vairāgyeṇa ca gṛhyate ||',
      translation: 'ହେ ମହାବାହୁ, ନିଃସନ୍ଦେହରେ ଏହି ଚଞ୍ଚଳ ମନକୁ ନିୟନ୍ତ୍ରଣ କରିବା କଠିନ; କିନ୍ତୁ ହେ କୌନ୍ତେୟ, ନିରନ୍ତର ଅଭ୍ୟାସ ଏବଂ ବୈରାଗ୍ୟ ଦ୍ୱାରା ଏହାକୁ ବଶ କରାଯାଇପାରେ।'
    },
    {
      reference: 'Bhagavad Gita 12.13',
      slok: 'ଅଦ୍ୱେଷ୍ଟା ସର୍ବଭୂତାନାଂ ମୈତ୍ରଃ କରୁଣ ଏବ ଚ।\nନିର୍ମମୋ ନିରହଙ୍କାରଃ ସମଦୁଃଖସୁଖଃ କ୍ଷମୀ॥',
      transliteration: 'adveṣṭā sarva-bhūtānāṁ maitraḥ karuṇa eva ca |\nnirmamo nirahaṅkāraḥ sama-duḥkha-sukhaḥ kṣamī ||',
      translation: 'ଯିଏ ସମସ୍ତ ପ୍ରାଣୀଙ୍କ ପ୍ରତି ଦ୍ୱେଷଶୂନ୍ୟ, ସମସ୍ତଙ୍କର ମିତ୍ର ଓ କରୁଣାମୟ, ମମତା ଓ ଅହଙ୍କାରରୁ ମୁକ୍ତ, ସୁଖ ଓ ଦୁଃଖରେ ସମାନ ଏବଂ କ୍ଷମାଶୀଳ, ସେ ସର୍ବଦା ପ୍ରିୟ ଅଟନ୍ତି।'
    },
    {
      reference: 'Bhagavad Gita 12.15',
      slok: 'ଯସ୍ମାନ୍ନୋଦ୍ୱିଜତେ ଲୋକୋ ଲୋକାନ୍ନୋଦ୍ୱିଜତେ ଚ ଯଃ।\nହର୍ଷାମର୍ଷଭୟୋଦ୍ୱେଗୈର୍ମୁକ୍ତୋ ଯଃ ସ ଚ ମେ ପ୍ରିୟଃ॥',
      transliteration: 'yasmān nodvijate loko lokān nodvijate ca yaḥ |\nharṣāmarṣa-bhayodvegair mukto yaḥ sa ca me priyaḥ ||',
      translation: 'ଯାହାଙ୍କ ଦ୍ୱାରା କେହି ଉଦ୍ୱିଗ୍ନ ହୁଅନ୍ତି ନାହିଁ ଏବଂ ଯିଏ ଅନ୍ୟ କାହା ଦ୍ୱାରା ଉଦ୍ୱିଗ୍ନ ହୁଅନ୍ତି ନାହିଁ, ତଥା ଯିଏ ହର୍ଷ, ଈର୍ଷା, ଭୟ ଓ ଉଦ୍ୱେଗରୁ ମୁକ୍ତ, ସେ ମୋର ଅତ୍ୟନ୍ତ ପ୍ରିୟ।'
    },
    {
      reference: 'Bhagavad Gita 13.8',
      slok: 'ଅମାନିତ୍ୱମଦମ୍ଭିତ୍ୱମହିଂସା କ୍ଷାନ୍ତିରାର୍ଜବମ୍।\nଆଚାର୍ୟୋପାସନଂ ଶୌଚଂ ସ୍ଥୈର୍ୟମାତ୍ମବିନିଗ୍ରହଃ॥',
      transliteration: 'amānitvam adambhitvam ahiṁsā kṣāntir ārjavam |\nācāryopāsanaṁ śaucaṁ sthairyam ātma-vinigrahaḥ ||',
      translation: 'ଅଭିମାନଶୂନ୍ୟତା, ଦମ୍ଭହୀନତା, ଅହିଂସା, କ୍ଷମା, ସରଳତା, ଗୁରୁସେବା, ପବିତ୍ରତା, ସ୍ଥିରତା ଏବଂ ଆତ୍ମସଂଯମ—ଏସବୁ ପ୍ରକୃତ ଜ୍ଞାନର ଲକ୍ଷଣ ଅଟେ।'
    },
    {
      reference: 'Bhagavad Gita 16.1',
      slok: 'ଅଭୟଂ ସତ୍ତ୍ୱସଂଶୁଦ୍ଧିର୍ଜ୍ଞାନଯୋଗବ୍ୟବସ୍ଥିତିଃ।\nଦାନଂ ଦମଶ୍ଚ ଯଜ୍ଞଶ୍ଚ ସ୍ୱାଧ୍ୟାୟସ୍ତପ ଆର୍ଜବମ୍॥',
      transliteration: 'abhayaṁ sattva-saṁśuddhir jñāna-yoga-vyavasthitiḥ |\ndānaṁ damaś ca yajñaś ca svādhyāyas tapa ārjavam ||',
      translation: 'ନିର୍ଭୟତା, ଅନ୍ତଃକରଣର ଶୁଦ୍ଧତା, ଜ୍ଞାନଯୋଗରେ ସ୍ଥିରତା, ଦାନ, ଇନ୍ଦ୍ରିୟସଂଯମ, ଯଜ୍ଞ, ସ୍ୱାଧ୍ୟାୟ, ତପସ୍ୟା ଏବଂ ସରଳତା—ଏସବୁ ଦୈବୀ ଗୁଣ ଅଟେ।'
    },
    {
      reference: 'Bhagavad Gita 17.15',
      slok: 'ଅନୁଦ୍ୱେଗକରଂ ବାକ୍ୟଂ ସତ୍ୟଂ ପ୍ରିୟହିତଂ ଚ ଯତ୍।\nସ୍ୱାଧ୍ୟାୟାଭ୍ୟସନଂ ଚୈବ ବାଙ୍ମୟଂ ତପ ଉଚ୍ୟତେ॥',
      transliteration: 'anudvega-karaṁ vākyaṁ satyaṁ priya-hitaṁ ca yat |\nsvādhyāyābhyasanaṁ caiva vāṅ-mayaṁ tapa ucyate ||',
      translation: 'ଯେଉଁ ବାକ୍ୟ କାହାକୁ ଉଦ୍ୱେଗ ବା କଷ୍ଟ ଦିଏ ନାହିଁ, ଯାହା ସତ୍ୟ, ପ୍ରିୟ ଏବଂ ହିତକର, ଏବଂ ନିୟମିତ ସ୍ୱାଧ୍ୟାୟ ଅଭ୍ୟାସ—ଏହାକୁ ବାଣୀର ତପସ୍ୟା କୁହାଯାଏ।'
    },
    {
      reference: 'Bhagavad Gita 18.66',
      slok: 'ସର୍ବଧର୍ମାନ୍ ପରିତ୍ୟଜ୍ୟ ମାମେକଂ ଶରଣଂ ବ୍ରଜ।\nଅହଂ ତ୍ୱାଂ ସର୍ବପାପେଭ୍ୟୋ ମୋକ୍ଷୟିଷ୍ୟାମି ମା ଶୁଚଃ॥',
      transliteration: 'sarva-dharmān parityajya mām ekaṁ śaraṇaṁ vraja |\naham tvāṁ sarva-pāpebhyo mokṣayiṣyāmi mā śucaḥ ||',
      translation: 'ସମସ୍ତ ପ୍ରକାରର ଆସକ୍ତି ତ୍ୟାଗ କରି କେବଳ ମୋର ଶରଣାପନ୍ନ ହୁଅ। ମୁଁ ତୁମକୁ ସମସ୍ତ ପାପରୁ ମୁକ୍ତ କରିବି, ଶୋକ କର ନାହିଁ।'
    }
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

    var cache = CacheService.getScriptCache();
    if (!forceRandom) {
      var cached = cache.get(cacheKey);
      if (cached) {
        try { return JSON.parse(cached); } catch (e) {}
      }
    }

    var url = VEDIC_BASE_URL + resolvedEndpoint;

    try {
      var response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
      var code = response.getResponseCode();
      if (code !== 200) {
        console.warn('Vedic quote API returned status ' + code + ': ' + response.getContentText());
        return getFallbackVedicQuote_(forceRandom);
      }

      var data = JSON.parse(response.getContentText());
      var translation = '';
      if (data.tej && data.tej.et) translation = data.tej.et;
      else if (data.siva && data.siva.et) translation = data.siva.et;
      else if (data.purohit && data.purohit.et) translation = data.purohit.et;
      else if (data.adi && data.adi.et) translation = data.adi.et;
      else if (data.gambir && data.gambir.et) translation = data.gambir.et;
      else if (data.tej && data.tej.ht) translation = data.tej.ht;

      var quoteObj = {
        reference: 'Bhagavad Gita ' + (data.chapter || 1) + '.' + (data.verse || 1),
        slok: String(data.slok || '').trim(),
        transliteration: String(data.transliteration || '').trim(),
        translation: String(translation || '').trim()
      };

      if (!quoteObj.slok && !quoteObj.translation) {
        return getFallbackVedicQuote_(forceRandom);
      }

      cache.put(cacheKey, JSON.stringify(quoteObj), 21600);
      return quoteObj;
    } catch (err) {
      console.warn('Failed to fetch Vedic quote: ' + err.message);
      return getFallbackVedicQuote_(forceRandom);
    }
  }

  function fetchAllScreensPayload_(config, excludeScreenKey) {
    var results = {};
    var excludeUpper = excludeScreenKey ? String(excludeScreenKey).toUpperCase() : '';
    (config.screens || []).forEach(function(scr) {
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
    var sKey = String(src.sourceKey || '').toUpperCase();
    var sName = String(src.sheetName || '').toUpperCase();
    if (sName.indexOf('RABIES') !== -1 || sKey.indexOf('RABIES') !== -1) return true;
    if (upperKey === 'HOME' && (sName === 'SETUP & MASTER DATA' || sName === 'LIFE DASHBOARD')) return true;
    return false;
  }

  function fetchScreenPayload_(screenKey, config) {
    var upperKey = String(screenKey || 'HOME').toUpperCase();
    var screenDef = config.screens.filter(function(s) { return s.key.toUpperCase() === upperKey; })[0];
    if (!screenDef) {
      throw new Error('Screen "' + screenKey + '" is not enabled in APP CONFIG.');
    }

    var hidePersonalData = AppUtils.parseBoolean_(config.settings.HIDE_PERSONAL_DATA, false);
    var childPayload = buildChildPayload_(config, hidePersonalData);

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

    return {
      screen: screenDef,
      child: childPayload,
      sections: sections,
      analytics: analytics,
      charts: charts,
      littleWins: upperKey === 'JOURNAL' ? littleWins : null,
      forms: config.forms.filter(function(f) { return f.screenKey.toUpperCase() === upperKey; })
    };
  }

  function buildDashboardPayload_(screenDef, config, childPayload) {
    var hidePersonalData = AppUtils.parseBoolean_(config.settings.HIDE_PERSONAL_DATA, false);
    var homeSources = config.sources.filter(function(src) {
      return src.screenKey.toUpperCase() === 'HOME' && !isExcludedSource_(src, 'HOME');
    });

    var sections = homeSources.map(function(src) {
      return loadSourceSection_(src, config, hidePersonalData);
    });

    var highlights = [];
    var kpis = [];

    var careImmunSrc = findSource_(config, 'IMMUNISATION_SCHEDULE');
    if (careImmunSrc) {
      var imm = SpreadsheetRepository.fetchSheetRows_(careImmunSrc.sheetName, careImmunSrc.headerRow, careImmunSrc.firstDataRow);
      var doneCount = imm.rows.filter(function(r) { return r.Done === true || String(r.Status || r['🔒 Status'] || '').toLowerCase() === 'completed'; }).length;
      var totalImm = imm.rows.length;
      kpis.push({ emoji: '💉', label: 'Vaccines Done', value: doneCount + ' / ' + totalImm, sub: totalImm > 0 ? Math.round((doneCount / totalImm) * 100) + '% complete' : '', screenKey: 'CARE', tone: 'coral' });
    }

    var timelineSrc = findSource_(config, 'MASTER_TIMELINE');
    if (timelineSrc) {
      var tl = SpreadsheetRepository.fetchSheetRows_(timelineSrc.sheetName, timelineSrc.headerRow, timelineSrc.firstDataRow);
      var tlDone = tl.rows.filter(function(r) { return String(r['🔒 Status'] || r.Status || '').toLowerCase() === 'done'; }).length;
      var tlOverdue = tl.rows.filter(function(r) { return String(r['🔒 Status'] || r.Status || '').toLowerCase() === 'overdue'; }).length;
      kpis.push({ emoji: '🗓️', label: 'Milestones Done', value: tlDone + ' / ' + tl.rows.length, sub: tlOverdue > 0 ? tlOverdue + ' overdue' : 'On track', screenKey: 'FUTURE', tone: 'gold' });
    }

    var finProjSrc = findSource_(config, 'FINANCIAL_PROJECTIONS');
    if (finProjSrc) {
      var fp = SpreadsheetRepository.fetchSheetRows_(finProjSrc.sheetName, finProjSrc.headerRow, finProjSrc.firstDataRow, 10);
      var combinedRow = fp.rows.filter(function(r) { return String(r['Projection Scenario / Metric'] || '').indexOf('Combined Portfolio') !== -1; })[0];
      if (combinedRow) {
        var c21 = Number(combinedRow['Est. Corpus @ Age 21']);
        kpis.push({
          emoji: '🌱',
          label: 'Est. @ Age 21',
          value: isNaN(c21) ? '-' : formatCurrency_(c21, config.settings),
          sub: 'Illustrative Estimate',
          screenKey: 'FUTURE',
          tone: 'sage'
        });
      }
    }

    var memSrc = findSource_(config, 'MEMORIES_MILESTONES');
    if (memSrc) {
      var mem = SpreadsheetRepository.fetchSheetRows_(memSrc.sheetName, memSrc.headerRow, memSrc.firstDataRow);
      kpis.push({ emoji: '📸', label: 'Memories Saved', value: String(mem.rows.length), sub: 'Family Journal', screenKey: 'JOURNAL', tone: 'lavender' });
    }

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

    var analytics = {
      kpis: kpis,
      bars: []
    };

    var littleWins = computeLittleWins_(config);

    return {
      screen: screenDef,
      child: childPayload,
      sections: sections,
      analytics: analytics,
      highlights: highlights,
      littleWins: littleWins,
      forms: config.forms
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
    var timeZone = (config && config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata';

    if (screenKey === 'CARE') {
      var immSec = findSection_(sections, 'IMMUNISATION_SCHEDULE');
      if (immSec && immSec.rows.length > 0) {
        var total = immSec.rows.length;
        var done = immSec.rows.filter(function(r) { return r.Done === true || String(r['🔒 Status'] || '').toLowerCase() === 'completed'; }).length;
        var overdue = immSec.rows.filter(function(r) { return String(r['🔒 Status'] || '').toLowerCase() === 'overdue'; }).length;
        var nextDue = immSec.rows.filter(function(r) { return r.Done !== true && String(r['🔒 Status'] || '').toLowerCase() !== 'completed'; })[0];
        var nextDueFormatted = (nextDue && nextDue['🔒 Due Date'])
          ? AppUtils.formatReadableDateWithDay_(nextDue['🔒 Due Date'], timeZone)
          : '';
        kpis.push({ emoji: '💉', label: 'Completed Doses', value: done + ' / ' + total, sub: Math.round((done / total) * 100) + '% done', tone: 'sage' });
        kpis.push({ emoji: '🩺', label: 'Next Vaccine', value: nextDue ? String(nextDue['Vaccine Name'] || '-') : 'All Done', sub: nextDueFormatted, tone: 'coral' });
        progress.push({ title: '🛡️ Immunisation Progress', completed: done, total: total, warn: overdue });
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
            return l.indexOf('who') !== -1 && (l.indexOf('length') !== -1 || l.indexOf('height') !== -1);
          }
        );
        var headActualKey = findMatchingHeader_(
          growthSec.fields,
          growthSec.rows,
          ['Actual Head Circumference (cm)', 'Head Circumference (cm)', 'Actual Head Circ. (cm)'],
          function(l) {
            return l.indexOf('actual') !== -1 && l.indexOf('head') !== -1;
          }
        );
        var headIdealKey = findMatchingHeader_(
          growthSec.fields,
          growthSec.rows,
          ['WHO Head 50th', 'WHO Head Circumference 50th', 'WHO Head Circ. 50th'],
          function(l) {
            return l.indexOf('who') !== -1 && l.indexOf('head') !== -1;
          }
        );

        growthSec.rows.forEach(function(r) {
          var stageLabel = String(r['Visit / Age Stage'] || 'Visit');
          var wt = Number(r['Actual Weight (kg)']);
          var hasActualWt = !isNaN(wt) && wt > 0;
          var whoWt = parseFloat(String(r['WHO Weight 50th'] || '').replace(/[^\d.]/g, ''));
          var hasWhoWt = !isNaN(whoWt) && whoWt > 0;
          if (hasActualWt || hasWhoWt) {
            weightPoints.push({
              label: stageLabel,
              actual: hasActualWt ? wt : null,
              ideal: hasWhoWt ? whoWt : null
            });
          }

          if (lengthActualKey || lengthIdealKey) {
            var ln = lengthActualKey ? Number(r[lengthActualKey]) : NaN;
            var hasActualLn = !isNaN(ln) && ln > 0;
            var whoLn = lengthIdealKey ? parseFloat(String(r[lengthIdealKey] || '').replace(/[^\d.]/g, '')) : NaN;
            var hasWhoLn = !isNaN(whoLn) && whoLn > 0;
            if (hasActualLn || hasWhoLn) {
              lengthPoints.push({
                label: stageLabel,
                actual: hasActualLn ? ln : null,
                ideal: hasWhoLn ? whoLn : null
              });
            }
          }

          if (headActualKey || headIdealKey) {
            var hd = headActualKey ? Number(r[headActualKey]) : NaN;
            var hasActualHd = !isNaN(hd) && hd > 0;
            var whoHd = headIdealKey ? parseFloat(String(r[headIdealKey] || '').replace(/[^\d.]/g, '')) : NaN;
            var hasWhoHd = !isNaN(whoHd) && whoHd > 0;
            if (hasActualHd || hasWhoHd) {
              headPoints.push({
                label: stageLabel,
                actual: hasActualHd ? hd : null,
                ideal: hasWhoHd ? whoHd : null
              });
            }
          }
        });

        if (weightPoints.length > 0) {
          lineCharts.push({
            id: 'weight',
            title: '⚖️ Weight Trajectory vs WHO 50th (kg)',
            unit: 'kg',
            actualLabel: 'Actual Weight',
            idealLabel: 'WHO 50th Ideal',
            accentColor: '#E6C453',
            points: weightPoints.slice(0, 12)
          });
        }

        if (lengthPoints.length > 0) {
          lineCharts.push({
            id: 'length',
            title: '📏 Length Trajectory vs WHO 50th (cm)',
            unit: 'cm',
            actualLabel: 'Actual Length',
            idealLabel: 'WHO 50th Ideal',
            accentColor: '#7ac49a',
            points: lengthPoints.slice(0, 12)
          });
        }

        if (headPoints.length > 0) {
          lineCharts.push({
            id: 'head',
            title: '🧠 Head Circumference vs WHO 50th (cm)',
            unit: 'cm',
            actualLabel: 'Actual Head Circ.',
            idealLabel: 'WHO 50th Ideal',
            accentColor: '#F4C6C3',
            points: headPoints.slice(0, 12)
          });
        }
      }
    } else if (screenKey === 'EXPLORE') {
      var skillsSec = findSection_(sections, 'SKILLS_ACTIVITIES');
      if (skillsSec && skillsSec.rows.length > 0) {
        var byDomain = countByField_(skillsSec.rows, 'Domain');
        kpis.push({ emoji: '🎨', label: 'Active Explorations', value: String(skillsSec.rows.length), sub: 'Zero-pressure interests', tone: 'gold' });
        bars.push({ title: '✨ Explorations by Interest Area', points: mapCountsToPoints_(byDomain) });
      }

      var eduSec = findSection_(sections, 'EDUCATION_LEARNING');
      if (eduSec && eduSec.rows.length > 0) {
        kpis.push({ emoji: '📚', label: 'Learning Stages', value: String(eduSec.rows.length), sub: 'Curiosity & languages', tone: 'sage' });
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
            accentColor: '#7ac49a',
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
      }

      var docSec = findSection_(sections, 'DOCUMENTS_IDENTITY');
      if (docSec && docSec.rows.length > 0) {
        var verified = docSec.rows.filter(function(r) { return String(r.Status || '').toLowerCase() === 'verified'; }).length;
        progress.push({ title: '📄 Documents Verified', completed: verified, total: docSec.rows.length, warn: 0 });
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
          var mLabel = Utilities.formatDate(parsed, timeZone, 'MMM yyyy');
          monthlyCounts[mLabel] = (monthlyCounts[mLabel] || 0) + 1;
        });
      });
      var monthlyPoints = mapCountsToPoints_(monthlyCounts);
      if (monthlyPoints.length > 0) {
        bars.push({ title: '🗓️ Memories & Wins Over Time', points: monthlyPoints });
      }
    }

    return { kpis: kpis, bars: bars, lineCharts: lineCharts, progress: progress };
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
      title: config.settings.LITTLE_WINS_TITLE || 'Our Little Wins',
      meaningfulWeeks: Object.keys(weeksSet).length,
      momentsCaptured: recentCount,
      affirmation: msgs[msgIndex]
    };
  }

  function saveQuickEntry_(formKey, formValues, config) {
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
    var editableHeaders = [];
    for (var h in fieldConfigs) {
      if (fieldConfigs.hasOwnProperty(h) && fieldConfigs[h].editable) {
        editableHeaders.push(h);
        var isRequired = fieldConfigs[h].required || (formDef.requiredFieldKeys && formDef.requiredFieldKeys.indexOf(fieldConfigs[h].fieldKey) !== -1);
        if (isRequired && (formValues[h] === undefined || formValues[h] === null || String(formValues[h]).trim() === '')) {
          throw new Error('Required field "' + fieldConfigs[h].displayLabel + '" cannot be empty.');
        }
      }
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

  return {
    fetchDailyVedicQuote_: fetchDailyVedicQuote_,
    fetchAllScreensPayload_: fetchAllScreensPayload_,
    fetchScreenPayload_: fetchScreenPayload_,
    saveQuickEntry_: saveQuickEntry_
  };

})();
