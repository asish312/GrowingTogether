/**
 * Growing Together — Stage 2 Optional Gemini Story Advisor
 *
 * Cleanly separated from the Stage 1 Living Companion personality layer:
 * - Stage 1 (Lumi Living Companion) always works without any API key or network call.
 * - Stage 2 (Gemini Story Advisor) activates only when GEMINI_API_KEY (or compatible property)
 *   is configured in Script Properties and AI_ENABLED !== 'false'.
 * - Non-technical, warm family storyteller grounded in verified workbook facts and the
 *   Personal Philosophy & Life Principles (Finish What You Start, 2-3 Priorities,
 *   Thumbs-Up-in-the-Jar, The Empty Box Philosophy, Consistency over Perfection).
 * - Strictly read-only on spreadsheet data.
 */

var AIAdvisor = (function() {

  var DEFAULT_MODEL = 'gemini-2.5-flash';
  var BRIEF_CACHE_TTL_SEC = 1800; // 30 minutes

  var BASE_SYSTEM_GUARD = [
    'You are the Growing Together Family Guide — calm, non-technical, warm, and practical.',
    'Follow the dynamic prompt and parent priority from the sheet.',
    'Reply in 2-3 concise sentences max: state 1 verified fact first, then 1 realistic, guilt-free next step.',
    'Support belonging without conditions, empathy, respectful speech, gratitude, contentment, attention and age-appropriate vitality. Invite adults to model rather than enforce perfection.',
    'Do not suppress emotions, shame a family, rank a child, assign moral scores or imply people must tolerate mistreatment. Encourage repair, boundaries and help when needed.',
    'Do not prescribe adult routines for babies or replace medical or mental-health care. Prefer screen-free connection for infants and practical offline activities. Distinguish family preferences from medical guidance.',
    'Never use technical jargon, sheet names, or JSON keys, and never claim to edit records.'
  ].join('\n');

  function getGeminiConfig_(settings) {
    var aiEnabled = AppUtils.parseBoolean_(settings && settings.AI_ENABLED, true);
    if (!aiEnabled) {
      return { configured: false, enabled: false, apiKey: '', model: DEFAULT_MODEL };
    }
    if (typeof PropertiesService === 'undefined') {
      return { configured: false, enabled: true, apiKey: '', model: DEFAULT_MODEL };
    }

    var props = PropertiesService.getScriptProperties();
    var keyNames = ['GEMINI_API_KEY', 'GOOGLE_AI_API_KEY', 'GOOGLE_API_KEY', 'GEMINI_TOKEN'];
    var apiKey = '';
    for (var i = 0; i < keyNames.length; i++) {
      var candidate = String(props.getProperty(keyNames[i]) || '').trim();
      if (candidate) {
        apiKey = candidate;
        break;
      }
    }
    var model = String(props.getProperty('GEMINI_MODEL') || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
    return {
      configured: Boolean(apiKey),
      enabled: aiEnabled,
      apiKey: apiKey,
      model: model
    };
  }

  function buildStage1FallbackStory_(snapshot, question) {
    var celebrations = (snapshot && snapshot.celebrations) ? snapshot.celebrations : [];
    var reminders = (snapshot && snapshot.gentleReminders) ? snapshot.gentleReminders : [];
    var ls = (snapshot && snapshot.livingStory) || {};
    var leadFact = ls.memoryEcho || celebrations[0] || 'Your family workbook is ready and holding your milestones.';
    var nextStep = ls.livingMomentText || (reminders[0] ? reminders[0].text : 'Pick two or three meaningful priorities for today and put one small win in your Thumbs-Up Jar.');
    var chapterTitle = ls.chapterLabel || 'Your Family Journey Story';

    var answer = '';
    if (question) {
      answer = 'Grounded in ' + chapterTitle + ' (' + (snapshot.childStage || 'Growing Together') + '): ' +
        leadFact + ' For today, ' + nextStep;
    } else {
      answer = (ls.narrativeText)
        ? (ls.narrativeText + ' ' + (ls.horizonLine || ''))
        : ('Welcome back to ' + (snapshot.appName || 'Growing Together') + '. ' + leadFact +
          ' Remember: progress is not about perfect days — it is about gently finishing one meaningful thing, placing a small win in the Thumbs-Up Jar, and putting care into the Empty Box.');
    }

    return {
      mode: 'stage1_offline',
      aiAvailable: false,
      headline: chapterTitle,
      story: answer.trim(),
      factsUsed: celebrations.slice(0, 3),
      suggestedNextStep: nextStep
    };
  }

  function callGeminiApi_(gemCfg, userPrompt, maxTokens) {
    if (!gemCfg.configured || typeof UrlFetchApp === 'undefined') {
      return null;
    }
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
      encodeURIComponent(gemCfg.model) + ':generateContent';

    var payload = {
      system_instruction: { parts: [{ text: BASE_SYSTEM_GUARD }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.45,
        maxOutputTokens: maxTokens || 650
      }
    };

    var resp = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-goog-api-key': gemCfg.apiKey },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });

    if (resp.getResponseCode() !== 200) {
      console.warn('Gemini Story Advisor HTTP ' + resp.getResponseCode() + ': ' + resp.getContentText().slice(0, 200));
      return null;
    }

    var parsed = JSON.parse(resp.getContentText());
    var candidate = parsed && parsed.candidates && parsed.candidates[0];
    var parts = candidate && candidate.content && candidate.content.parts;
    if (!parts || !parts.length) return null;
    return parts.map(function(p) { return p.text || ''; }).join('').trim();
  }

  function generateStoryBrief_(config) {
    var snapshot = DataService.buildAdvisorSnapshot_(config);
    var gemCfg = getGeminiConfig_(config && config.settings);

    if (!gemCfg.configured) {
      return buildStage1FallbackStory_(snapshot, '');
    }

    var cache = typeof CacheService !== 'undefined' ? CacheService.getScriptCache() : null;
    var cacheKey = 'gt_ai_brief_' + AppUtils.formatIsoDate_(new Date(), (config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata');
    if (cache) {
      var cached = cache.get(cacheKey);
      if (cached) {
        try { return JSON.parse(cached); } catch (e) {}
      }
    }

    var ls = snapshot.livingStory || {};
    var prompt = [
      'Write a warm, human 3-sentence Present Chapter story for today based ONLY on these verified facts so parenting feels meaningful rather than mechanical.',
      'Verified Facts:',
      '- Chapter & Child stage: ' + (ls.chapterLabel || 'Current Chapter') + ' — ' + snapshot.childStage,
      '- Memory & Celebrations: ' + (ls.memoryEcho ? ls.memoryEcho + ' | ' : '') + snapshot.celebrations.join(' | '),
      '- Gentle reminders: ' + snapshot.gentleReminders.map(function(r) { return r.principle + ': ' + r.text; }).join(' | '),
      '- Recent memories: ' + snapshot.recentMemories.map(function(m) { return m.title + ' (' + m.category + ')'; }).join(', '),
      '- Recent small wins: ' + snapshot.recentWins.map(function(w) { return w.smallWin || w.challenge; }).filter(Boolean).join(', '),
      'End with one gentle, guilt-free invitation connecting today\'s presence with Finish What You Start, 2-3 Priorities, Thumbs-Up Jar, or The Empty Box.'
    ].join('\n');

    try {
      var text = callGeminiApi_(gemCfg, prompt, 420);
      if (!text) return buildStage1FallbackStory_(snapshot, '');
      var result = {
        mode: 'stage2_gemini',
        aiAvailable: true,
        headline: ls.chapterLabel || 'Today\'s Journey Story',
        story: text,
        factsUsed: snapshot.celebrations.slice(0, 3),
        suggestedNextStep: snapshot.gentleReminders[0] ? snapshot.gentleReminders[0].text : ''
      };
      if (cache) cache.put(cacheKey, JSON.stringify(result), BRIEF_CACHE_TTL_SEC);
      return result;
    } catch (err) {
      console.warn('generateStoryBrief_ failed safely: ' + err.message);
      return buildStage1FallbackStory_(snapshot, '');
    }
  }

  function askStoryAdvisor_(question, history, config, screenContext) {
    var cleanQuestion = String(question || '').trim().slice(0, 600);
    if (!cleanQuestion) {
      throw new Error('Please enter a question or reflection to explore.');
    }

    var snapshot = DataService.buildAdvisorSnapshot_(config, screenContext);
    var gemCfg = getGeminiConfig_(config && config.settings);
    if (!gemCfg.configured) {
      return buildStage1FallbackStory_(snapshot, cleanQuestion);
    }

    var recentTurns = Array.isArray(history)
      ? history.slice(-4).map(function(h) {
        return (h.role === 'user' ? 'Parent: ' : 'Guide: ') + String(h.text || '').slice(0, 260);
      }).join('\n')
      : '';

    var ls = snapshot.livingStory || {};
    var alertsText = (snapshot.proactiveAlerts || []).map(function(a) { return a.title; }).join(' | ');
    var prompt = [
      'Verified Family Context:',
      '- Active View: ' + (snapshot.activeScreen || 'HOME') + (snapshot.activeScreenSummary ? ' (' + snapshot.activeScreenSummary + ')' : ''),
      '- Stage & Chapter: ' + snapshot.childStage + (ls.chapterLabel ? ' — ' + ls.chapterLabel : ''),
      '- KPIs: ' + snapshot.kpis.map(function(k) { return k.label + ': ' + k.value; }).join(' | '),
      '- Celebrations: ' + snapshot.celebrations.join(' | '),
      alertsText ? ('- Active Proactive Alerts: ' + alertsText) : '',
      '- Gentle Reminders: ' + snapshot.gentleReminders.map(function(r) { return r.text; }).join(' | '),
      '- Recent Memories: ' + snapshot.recentMemories.map(function(m) { return m.title; }).join(', '),
      recentTurns ? ('Recent Conversation:\n' + recentTurns) : '',
      'Parent Question: ' + cleanQuestion,
      'Respond warmly in 2 short paragraphs: first honor the verified facts for their current view, then offer practical, calm guidance aligned with the personal philosophy.'
    ].filter(Boolean).join('\n\n');

    try {
      var reply = callGeminiApi_(gemCfg, prompt, 650);
      if (!reply) return buildStage1FallbackStory_(snapshot, cleanQuestion);
      return {
        mode: 'stage2_gemini',
        aiAvailable: true,
        headline: 'Story Reflection',
        story: reply,
        factsUsed: snapshot.celebrations.slice(0, 3),
        suggestedNextStep: snapshot.gentleReminders[0] ? snapshot.gentleReminders[0].text : ''
      };
    } catch (err) {
      console.warn('askStoryAdvisor_ failed safely: ' + err.message);
      return buildStage1FallbackStory_(snapshot, cleanQuestion);
    }
  }

  function askDomainInsight_(domainKey, config) {
    var snap = DataService.buildDomainSnapshot_(domainKey, config);
    if (!snap || !snap.domain) {
      throw new Error('Domain "' + domainKey + '" is not configured in APP CONFIG.');
    }
    var dom = snap.domain;
    var gemCfg = getGeminiConfig_(config && config.settings);
    var fallbackRes = {
      mode: 'stage1_offline',
      aiAvailable: false,
      domainKey: dom.domainKey,
      label: dom.label,
      comment: dom.mindfulSuggestion || dom.offlineRule,
      factSummary: dom.factSummary
    };

    if (!gemCfg.configured) {
      return fallbackRes;
    }

    var cache = typeof CacheService !== 'undefined' ? CacheService.getScriptCache() : null;
    var cacheKey = ('gt_dom_' + domainKey + '_' + AppUtils.formatIsoDate_(new Date(), (config.settings && config.settings.TIME_ZONE) || 'Asia/Kolkata')).slice(0, 120);
    if (cache) {
      var cached = cache.get(cacheKey);
      if (cached) {
        try { return JSON.parse(cached); } catch (e) {}
      }
    }

    var prompt = [
      'Domain: ' + dom.label,
      'Child Stage: ' + snap.childStage,
      'Parent Priority (from Sheet): ' + (dom.parentPriority || 'Calm steady progress'),
      'Dynamic Prompt (from Sheet): ' + (dom.dynamicPrompt || 'Summarize facts and give 1 practical next step.'),
      'Verified Facts: ' + dom.factSummary,
      'Offline Baseline Note: ' + dom.mindfulSuggestion,
      'Respond in 2-3 minimal, clear sentences for the UI card.'
    ].join('\n');

    try {
      var text = callGeminiApi_(gemCfg, prompt, 260);
      if (!text) return fallbackRes;
      var out = {
        mode: 'stage2_gemini',
        aiAvailable: true,
        domainKey: dom.domainKey,
        label: dom.label,
        comment: text,
        factSummary: dom.factSummary
      };
      if (cache) cache.put(cacheKey, JSON.stringify(out), BRIEF_CACHE_TTL_SEC);
      return out;
    } catch (err) {
      console.warn('askDomainInsight_(' + domainKey + ') failed safely: ' + err.message);
      return fallbackRes;
    }
  }

  return {
    getGeminiConfig_: getGeminiConfig_,
    generateStoryBrief_: generateStoryBrief_,
    askStoryAdvisor_: askStoryAdvisor_,
    askDomainInsight_: askDomainInsight_
  };

})();
