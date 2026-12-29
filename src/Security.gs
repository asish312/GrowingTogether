/**
 * Growing Together — Privacy, Authorization, Session Ticket & Write-Validation Guard
 * Supports optional account restrictions, session tickets for web RPCs, redacts sensitive identifiers,
 * and validates server-side writes against formula injection and duplicate submissions.
 */

var Security = (function() {

  var SESSION_TICKET_TTL_SEC = 21600; // 6 hours

  // Read the security policy live; never cache it with workbook appearance settings.
  // Script Properties are the single authority. An absent/blank list adds no
  // application-level restriction; Google deployment permissions still apply.
  function getAuthorizationPolicy_(settings) {
    var raw = null;
    try {
      if (typeof PropertiesService !== 'undefined') {
        raw = PropertiesService.getScriptProperties().getProperty('ALLOWED_USERS');
      }
    } catch (err) {
      return { valid: false, restricted: true, users: [], issue: 'Unable to read ALLOWED_USERS from Script Properties.' };
    }
    // The legacy APP CONFIG row is deliberately ignored. Do not cache or
    // synchronize account policy through the workbook.
    if (raw === null || raw === undefined || !String(raw).trim()) {
      return { valid: true, restricted: false, users: [], issue: '' };
    }
    var entries = String(raw).split(',').map(function(email) {
      return email.trim().toLowerCase();
    }).filter(Boolean);
    var valid = entries.length > 0 && entries.every(function(email) {
      return /^[^\s@,;*]+@[^\s@,;*]+\.[^\s@,;*]+$/.test(email);
    });
    return {
      valid: valid,
      restricted: true,
      users: valid ? entries.filter(function(email, i) { return entries.indexOf(email) === i; }) : [],
      issue: valid ? '' : 'ALLOWED_USERS requires valid comma-separated Google account emails in Script Properties.'
    };
  }

  function publicSettings_(settings) {
    var safe = Object.assign({}, settings || {});
    Object.keys(safe).forEach(function(key) {
      // Reject secret aliases accidentally pasted into APP CONFIG, while
      // preserving public numeric controls such as AI_MAX_OUTPUT_TOKENS.
      var name = key.replace(/[^a-z0-9]/gi, '').toUpperCase();
      if (/FAMILY(PARENT|CHILD)USERS|ALLOWEDUSERS|APIKEY|SECRET|PASSWORD|TOKEN$|PRIVATEKEY|WORKBOOKID|SPREADSHEETID|OWNEREMAIL/.test(name)) delete safe[key];
    });
    return safe;
  }

  // Active and effective identity can coincide for ordinary visitors on
  // user-executed deployments. Check workbook ownership independently.
  function isWorkbookOwner_() {
    try {
      var active = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
      if (!active) return false;
      var owner = SpreadsheetRepository.getSpreadsheet_().getOwner();
      return Boolean(owner && active === String(owner.getEmail() || '').trim().toLowerCase());
    } catch (_) { return false; }
  }

  function authError_(code, detail, meta) {
    // Log structured non-secret diagnostics for Apps Script Executions.
    try {
      console.error('Growing Together auth denied [' + code + '] ' + detail + (meta ? (' ' + JSON.stringify(meta)) : ''));
    } catch (_) {}
    var err = new Error('Access restricted. [' + code + '] ' + detail);
    err.authCode = code;
    return err;
  }

  function enforceAuthorization_(settings, allowJournal) {
    var policy = getAuthorizationPolicy_(settings);
    if (!policy.valid) {
      throw authError_('GT-AUTH-01', 'The configured ALLOWED_USERS list is invalid or unavailable.', {
        issue: policy.issue
      });
    }
    requireWorldAccess_();
    var props = PropertiesService.getScriptProperties();
    var parents = props.getProperty('FAMILY_PARENT_USERS');
    var children = props.getProperty('FAMILY_CHILD_USERS');
    if (!policy.restricted) {
      if (parents || children) {
        throw authError_('GT-AUTH-02', 'Configure ALLOWED_USERS for family accounts.', {
          hasParents: Boolean(parents),
          hasChildren: Boolean(children)
        });
      }
      return '';
    }
    var activeEmail = '';
    try {
      if (typeof Session !== 'undefined') activeEmail = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
    } catch (err) {}
    if (!activeEmail) {
      throw authError_('GT-AUTH-03', 'Your signed-in Google account could not be verified.', {
        allowedCount: policy.users.length
      });
    }
    if (policy.users.indexOf(activeEmail) === -1) {
      throw authError_('GT-AUTH-04', 'This Google account is not authorized (not listed in ALLOWED_USERS).', {
        activeDomain: activeEmail.split('@')[1] || '',
        allowedCount: policy.users.length
      });
    }
    if (!parents && !children) return '';
    // These lists only narrow the previously verified deployment and project policy.
    var members = function(raw) {
      return String(raw || '').toLowerCase().split(',').map(function(e){ return e.trim(); }).filter(Boolean);
    };
    var adults = members(parents), kids = members(children);
    if (!adults.length || adults.some(function(e){return kids.indexOf(e) >= 0;})) {
      throw authError_('GT-AUTH-05', 'Check family membership lists.', {
        parentCount: adults.length,
        childCount: kids.length,
        overlap: adults.some(function(e){return kids.indexOf(e) >= 0;})
      });
    }
    if (adults.indexOf(activeEmail) >= 0) return 'parent';
    if (allowJournal === true && kids.indexOf(activeEmail) >= 0) return 'child';
    throw authError_('GT-AUTH-06', 'Family account required.', {
      allowJournal: Boolean(allowJournal),
      parentCount: adults.length,
      childCount: kids.length
    });
  }

  function issueSessionTicket_() {
    if (typeof Utilities === 'undefined' || typeof CacheService === 'undefined') {
      return 'local-dev-ticket';
    }
    var token = Utilities.getUuid();
    try {
      CacheService.getUserCache().put('gt_ticket_' + token, '1', SESSION_TICKET_TTL_SEC);
    } catch (e) {
      throw new Error('Unable to initialize a secure session. Please retry.');
    }
    return token;
  }

  function verifySessionTicket_(ticket) {
    if (typeof CacheService === 'undefined') return false;
    var tok = String(ticket || '').trim();
    if (!tok) return false;
    try {
      return CacheService.getUserCache().get('gt_ticket_' + tok) === '1';
    } catch (e) {
      return false;
    }
  }

  function verifyWebRequest_(settings, sessionTicket, requireTicket, allowJournal) {
    var role = enforceAuthorization_(settings, allowJournal);
    if (requireTicket) {
      if (!verifySessionTicket_(sessionTicket)) {
        throw new Error('Session expired. Please reload the page to continue.');
      }
    }
    return role;
  }

  function isPersonalHeader_(lowerKey) {
    if (lowerKey === 'name' || lowerKey === 'full name') return true;
    if (/(^|\s)(child|baby|kid|parent|mother|father|mom|dad|guardian|person|patient|doctor|pediatrician|paediatrician|hospital|clinic|school|teacher|full)\s*name/.test(lowerKey)) {
      return true;
    }
    var personalPatterns = [
      'dob', 'birth', 'child', 'baby', 'kid', 'parent', 'mother', 'father',
      'guardian', 'person', 'patient', 'phone', 'mobile', 'email', 'address',
      'doctor', 'pediatrician', 'paediatrician', 'hospital', 'clinic',
      'school', 'teacher', 'age'
    ];
    return personalPatterns.some(function(p) { return lowerKey.indexOf(p) !== -1; });
  }

  function redactRow_(rowObj, fieldConfigs, hidePersonalData) {
    var safeCopy = Object.assign({}, rowObj);
    if (!hidePersonalData) {
      return safeCopy;
    }

    var idPatterns = ['aadhaar', 'passport', 'pan', 'account number', 'document number', 'policy number', 'folio', 'ifsc', 'bank', 'upi'];

    for (var key in safeCopy) {
      if (!Object.prototype.hasOwnProperty.call(safeCopy, key) || key.indexOf('_') === 0) continue;

      var isMarkedSensitive = fieldConfigs && fieldConfigs[key] && fieldConfigs[key].sensitive;
      var lowerKey = key.toLowerCase();
      var isIdNumber = idPatterns.some(function(p) { return lowerKey.indexOf(p) !== -1; });
      var isPersonal = isPersonalHeader_(lowerKey);

      if ((isMarkedSensitive || isIdNumber || isPersonal) && safeCopy[key]) {
        var strVal = String(safeCopy[key]).trim();
        if (isIdNumber && strVal.length > 6) {
          safeCopy[key] = '•••• ' + strVal.slice(-4);
        } else {
          safeCopy[key] = '••••••';
        }
      }
    }
    return safeCopy;
  }

  function sanitizeInput_(val) {
    if (typeof val !== 'string') return val;
    var trimmed = val.trim();
    // Neutralize potential spreadsheet formula injection
    if (/^[=+\-@]/.test(trimmed)) {
      trimmed = "'" + trimmed;
    }
    return trimmed;
  }

  function checkAndRecordSubmissionToken_(token) {
    if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{8,100}$/.test(token)) {
      throw new Error('Invalid submission token. Reopen the entry form.');
    }
    if (typeof CacheService === 'undefined' || typeof LockService === 'undefined') {
      throw new Error('Submission protection unavailable. Please retry later.');
    }
    // Reserve atomically; release before the repository takes its own lock.
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var cache = CacheService.getScriptCache();
      var cacheKey = 'submit_tok_' + token;
      if (cache.get(cacheKey)) throw new Error('Duplicate submission detected. Check the workbook before retrying.');
      cache.put(cacheKey, '1', 120);
    } finally {
      lock.releaseLock();
    }
  }

  return {
    enforceAuthorization_: enforceAuthorization_,
    getAuthorizationPolicy_: getAuthorizationPolicy_,
    publicSettings_: publicSettings_,
    isWorkbookOwner_: isWorkbookOwner_,
    issueSessionTicket_: issueSessionTicket_,
    verifySessionTicket_: verifySessionTicket_,
    verifyWebRequest_: verifyWebRequest_,
    isPersonalHeader_: isPersonalHeader_,
    redactRow_: redactRow_,
    sanitizeInput_: sanitizeInput_,
    checkAndRecordSubmissionToken_: checkAndRecordSubmissionToken_
  };

})();

