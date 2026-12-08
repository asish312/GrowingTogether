/**
 * Growing Together — Privacy, Authorization & Write-Validation Guard
 * Enforces family-only access, redacts sensitive identifiers, and validates server-side writes.
 */

var Security = (function() {

  function enforceAuthorization_(settings) {
    var activeEmail = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
    var allowedRaw = (settings && settings.ALLOWED_USERS) ? String(settings.ALLOWED_USERS).trim() : '';
    if (!allowedRaw) {
      throw new Error('Access is not configured. Add the exact authorized Google account emails to ALLOWED_USERS in APP CONFIG. Public or unrestricted access is not supported.');
    }

    var allowedList = allowedRaw.split(',').map(function(email) {
      return email.trim().toLowerCase();
    }).filter(Boolean);
    if (allowedList.length === 0) {
      throw new Error('ALLOWED_USERS must contain at least one authorized Google account email.');
    }
    var invalidEmail = allowedList.filter(function(email) {
      return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    })[0];
    if (invalidEmail) {
      throw new Error('ALLOWED_USERS contains an invalid email address: "' + invalidEmail + '".');
    }
    if (!activeEmail) {
      throw new Error('Google could not identify the signed-in user. Deploy the web app to run as the user accessing it, then retry.');
    }
    if (allowedList.indexOf(activeEmail) === -1) {
      throw new Error('Access restricted. Your Google account (' + activeEmail + ') is not in the authorized family list.');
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
      if (!safeCopy.hasOwnProperty(key) || key.indexOf('_') === 0) continue;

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

  /**
   * Returns the effective personal-data privacy preference for the current user.
   * A workbook-wide privacy setting always overrides the per-user preference.
   */
  function isPrivacyModeEnabled_(settings) {
    if (AppUtils.parseBoolean_(settings && settings.HIDE_PERSONAL_DATA, false)) return true;
    return PropertiesService.getUserProperties().getProperty('HIDE_PERSONAL_DATA') === 'true';
  }

  function setPrivacyMode_(enabled, settings) {
    var enforced = AppUtils.parseBoolean_(settings && settings.HIDE_PERSONAL_DATA, false);
    var nextValue = enforced || AppUtils.parseBoolean_(enabled, false);
    PropertiesService.getUserProperties().setProperty('HIDE_PERSONAL_DATA', nextValue ? 'true' : 'false');
    return { privacyMode: nextValue, enforced: enforced };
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
    var cache = CacheService.getScriptCache();
    var cacheKey = 'submit_tok_' + token;
    if (cache.get(cacheKey)) {
      throw new Error('Duplicate submission detected. This entry was already saved.');
    }
    cache.put(cacheKey, '1', 120);
  }

  return {
    enforceAuthorization_: enforceAuthorization_,
    redactRow_: redactRow_,
    sanitizeInput_: sanitizeInput_,
    checkAndRecordSubmissionToken_: checkAndRecordSubmissionToken_,
    isPrivacyModeEnabled_: isPrivacyModeEnabled_,
    setPrivacyMode_: setPrivacyMode_
  };

})();
