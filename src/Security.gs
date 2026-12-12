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
    delete safe.ALLOWED_USERS;
    return safe;
  }

  function enforceAuthorization_(settings) {
    var policy = getAuthorizationPolicy_(settings);
    if (!policy.valid) throw new Error('Access restricted. The configured account list is invalid or unavailable.');
    if (!policy.restricted) return;
    var activeEmail = '';
    try {
      if (typeof Session !== 'undefined') activeEmail = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
    } catch (err) {}
    if (!activeEmail) throw new Error('Access restricted. Your signed-in Google account could not be verified.');
    if (policy.users.indexOf(activeEmail) === -1) throw new Error('Access restricted. This Google account is not authorized.');
  }

  function issueSessionTicket_() {
    if (typeof Utilities === 'undefined' || typeof CacheService === 'undefined') {
      return 'local-dev-ticket';
    }
    var token = Utilities.getUuid();
    try {
      CacheService.getUserCache().put('gt_ticket_' + token, '1', SESSION_TICKET_TTL_SEC);
    } catch (e) {
      console.warn('Could not cache session ticket: ' + e.message);
    }
    return token;
  }

  function verifySessionTicket_(ticket) {
    if (typeof CacheService === 'undefined') return true;
    var tok = String(ticket || '').trim();
    if (!tok) return false;
    try {
      return CacheService.getUserCache().get('gt_ticket_' + tok) === '1';
    } catch (e) {
      return false;
    }
  }

  function verifyWebRequest_(settings, sessionTicket, requireTicket) {
    enforceAuthorization_(settings);
    if (requireTicket && sessionTicket !== undefined && sessionTicket !== null && String(sessionTicket).trim() !== '') {
      if (!verifySessionTicket_(sessionTicket)) {
        throw new Error('Session expired. Please reload the page to continue.');
      }
    }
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
    if (typeof CacheService === 'undefined' || !token) return;
    var cache = CacheService.getScriptCache();
    var cacheKey = 'submit_tok_' + token;
    if (cache.get(cacheKey)) {
      throw new Error('Duplicate submission detected. This entry was already saved.');
    }
    cache.put(cacheKey, '1', 120);
  }

  return {
    enforceAuthorization_: enforceAuthorization_,
    getAuthorizationPolicy_: getAuthorizationPolicy_,
    publicSettings_: publicSettings_,
    issueSessionTicket_: issueSessionTicket_,
    verifySessionTicket_: verifySessionTicket_,
    verifyWebRequest_: verifyWebRequest_,
    isPersonalHeader_: isPersonalHeader_,
    redactRow_: redactRow_,
    sanitizeInput_: sanitizeInput_,
    checkAndRecordSubmissionToken_: checkAndRecordSubmissionToken_
  };

})();