// BEGIN YUTORI ACCESS
// Generated from asish312/YUTORI/universe by scripts/universe.mjs. Do not edit.
// Additional project restriction. This never grants access to a workbook.
function parseWorldEmails_(raw) {
  const text = String(raw === null || raw === undefined ? '' : raw).trim();
  if (!text) return { valid: true, restricted: false, users: [] };
  const entries = text
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  const valid =
    entries.length > 0 &&
    entries.every((email) => /^[^\s@,;*]+@[^\s@,;*]+\.[^\s@,;*]+$/.test(email));
  return {
    valid,
    restricted: true,
    users: valid ? entries.filter((email, i) => entries.indexOf(email) === i) : []
  };
}

function requireWorldAccess_() {
  let raw = '';
  try {
    raw = String(
      PropertiesService.getScriptProperties().getProperty('WORLD_ALLOWED_USERS') || ''
    ).trim();
  } catch (_) {
    throw Error('Access restricted. This account cannot open this world.');
  }
  const policy = parseWorldEmails_(raw);
  if (!policy.restricted) return;
  const active = String(Session.getActiveUser().getEmail() || '')
    .trim()
    .toLowerCase();
  if (!policy.valid || !active || !policy.users.includes(active)) {
    throw Error('Access restricted. This account cannot open this world.');
  }
}

