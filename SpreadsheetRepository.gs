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

  /**
   * Fetches all non-empty rows from a sheet using header-based mapping,
   * buffered in memory for the current execution so multi-screen batch loads only read each sheet once.
   */
  function fetchSheetRows_(sheetName, headerRowIdx, firstDataRowIdx, maxRows, fromEnd) {
    var cacheKey = sheetName + '|' + (headerRowIdx || 0) + '|' + (firstDataRowIdx || 0) + '|' + (maxRows || 0) + '|' + (fromEnd ? 'END' : 'START');
    if (_executionSheetCache[cacheKey]) {
      return _executionSheetCache[cacheKey];
    }

    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName(sheetName);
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

    var headerValues = sheet.getRange(headerRowIdx, 1, 1, lastCol).getValues()[0];
    var headers = headerValues.map(function(h) { return String(h || '').trim(); });

    var startRow = (fromEnd && maxRows)
      ? Math.max(firstDataRowIdx, lastRow - maxRows + 1)
      : firstDataRowIdx;
    var endRow = (maxRows && !fromEnd)
      ? Math.min(lastRow, firstDataRowIdx + maxRows - 1)
      : lastRow;
    var numRows = Math.max(0, endRow - startRow + 1);
    var rawValues = numRows ? sheet.getRange(startRow, 1, numRows, lastCol).getValues() : [];
    var formulas = numRows ? sheet.getRange(startRow, 1, numRows, lastCol).getFormulas() : [];

    var mappedRows = [];
    for (var r = 0; r < rawValues.length; r++) {
      var rawRow = rawValues[r];
      var formulaRow = formulas[r];
      var rowObj = { _rowIndex: startRow + r, _formulaColumns: [] };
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
    var sheet = ss.getSheetByName(sheetName);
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
      var sheet = ss.getSheetByName(sheetName);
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
        if (!valuesByHeader.hasOwnProperty(h)) continue;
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

      for (var i = 0; i < lastCol; i++) {
        if (rowBuffer[i] !== '' && !existingFormulas[i]) {
          sheet.getRange(targetRow, i + 1).setValue(rowBuffer[i]);
        }
      }

      _executionSheetCache = {};
      return { rowIndex: targetRow, sheetName: sheetName };
    } finally {
      lock.releaseLock();
    }
  }

  /**
   * Updates specific editable cells in an existing row while protecting formula columns.
   */
  function updateRecord_(sheetName, headerRowIdx, firstDataRowIdx, rowIndex, valuesByHeader, editableHeaders) {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (!rowIndex || rowIndex < firstDataRowIdx) {
        throw new Error('Invalid row index for update.');
      }

      var ss = getSpreadsheet_();
      var sheet = ss.getSheetByName(sheetName);
      if (!sheet) {
        throw new Error('Target sheet "' + sheetName + '" not found.');
      }

      var lastCol = sheet.getLastColumn();
      var headers = sheet.getRange(headerRowIdx, 1, 1, lastCol).getValues()[0]
        .map(function(h) { return String(h || '').trim(); });
      var existingFormulas = sheet.getRange(rowIndex, 1, 1, lastCol).getFormulas()[0];

      for (var h in valuesByHeader) {
        if (!valuesByHeader.hasOwnProperty(h)) continue;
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
        sheet.getRange(rowIndex, colIdx + 1).setValue(Security.sanitizeInput_(valuesByHeader[h]));
      }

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
      var sheet = ss.getSheetByName(sheetName);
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
    var cache = CacheService.getScriptCache();
    var cached = cache.get('dob_val');
    if (cached) return cached;

    var dobSheetName = (settings && settings.DOB_SHEET) || 'SETUP & MASTER DATA';
    var dobCell = (settings && settings.DOB_CELL) || 'B6';

    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName(dobSheetName);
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

    if (isoStr) {
      cache.put('dob_val', isoStr, 3600);
    }
    return isoStr;
  }

  function clearAllCaches_() {
    _executionSheetCache = {};
    CacheService.getScriptCache().removeAll(['app_config_v3', 'app_config_v4', 'dob_val', 'vedic_daily_quote_v1']);
  }

  return {
    getSpreadsheet_: getSpreadsheet_,
    detectHeaderRow_: detectHeaderRow_,
    fetchSheetRows_: fetchSheetRows_,
    findRowIndexByHeaderValue_: findRowIndexByHeaderValue_,
    appendRecord_: appendRecord_,
    updateRecord_: updateRecord_,
    deleteRow_: deleteRow_,
    getCentralDob_: getCentralDob_,
    clearAllCaches_: clearAllCaches_
  };

})();
