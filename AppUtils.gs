/**
 * Growing Together — General Utilities
 * Handles date formatting, age calculation from central DOB in IST, and uniform API payloads.
 * Named AppUtils so it never shadows the built-in Apps Script Utilities service.
 */

var AppUtils = (function() {

  var DEFAULT_TIME_ZONE = 'Asia/Kolkata';

  function formatIsoDate_(dateObj, timeZone) {
    if (!dateObj || !(dateObj instanceof Date) || isNaN(dateObj.getTime())) return null;
    return Utilities.formatDate(dateObj, timeZone || DEFAULT_TIME_ZONE, 'yyyy-MM-dd');
  }

  function formatReadableDateWithDay_(dateStr, timeZone) {
    if (!dateStr) return '';
    var tz = timeZone || DEFAULT_TIME_ZONE;
    var parts = String(dateStr).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    var target = parts
      ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]), 12, 0, 0)
      : new Date(dateStr);
    if (isNaN(target.getTime())) return String(dateStr);

    var formatted = Utilities.formatDate(target, tz, 'EEE, dd MMM yyyy');
    var todayIso = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
    var todayParts = todayIso.split('-');
    var todayMid = new Date(Number(todayParts[0]), Number(todayParts[1]) - 1, Number(todayParts[2]), 12, 0, 0);
    var diffDays = Math.round((target.getTime() - todayMid.getTime()) / 86400000);

    if (diffDays === 0) return formatted + ' (Today)';
    if (diffDays === 1) return formatted + ' (Tomorrow)';
    if (diffDays > 1) return formatted + ' (in ' + diffDays + ' days)';
    if (diffDays === -1) return formatted + ' (Yesterday)';
    return formatted + ' (' + Math.abs(diffDays) + ' days ago)';
  }

  function calculateAgeDetail_(dobIsoStr, timeZone) {
    if (!dobIsoStr) {
      return {
        years: 0,
        months: 0,
        days: 0,
        totalMonths: 0,
        formatted: 'DOB not set',
        togetherText: 'Waiting for central DOB in workbook'
      };
    }

    var parts = String(dobIsoStr).split('-');
    var dob = parts.length === 3
      ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
      : new Date(dobIsoStr);

    if (isNaN(dob.getTime())) {
      return {
        years: 0,
        months: 0,
        days: 0,
        totalMonths: 0,
        formatted: 'Invalid DOB',
        togetherText: 'Check DOB format in workbook'
      };
    }

    var todayIso = Utilities.formatDate(new Date(), timeZone || DEFAULT_TIME_ZONE, 'yyyy-MM-dd');
    var todayParts = todayIso.split('-');
    var today = new Date(Number(todayParts[0]), Number(todayParts[1]) - 1, Number(todayParts[2]));
    var birth = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate());

    if (birth > today) {
      var diffDays = Math.ceil((birth.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return {
        years: 0,
        months: 0,
        days: diffDays,
        totalMonths: 0,
        formatted: 'Arriving in ' + diffDays + ' day' + (diffDays === 1 ? '' : 's'),
        togetherText: diffDays + ' day' + (diffDays === 1 ? '' : 's') + ' until arrival'
      };
    }

    var years = today.getFullYear() - birth.getFullYear();
    var months = today.getMonth() - birth.getMonth();
    var days = today.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      var prevMonthLastDay = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
      days += prevMonthLastDay;
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    var totalMonths = (years * 12) + months;
    var formatted = years === 0
      ? months + ' mo, ' + days + ' d'
      : years + ' yr' + (years === 1 ? '' : 's') + ', ' + months + ' mo';

    var togetherText = years === 0
      ? totalMonths + ' month' + (totalMonths === 1 ? '' : 's') + ' and ' + days + ' day' + (days === 1 ? '' : 's') + ' passed together'
      : years + ' year' + (years === 1 ? '' : 's') + ', ' + months + ' month' + (months === 1 ? '' : 's') + ' & ' + days + ' day' + (days === 1 ? '' : 's') + ' together';

    return {
      years: years,
      months: months,
      days: days,
      totalMonths: totalMonths,
      formatted: formatted,
      togetherText: togetherText
    };
  }

  function getIsoWeekKey_(dateStr) {
    if (!dateStr) return null;
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    var target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dayNum = target.getUTCDay() || 7;
    target.setUTCDate(target.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
    var weekNo = Math.ceil((((target - yearStart) / 86400000) + 1) / 7);
    return target.getUTCFullYear() + '-W' + String(weekNo).padStart(2, '0');
  }

  function parseBoolean_(val, defaultVal) {
    if (val === true || String(val).toLowerCase() === 'true' || String(val).toLowerCase() === 'yes') return true;
    if (val === false || String(val).toLowerCase() === 'false' || String(val).toLowerCase() === 'no') return false;
    return defaultVal !== undefined ? defaultVal : false;
  }

  function buildSuccessPayload_(data) {
    return {
      success: true,
      data: data,
      error: null,
      timestamp: new Date().toISOString()
    };
  }

  function buildErrorPayload_(errorMessage) {
    return {
      success: false,
      data: null,
      error: errorMessage,
      timestamp: new Date().toISOString()
    };
  }

  return {
    formatIsoDate_: formatIsoDate_,
    formatReadableDateWithDay_: formatReadableDateWithDay_,
    calculateAgeDetail_: calculateAgeDetail_,
    getIsoWeekKey_: getIsoWeekKey_,
    parseBoolean_: parseBoolean_,
    buildSuccessPayload_: buildSuccessPayload_,
    buildErrorPayload_: buildErrorPayload_
  };

})();