function worldEscapeHtml_(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Unified HTTPS-only redirect URL for unauthorized web-app visitors.
function worldUnauthRedirectUrl_(fallbackUrl) {
  const isHttps = (url) => /^https:\/\/[^\s"'<>`]+$/i.test(url);
  try {
    const raw = String(
      PropertiesService.getScriptProperties().getProperty('UNAUTH_REDIRECT_URL') || ''
    ).trim();
    if (raw && isHttps(raw)) return raw;
  } catch (_) {}
  const fallback = String(fallbackUrl || '').trim();
  return fallback && isHttps(fallback) ? fallback : '';
}

// Shared HtmlService-safe unauthorized redirect (or restricted) card.
// Never pass emails, credentials, or raw exception messages into options.
function worldUnauthorizedPage_(options) {
  const opts = options && typeof options === 'object' ? options : {};
  const appName = String(opts.appName || 'App').trim() || 'App';
  const safeName = worldEscapeHtml_(appName);
  const safeHint = worldEscapeHtml_(opts.hint || 'This account does not have access.');
  const safeCode = worldEscapeHtml_(opts.code || 'AUTH-DENIED');
  const safeReqId = worldEscapeHtml_(opts.reqId || '');
  const accent = /^#[0-9a-f]{6}$/i.test(String(opts.accent || '')) ? opts.accent : '#34F5C5';
  const redirectUrl = opts.redirectUrl
    ? /^https:\/\/[^\s"'<>`]+$/i.test(String(opts.redirectUrl).trim())
      ? String(opts.redirectUrl).trim()
      : ''
    : worldUnauthRedirectUrl_(opts.fallbackUrl);
  const metaRefresh = '';
  const bodyAction = redirectUrl
    ? '<p>Opening the public ' +
      safeName +
      ' demo\u2026 If it does not open automatically, tap below.</p><a class="btn" href="' +
      worldEscapeHtml_(redirectUrl) +
      '" target="_top" rel="noopener noreferrer">' +
      worldEscapeHtml_(opts.buttonLabel || 'Open public ' + appName + ' demo') +
      '</a>'
    : '<p>Sign in with an authorized Google account or contact the owner.</p>';
  const redirectScript = redirectUrl
    ? '<script>(function(){var target=' +
      JSON.stringify(redirectUrl).replace(/</g, '\\u003c') +
      ';try{if(window.top&&window.top!==window){window.top.location.replace(target);}}catch(_){}})();</script>'
    : '';
  const html =
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
    metaRefresh +
    '<title>' +
    safeName +
    (redirectUrl ? ' — Redirecting' : ' — Access restricted') +
    '</title>' +
    '<style>*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;min-height:100vh;background:radial-gradient(ellipse at top,#10203a,#070B14 70%);color:#F1F5F9;font:15px/1.6 system-ui,-apple-system,sans-serif}body{padding:24px;display:flex;align-items:center;justify-content:center}.card{max-width:420px;width:100%;padding:28px;border:1px solid rgba(255,255,255,.14);border-radius:18px;background:rgba(13,21,38,.92);box-shadow:0 20px 50px rgba(0,0,0,.45)}h1{margin:0 0 8px;font-size:1.35rem;color:' +
    accent +
    '}p{margin:8px 0;color:#CBD5E1}.btn{display:inline-block;margin-top:16px;padding:11px 18px;border-radius:10px;background:' +
    accent +
    ';color:#070B14;font-weight:600;text-decoration:none}.meta{margin-top:14px;font:12px ui-monospace,monospace;color:#94A3B8}</style>' +
    '</head><body><main class="card">' +
    '<h1>' +
    (redirectUrl ? 'Redirecting to ' + safeName : safeName) +
    '</h1>' +
    '<p>' +
    safeHint +
    '</p>' +
    bodyAction +
    '<p class="meta">Ref: ' +
    safeCode +
    (safeReqId ? ' · ' + safeReqId : '') +
    '</p></main>' +
    redirectScript +
    '</body></html>';
  return HtmlService.createHtmlOutput(html)
    .setTitle(safeName + (redirectUrl ? ' — Redirecting' : ' — Access restricted'))
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT)
    .addMetaTag(
      'viewport',
      'width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover'
    );
}

// Return only destinations and opted-in dates/redacted pulses, never identities or credentials.
function worldLinks_(hideSky) {
  const properties = PropertiesService.getScriptProperties();
  return encodeURIComponent(
    JSON.stringify({
      sky: hideSky ? {} : worldSync_(),
      yutori: properties.getProperty('YUTORI_URL'),
      family: properties.getProperty('GROWINGTOGETHER_URL'),
      finora: properties.getProperty('FINORA_URL')
    })
  );
}

// Optional library calls are isolated from sign-in and normal business logic.
// The account must be explicitly enabled in this app and the library.
function worldSync_(kind, collect) {
  try {
    if (typeof UniverseSky === 'undefined') return {};
    const address = String(
      PropertiesService.getScriptProperties().getProperty('WORLD_SYNC_EMAIL') || ''
    )
      .trim()
      .toLowerCase();
    if (!address || address !== String(Session.getActiveUser().getEmail()).trim().toLowerCase())
      return {};
    if (!kind) return worldSnapshot_(UniverseSky.snapshot());
    const dates = collect();
    if (Array.isArray(dates)) UniverseSky.publish(kind, dates);
  } catch (_) {
    console.warn('Universe sync unavailable. Check library permissions and settings.');
  }
  return {};
}

// Optional owner-only redacted Life Pulse publisher (status/booleans/counts only).
function worldPulse_(world, collect) {
  try {
    if (typeof UniverseSky === 'undefined' || typeof UniverseSky.publishPulse !== 'function')
      return false;
    const address = String(
      PropertiesService.getScriptProperties().getProperty('WORLD_SYNC_EMAIL') || ''
    )
      .trim()
      .toLowerCase();
    if (!address || address !== String(Session.getActiveUser().getEmail()).trim().toLowerCase())
      return false;
    const payload = collect();
    if (payload && typeof payload === 'object') {
      UniverseSky.publishPulse(world, payload);
      return true;
    }
  } catch (_) {
    console.warn('Universe pulse unavailable. Check library permissions and settings.');
  }
  return false;
}

// Check the library boundary again before any data reaches a template or guide.
// Old or malformed library versions cannot add arbitrary fields to the page.
function worldSnapshot_(raw) {
  const result = {};
  const today = new Date().toISOString().slice(0, 10);
  function validDay(day) {
    if (
      typeof day !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      day.slice(0, 4) !== today.slice(0, 4)
    )
      return false;
    const date = new Date(day + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day;
  }
  for (const kind of ['habit', 'memory', 'win']) {
    if (Array.isArray(raw?.[kind])) result[kind] = [...new Set(raw[kind].filter(validDay))].sort();
  }
  const pulse = {};
  const count = (n) => Number.isInteger(n) && n >= 0 && n <= 9999;
  const { family, yutori, finora } = raw?.pulse || {};
  if (family?.updatedAt === today && typeof family.careDueSoon === 'boolean')
    pulse.family = { updatedAt: today, careDueSoon: family.careDueSoon };
  if (
    yutori?.updatedAt === today &&
    typeof yutori.habitObservedToday === 'boolean' &&
    count(yutori.openCount)
  )
    pulse.yutori = {
      updatedAt: today,
      habitObservedToday: yutori.habitObservedToday,
      openCount: yutori.openCount
    };
  if (
    finora?.updatedAt === today &&
    ['calm', 'watch', 'review'].includes(finora.status) &&
    count(finora.reviewCount)
  )
    pulse.finora = { updatedAt: today, status: finora.status, reviewCount: finora.reviewCount };
  if (Object.keys(pulse).length) result.pulse = pulse;
  return result;
}
// END YUTORI ACCESS
