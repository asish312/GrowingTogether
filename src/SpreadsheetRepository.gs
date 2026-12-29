/**
 * Growing Together — Dynamic Workbook Repository
 * Reads and writes records using header-based mapping, formula protection,
 * in-memory per-execution buffering, and screen-level caching.
 */

var SpreadsheetRepository = (function() {

  var _executionSheetCache = {};
  var _spreadsheetInstance = null;

  function getSpreadsheet_() {
    if (_spreadsheetInstance) return _spreadsheetInstance;
    var scriptProps = PropertiesService.getScriptProperties();
    var ssId = scriptProps.getProperty('DEFAULT_SPREADSHEET_ID') || scriptProps.getProperty('SPREADSHEET_ID');
    if (ssId && String(ssId).trim()) {
      _spreadsheetInstance = SpreadsheetApp.openById(String(ssId).trim());
      return _spreadsheetInstance;
    }
    var active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) {
      _spreadsheetInstance = active;
      return _spreadsheetInstance;
    }
    throw new Error('Spreadsheet ID is not configured. Add DEFAULT_SPREADSHEET_ID or SPREADSHEET_ID in Project Settings > Script Properties.');
  }

  /**
   * Auto-detects the most likely header row if not explicitly specified in APP CONFIG.
   */
  function detectHeaderRow_(sheet, maxScanRows) {
    var limit = Math.min(sheet.getLastRow(), maxScanRows || 20);
    var lastCol = sheet.getLastColumn();
    if (limit < 1 || lastCol < 1) return { headerRow: 1, firstDataRow: 2 };

    var grid = sheet.getRange(1, 1, limit, lastCol).getValues();
    var bestRow = 1;
    var bestScore = 0;

    for (var r = 0; r < grid.length; r++) {
      var nonEmptyStrings = 0;
      for (var c = 0; c < grid[r].length; c++) {
        var cell = grid[r][c];
        if (typeof cell === 'string' && cell.trim().length > 0 && cell.indexOf('---') !== 0) {
          nonEmptyStrings++;
        }
      }
      if (nonEmptyStrings > bestScore) {
        bestScore = nonEmptyStrings;
        bestRow = r + 1;
      }
    }

    return {
      headerRow: bestRow,
      firstDataRow: bestRow + 1
    };
  }

  function resolveSheet_(ss, sheetName) {
    if (!ss || !sheetName) return null;
    var exact = ss.getSheetByName(sheetName);
    if (exact) return exact;
    if (sheetName.length > 31) {
      return ss.getSheetByName(sheetName.slice(0, 31));
    }
    return null;
  }

  function readRangeGrid_(sheetName, a1Notation) {
    var cacheKey = 'RANGE|' + sheetName + '|' + a1Notation;
    if (_executionSheetCache[cacheKey]) {
      return _executionSheetCache[cacheKey];
    }
    var ss = getSpreadsheet_();
    var sheet = resolveSheet_(ss, sheetName);
    if (!sheet) return [];
    var vals = sheet.getRange(a1Notation).getDisplayValues();
    _executionSheetCache[cacheKey] = vals;
    return vals;
  }

  /**
   * Fetches all non-empty rows from a sheet using header-based mapping,
   * buffered in memory for the current execution so multi-screen batch loads only read each sheet once.
   */
  function fetchSheetRows_(sheetName, headerRowIdx, firstDataRowIdx, maxRows) {
    var cacheKey = sheetName + '|' + (headerRowIdx || 0) + '|' + (firstDataRowIdx || 0) + '|' + (maxRows || 0);
    if (_executionSheetCache[cacheKey]) {
      return _executionSheetCache[cacheKey];
    }

    var ss = getSpreadsheet_();
    var sheet = resolveSheet_(ss, sheetName);
    if (!sheet) {
      var missingRes = { missing: true, headers: [], rows: [] };
      _executionSheetCache[cacheKey] = missingRes;
      return missingRes;
    }

    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastCol < 1 || lastRow < 1) {
      var emptyRes = { missing: false, headers: [], rows: [] };
      _executionSheetCache[cacheKey] = emptyRes;
      return emptyRes;
    }

    if (!headerRowIdx || headerRowIdx < 1) {
      var detected = detectHeaderRow_(sheet, 20);
      headerRowIdx = detected.headerRow;
      firstDataRowIdx = firstDataRowIdx || detected.firstDataRow;
    } else {
      firstDataRowIdx = firstDataRowIdx || (headerRowIdx + 1);
    }

    if (lastRow < firstDataRowIdx) {
      var onlyHeaders = sheet.getRange(headerRowIdx, 1, 1, lastCol).getValues()[0]
        .map(function(h) { return String(h || '').trim(); })
        .filter(Boolean);
      var hdrRes = { missing: false, headers: onlyHeaders, rows: [] };
      _executionSheetCache[cacheKey] = hdrRes;
      return hdrRes;
    }

    var endRow = maxRows ? Math.min(lastRow, firstDataRowIdx + maxRows - 1) : lastRow;
    var numRows = endRow - firstDataRowIdx + 1;
    var dataRange = sheet.getRange(firstDataRowIdx, 1, numRows, lastCol);
    var headerValues, rawValues;
    if (firstDataRowIdx === headerRowIdx + 1) {
      // One value read for contiguous headers + records; formula metadata is
      // still read from the original data range to preserve write protection.
      var combined = sheet.getRange(headerRowIdx, 1, numRows + 1, lastCol).getValues();
      headerValues = combined[0];
      rawValues = combined.slice(1);
    } else {
      headerValues = sheet.getRange(headerRowIdx, 1, 1, lastCol).getValues()[0];
      rawValues = dataRange.getValues();
    }
    var headers = headerValues.map(function(h) { return String(h || '').trim(); });
    var formulas = dataRange.getFormulas();

    var mappedRows = [];
    for (var r = 0; r < rawValues.length; r++) {
      var rawRow = rawValues[r];
      var formulaRow = formulas[r];
      var rowObj = { _rowIndex: firstDataRowIdx + r, _formulaColumns: [] };
      var hasData = false;

      for (var c = 0; c < headers.length; c++) {
        var hName = headers[c];
        if (!hName) continue;

        if (formulaRow[c]) {
          rowObj._formulaColumns.push(hName);
        }

        var val = rawRow[c];
        if (typeof val === 'string' && /^#(NAME|REF|VALUE|DIV\/0|N\/A|NUM|ERROR)!?/.test(val)) {
          val = null;
        }
        if (val instanceof Date) {
          if (isNaN(val.getTime()) || val.getFullYear() <= 1900) {
            val = null;
          } else {
            val = AppUtils.formatIsoDate_(val);
          }
        }

        if (val !== null && val !== '' && val !== undefined) {
          hasData = true;
        }
        rowObj[hName] = val;
      }

      if (hasData) {
        mappedRows.push(rowObj);
      }
    }

    var result = {
      missing: false,
      headers: headers.filter(Boolean),
      rows: mappedRows
    };
    _executionSheetCache[cacheKey] = result;
    return result;
  }

  /**
   * Finds the first row index matching a value in a specific header column.
   */
  function findRowIndexByHeaderValue_(sheetName, headerRowIdx, firstDataRowIdx, matchHeader, matchValue) {
    var ss = getSpreadsheet_();
    var sheet = resolveSheet_(ss, sheetName);
    if (!sheet) return -1;

    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow < firstDataRowIdx || lastCol < 1) return -1;

    var headers = sheet.getRange(headerRowIdx, 1, 1, lastCol).getValues()[0]
      .map(function(h) { return String(h || '').trim(); });
    var colIdx = headers.indexOf(matchHeader);
    if (colIdx === -1) return -1;

    var colVals = sheet.getRange(firstDataRowIdx, colIdx + 1, lastRow - firstDataRowIdx + 1, 1).getValues();
    var target = String(matchValue || '').trim().toLowerCase();
    for (var r = 0; r < colVals.length; r++) {
      if (String(colVals[r][0] || '').trim().toLowerCase() === target) {
        return firstDataRowIdx + r;
      }
    }
    return -1;
  }

  /**
   * Appends a new record to the target sheet, mapping by header name and protecting formula columns.
   */
  function appendRecord_(sheetName, headerRowIdx, firstDataRowIdx, valuesByHeader, editableHeaders) {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var ss = getSpreadsheet_();
      var sheet = resolveSheet_(ss, sheetName);
      if (!sheet) {
        throw new Error('Target sheet "' + sheetName + '" not found.');
      }

      var lastCol = sheet.getLastColumn();
      var headers = sheet.getRange(headerRowIdx, 1, 1, lastCol).getValues()[0]
        .map(function(h) { return String(h || '').trim(); });

      var targetRow = Math.max(sheet.getLastRow() + 1, firstDataRowIdx);
      var existingFormulas = sheet.getRange(targetRow, 1, 1, lastCol).getFormulas()[0];
      var rowBuffer = new Array(lastCol);
      for (var c = 0; c < lastCol; c++) {
        rowBuffer[c] = '';
      }

      for (var h in valuesByHeader) {
        if (!Object.prototype.hasOwnProperty.call(valuesByHeader, h)) continue;
        if (editableHeaders.indexOf(h) === -1) {
          throw new Error('Field "' + h + '" is not approved for editing in APP CONFIG.');
        }
        var colIdx = headers.indexOf(h);
        if (colIdx === -1) {
          throw new Error('Header "' + h + '" not found in sheet "' + sheetName + '".');
        }
        if (existingFormulas[colIdx]) {
          throw new Error('Protected formula column "' + h + '" cannot be overwritten.');
        }
        rowBuffer[colIdx] = Security.sanitizeInput_(valuesByHeader[h]);
      }

      var writes = [];
      for (var i = 0; i < lastCol; i++) {
        if (rowBuffer[i] !== '' && !existingFormulas[i]) writes.push({col:i+1,value:rowBuffer[i]});
      }
      writeColumnRuns_(sheet, targetRow, writes);

      _executionSheetCache = {};
      return { rowIndex: targetRow, sheetName: sheetName };
    } finally {
      lock.releaseLock();
    }
  }

  // Batch only contiguous approved cells: never rewrite intervening formulas,
  // existing values, or columns omitted by the caller.
  function writeColumnRuns_(sheet, row, writes) {
    writes.sort(function(a,b){return a.col-b.col;});
    for (var i=0;i<writes.length;) {
      var first=writes[i].col, values=[writes[i].value]; i++;
      while(i<writes.length && writes[i].col===first+values.length) {values.push(writes[i].value);i++;}
      sheet.getRange(row,first,1,values.length).setValues([values]);
    }
  }

  /**
   * Updates specific editable cells in an existing row while protecting formula columns.
   */
  function updateRecord_(sheetName, headerRowIdx, firstDataRowIdx, rowIndex, valuesByHeader, editableHeaders, expected) {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (!Number.isInteger(rowIndex) || rowIndex < firstDataRowIdx) {
        throw new Error('Invalid row index for update.');
      }

      var ss = getSpreadsheet_();
      var sheet = resolveSheet_(ss, sheetName);
      if (!sheet) {
        throw new Error('Target sheet "' + sheetName + '" not found.');
      }

      if (rowIndex > sheet.getLastRow()) throw new Error('Record no longer exists. Refresh before editing.');
      var lastCol = sheet.getLastColumn();
      var headers = sheet.getRange(headerRowIdx, 1, 1, lastCol).getValues()[0]
        .map(function(h) { return String(h || '').trim(); });
      var current = sheet.getRange(rowIndex, 1, 1, lastCol);
      var existingFormulas = current.getFormulas()[0];
      if (expected) {
        var values = current.getValues()[0];
        Object.keys(expected).forEach(function(key) {
          var value = values[headers.indexOf(key)];
          if (value instanceof Date) value = AppUtils.formatIsoDate_(value);
          if (value !== expected[key]) throw Error('This record changed. Refresh before editing.');
        });
      }

      var writes = [];
      for (var h in valuesByHeader) {
        if (!Object.prototype.hasOwnProperty.call(valuesByHeader, h)) continue;
        if (editableHeaders.indexOf(h) === -1) {
          throw new Error('Field "' + h + '" is not approved for editing.');
        }
        var colIdx = headers.indexOf(h);
        if (colIdx === -1) {
          throw new Error('Header "' + h + '" not found in "' + sheetName + '".');
        }
        if (existingFormulas[colIdx]) {
          throw new Error('Cannot overwrite formula cell in column "' + h + '".');
        }
        writes.push({col:colIdx+1,value:Security.sanitizeInput_(valuesByHeader[h])});
      }
      writeColumnRuns_(sheet,rowIndex,writes);

      _executionSheetCache = {};
      return { rowIndex: rowIndex, sheetName: sheetName };
    } finally {
      lock.releaseLock();
    }
  }

  /**
   * Deletes a specific data row (used by test cleanup utilities).
   */
  function deleteRow_(sheetName, firstDataRowIdx, rowIndex) {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (!rowIndex || rowIndex < (firstDataRowIdx || 2)) {
        throw new Error('Invalid row index for deletion: ' + rowIndex);
      }

      var ss = getSpreadsheet_();
      var sheet = resolveSheet_(ss, sheetName);
      if (!sheet) {
        throw new Error('Target sheet "' + sheetName + '" not found.');
      }

      if (rowIndex > sheet.getLastRow()) {
        return { deleted: false, sheetName: sheetName, rowIndex: rowIndex, message: 'Row already removed.' };
      }

      sheet.deleteRow(rowIndex);
      _executionSheetCache = {};
      return { deleted: true, sheetName: sheetName, rowIndex: rowIndex };
    } finally {
      lock.releaseLock();
    }
  }

  function getCentralDob_(settings) {
    var cache = typeof CacheService !== 'undefined' ? CacheService.getScriptCache() : null;
    var cached = cache ? cache.get('dob_val') : null;
    if (cached) return cached;

    var dobSheetName = (settings && settings.DOB_SHEET) || 'SETUP & MASTER DATA';
    var dobCell = (settings && settings.DOB_CELL) || 'B6';

    var ss = getSpreadsheet_();
    var sheet = resolveSheet_(ss, dobSheetName);
    if (!sheet) return null;

    var val = sheet.getRange(dobCell).getValue();
    var isoStr = null;
    if (val instanceof Date && !isNaN(val.getTime())) {
      isoStr = AppUtils.formatIsoDate_(val);
    } else if (typeof val === 'string' && val.trim()) {
      var parsed = new Date(val);
      if (!isNaN(parsed.getTime())) {
        isoStr = AppUtils.formatIsoDate_(parsed);
      }
    }

    if (isoStr && cache) {
      cache.put('dob_val', isoStr, 3600);
    }
    return isoStr;
  }

  function clearAllCaches_() {
    _executionSheetCache = {};
    if (typeof CacheService !== 'undefined') {
      try { CacheService.getScriptCache().removeAll(['app_config_v6', 'app_config_v5', 'app_config_v4', 'app_config_v3', 'dob_val', 'vedic_daily_quote_v1']); }
      catch (err) { console.warn('Cache invalidation unavailable; cached data may persist until expiry.'); }
    }
  }

  var ALLOWED_PROFILE_CELLS = {
    'SETUP & MASTER DATA|B5': true,
    'SETUP & MASTER DATA|B6': true,
    'SETUP & MASTER DATA|B11': true,
    'SETUP & MASTER DATA|B12': true,
    'SETUP & MASTER DATA|B21': true,
    'SETUP & MASTER DATA|B22': true,
    'SETUP & MASTER DATA|B24': true,
    'FINANCIAL PLANNING|B43': true,
    'FINANCIAL PLANNING|B44': true,
    'FINANCIAL PLANNING|B45': true,
    'FINANCIAL PLANNING|B53': true
  };

  function updateAppSettings_(updatesMap) {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var ss = getSpreadsheet_();
      var sheet = resolveSheet_(ss, 'APP CONFIG');
      if (!sheet) throw new Error('APP CONFIG sheet not found.');

      var lastRow = sheet.getLastRow();
      var vals = sheet.getRange(1, 1, lastRow, 4).getValues();
      var rowByKey = {};
      var inSettings = false;
      var insertBeforeRow = -1;

      for (var r = 0; r < vals.length; r++) {
        var colA = String(vals[r][0] || '').trim();
        var upperA = colA.toUpperCase();
        if (upperA.indexOf('A. APP SETTINGS') === 0 || upperA.indexOf('BLOCK: SETTINGS') === 0) {
          inSettings = true;
          continue;
        }
        if (inSettings && (/^[B-H]\.\s+/.test(upperA) || upperA.indexOf('BLOCK:') === 0 || upperA.indexOf('---') === 0)) {
          insertBeforeRow = r + 1;
          break;
        }
        if (inSettings && colA && colA !== 'Setting Key' && colA !== 'Key') {
          rowByKey[colA] = r + 1;
        }
      }

      var todayIso = AppUtils.formatIsoDate_(new Date());
      var updated = [];
      // Batch formula checks once for existing settings rows instead of calling getFormula() per key.
      var existingRowNums = Object.keys(rowByKey).map(function(k) { return rowByKey[k]; });
      var minSettingsRow = existingRowNums.length ? Math.min.apply(null, existingRowNums) : 0;
      var maxSettingsRow = existingRowNums.length ? Math.max.apply(null, existingRowNums) : 0;
      var formulaByRow = {};
      if (minSettingsRow > 0 && maxSettingsRow >= minSettingsRow) {
        var fVals = sheet.getRange(minSettingsRow, 2, maxSettingsRow - minSettingsRow + 1, 1).getFormulas();
        for (var fi = 0; fi < fVals.length; fi++) {
          if (fVals[fi][0]) formulaByRow[minSettingsRow + fi] = true;
        }
      }
      for (var k in updatesMap) {
        if (!Object.prototype.hasOwnProperty.call(updatesMap, k)) continue;
        var cleanVal = Security.sanitizeInput_(updatesMap[k]);
        var targetRow = rowByKey[k];
        if (targetRow) {
          if (formulaByRow[targetRow]) {
            throw new Error('Setting "' + k + '" is formula-protected.');
          }
          sheet.getRange(targetRow, 2).setValue(cleanVal);
          sheet.getRange(targetRow, 4).setValue(todayIso);
          updated.push(k);
        } else if (insertBeforeRow > 1) {
          sheet.insertRowBefore(insertBeforeRow);
          sheet.getRange(insertBeforeRow, 1, 1, 4).setValues([[k, cleanVal, 'Updated via Settings UI', todayIso]]);
          insertBeforeRow++;
          updated.push(k);
        }
      }
      _executionSheetCache = {};
      return updated;
    } finally {
      lock.releaseLock();
    }
  }

  function updateDomainInsightConfig_(domainKey, updates) {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var ss = getSpreadsheet_();
      var sheet = resolveSheet_(ss, 'APP CONFIG');
      if (!sheet) throw new Error('APP CONFIG sheet not found.');

      var lastRow = sheet.getLastRow();
      var vals = sheet.getRange(1, 1, lastRow, 8).getValues();
      var inDomain = false;
      var matchRow = -1;

      for (var r = 0; r < vals.length; r++) {
        var colA = String(vals[r][0] || '').trim();
        var upperA = colA.toUpperCase();
        if (upperA.indexOf('G. DOMAIN INSIGHT') === 0 || upperA.indexOf('DOMAIN_INSIGHT') !== -1) {
          inDomain = true;
          continue;
        }
        if (inDomain && colA === domainKey) {
          matchRow = r + 1;
          break;
        }
      }

      if (matchRow === -1) {
        throw new Error('Domain "' + domainKey + '" was not found in APP CONFIG.');
      }

      var domainWrites = [];
      if (updates.parentPriority !== undefined) {
        domainWrites.push({ col: 5, value: Security.sanitizeInput_(updates.parentPriority) });
      }
      if (updates.dynamicPrompt !== undefined) {
        domainWrites.push({ col: 6, value: Security.sanitizeInput_(updates.dynamicPrompt) });
      }
      if (updates.offlineRule !== undefined) {
        domainWrites.push({ col: 7, value: Security.sanitizeInput_(updates.offlineRule) });
      }
      if (updates.enabled !== undefined) {
        domainWrites.push({ col: 8, value: Boolean(updates.enabled) ? 'TRUE' : 'FALSE' });
      }
      if (domainWrites.length) {
        writeColumnRuns_(sheet, matchRow, domainWrites);
      }
      _executionSheetCache = {};
      return { domainKey: domainKey, rowIndex: matchRow };
    } finally {
      lock.releaseLock();
    }
  }

  function updateAllowedCells_(cellUpdates) {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var ss = getSpreadsheet_();
      var saved = [], prepared = [];
      (cellUpdates || []).forEach(function(item) {
        var id = String(item.sheetName || '') + '|' + String(item.cellA1 || '').toUpperCase();
        if (!ALLOWED_PROFILE_CELLS[id]) {
          throw new Error('Cell "' + id + '" is not in the editable settings allowlist.');
        }
        var sheet = resolveSheet_(ss, item.sheetName);
        if (!sheet) throw new Error('Sheet "' + item.sheetName + '" not found.');
        var rng = sheet.getRange(item.cellA1);
        if (rng.getFormula()) {
          throw new Error('Protected formula cell "' + id + '" cannot be overwritten.');
        }
        var val = item.value;
        if (typeof val === 'string') val = Security.sanitizeInput_(val);
        if (val instanceof Date && isNaN(val.getTime())) throw new Error('Invalid date in settings.');
        prepared.push({range:rng,value:val,id:id});
      });
      prepared.forEach(function(item){item.range.setValue(item.value);saved.push(item.id);});
      _executionSheetCache = {};
      return saved;
    } finally {
      lock.releaseLock();
    }
  }

  return {
    getSpreadsheet_: getSpreadsheet_,
    resolveSheet_: resolveSheet_,
    readRangeGrid_: readRangeGrid_,
    detectHeaderRow_: detectHeaderRow_,
    fetchSheetRows_: fetchSheetRows_,
    findRowIndexByHeaderValue_: findRowIndexByHeaderValue_,
    appendRecord_: appendRecord_,
    updateRecord_: updateRecord_,
    updateAppSettings_: updateAppSettings_,
    updateDomainInsightConfig_: updateDomainInsightConfig_,
    updateAllowedCells_: updateAllowedCells_,
    deleteRow_: deleteRow_,
    getCentralDob_: getCentralDob_,
    clearAllCaches_: clearAllCaches_
  };

})();
