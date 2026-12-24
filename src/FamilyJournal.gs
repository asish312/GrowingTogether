// One child per family workbook. Never register these tabs as dashboard sources.
const JOURNAL_HEADERS_ = {
  Child_Guide: ['stage', 'focus', 'principle', 'practice'],
  Shared_Moments: ['recorded_at', 'author', 'activity', 'shared_note', 'request_id']
};

// Legacy prefixes stay valid. Extend only on explicit writes that need the extra fields.
const MOMENT_EXTRA_ = ['thread_a', 'thread_b', 'chapter', 'parent_takeaway'];
const MOMENT_CHAPTERS_ = ['joy', 'lesson', 'comeback', 'restart', 'win', 'gratitude'];

function matchesJournalHeaders_(sheet, headers, extra) {
  const width = sheet.getLastColumn();
  const expected = width === headers.length ? headers : headers.concat(extra);
  return width === expected.length && sheet.getRange(1, 1, 1, width).getValues()[0]
    .every((v, i) => v === expected[i]);
}

function journalSheet_(book, name, create) {
  const headers = JOURNAL_HEADERS_[name];
  let sheet = book.getSheetByName(name);
  if (!sheet && create) {
    sheet = book.insertSheet(name);
    const rows = [headers];
    if (name === 'Child_Guide')
      familyPrinciples_().forEach((p, i) =>
        rows.push([i ? '' : 'unspecified', i ? '' : 'connect', p.key, p.action])
      );
    sheet.getRange(1, 1, rows.length, headers.length).setValues(rows);
    sheet.setFrozenRows(1);
  }
  const extra = name === 'Shared_Moments' ? MOMENT_EXTRA_ : [];
  if (!sheet || !matchesJournalHeaders_(sheet, headers, extra))
    throw Error('Check the family journal setup.');
  return sheet;
}

function journalLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

// Editor only. Existing sheets must match exactly and are never overwritten.
function setupFamilyJournal_() {
  if (Security.enforceAuthorization_() !== 'parent')
    throw Error('Configure family accounts first.');
  journalLock_(() => {
    const book = SpreadsheetRepository.getSpreadsheet_();
    for (const name of Object.keys(JOURNAL_HEADERS_))
      if (book.getSheetByName(name)) journalSheet_(book, name, false);
    for (const name of Object.keys(JOURNAL_HEADERS_)) journalSheet_(book, name, true);
    SpreadsheetApp.flush();
  });
}

function journalSession_(ticket) {
  const role = Security.verifyWebRequest_(null, ticket, true, true);
  if (!role) throw Error('Family account required.');
  const settings = AppConfig.loadConfiguration_().settings;
  if (AppUtils.parseBoolean_(settings.HIDE_PERSONAL_DATA, false)) throw Error('Journal hidden.');
  const book = SpreadsheetRepository.getSpreadsheet_();
  return { role, settings, book, sheet: journalSheet_(book, 'Shared_Moments') };
}

function momentFields_(details, role, book) {
  if (!details || typeof details !== 'object' || Array.isArray(details))
    throw Error('Invalid moment details.');
  const { chapter = '', takeaway = '', pair = [], thanksTo = '' } = details;
  if ((chapter !== '' && !MOMENT_CHAPTERS_.includes(chapter)) ||
      (chapter === 'lesson' && role !== 'parent') ||
      typeof takeaway !== 'string' || takeaway.length > 240 || /[\u0000-\u001f]/.test(takeaway) ||
      /^[=+@-]/.test(takeaway.trim()) || (takeaway && chapter !== 'lesson'))
    throw Error('Check your chapter and reflection.');
  if (!Array.isArray(pair) || (pair.length && (pair.length !== 2 || pair[0] === pair[1])))
    throw Error('Choose two different threads.');
  const gratitude = chapter === 'gratitude';
  if (gratitude ? !thanksTo || pair.length : thanksTo !== '')
    throw Error('Choose one person to thank.');
  const ids = gratitude ? [thanksTo] : pair;
  if (ids.length) {
    const members = readFamilyMemberRows_(familyMembersSheet_(book, false), role);
    if (!ids.every(id => typeof id === 'string' && /^[a-z0-9_][a-z0-9_-]{0,31}$/i.test(id) &&
      members.some(m => m.id === id))) throw Error('Check the selected family members.');
  }
  // A single recipient in thread_b never creates a two-person bridge.
  return [pair[0] || '', thanksTo || pair[1] || '', chapter, Security.sanitizeInput_(takeaway)];
}

function recordFamilyMoment(activity, note, requestId, details, ticket) {
  // Previously deployed clients send their session ticket as argument four.
  if (arguments.length === 4) {
    ticket = details;
    details = {};
  }
  const { role, sheet, book } = journalSession_(ticket);
  if (
    !familyPrinciples_().some((p) => p.key === activity) ||
    typeof note !== 'string' ||
    note.length > 240 ||
    (details && details.chapter === 'gratitude' && !note.trim()) ||
    /[\u0000-\u001f]/.test(note) ||
    /^[=+@-]/.test(note.trim())
  )
    throw Error('Choose an activity and use a short plain text note.');
  Security.checkAndRecordSubmissionToken_(requestId);
  journalLock_(() => {
    const fields = momentFields_(details, role, book);
    // A retry after cache expiry must not duplicate a keepsake.
    const n = sheet.getLastRow();
    if (
      n > 1 &&
      sheet
        .getRange(2, 5, n - 1, 1)
        .createTextFinder(requestId)
        .matchEntireCell(true)
        .findNext()
    )
      return;
    const row = [new Date(), role, activity, Security.sanitizeInput_(note), requestId];
    if (fields.some(Boolean)) {
      const width = JOURNAL_HEADERS_.Shared_Moments.length;
      if (sheet.getLastColumn() === width)
        sheet.getRange(1, width + 1, 1, MOMENT_EXTRA_.length).setValues([MOMENT_EXTRA_]);
      row.push(...fields);
    }
    sheet.appendRow(row);
    SpreadsheetApp.flush();
  });
  return { saved: true };
}

// All timeline paths use the same role-scoped projection, including older pages.
function journalEntries_(sheet, start, end, role, day, items) {
  const extended = sheet.getLastColumn() > JOURNAL_HEADERS_.Shared_Moments.length;
  return end < 2
    ? []
    : sheet
        .getRange(start, 1, end - start + 1, extended ? (role === 'parent' ? 9 : 8) : 4)
        .getValues()
        .reverse()
        .filter(
          ([date, author, key]) =>
            date instanceof Date &&
            ['child', 'parent'].includes(author) &&
            items.some((p) => p.key === key)
        )
        .map(([date, author, key, note, , a, b, chapter, takeaway]) => {
          const entry = { date: day(date), author, key, note: String(note).slice(0, 240) };
          if (chapter === 'gratitude' && b && !a) entry.thanksTo = String(b);
          if (a && b && a !== b) entry.pair = [String(a), String(b)];
          if (MOMENT_CHAPTERS_.includes(chapter) && (chapter !== 'lesson' || role === 'parent'))
            entry.chapter = chapter;
          if (role === 'parent' && entry.chapter === 'lesson' && takeaway)
            entry.takeaway = String(takeaway).slice(0, 240);
          return entry;
        });
}

function sheetPrinciples_(book) {
  const base = familyPrinciples_();
  try {
    const guide = journalSheet_(book, 'Child_Guide');
    const last = guide.getLastRow();
    if (last >= 2) {
      const rows = guide.getRange(2, 3, last - 1, 2).getValues();
      const map = new Map();
      for (const [kRaw, practiceRaw] of rows) {
        const k = String(kRaw || '').trim();
        const practice = String(practiceRaw || '').trim();
        if (!k || !practice || practice.length > 240 || /[\u0000-\u001f]/.test(practice) || /^[=+@-]/.test(practice)) continue;
        map.set(k, practice);
      }
      return base.map((p) => (map.has(p.key) ? { key: p.key, label: p.label, action: map.get(p.key) } : p));
    }
  } catch (_) {}
  return base;
}

function readFamilyJournal(before, ticket) {
  const { role, settings, book, sheet } = journalSession_(ticket);
  if (!Number.isSafeInteger(before) || before < 0) throw Error('Invalid page.');
  const end = Math.min(sheet.getLastRow(), before || Infinity);
  const start = Math.max(2, end - 24);
  const items = sheetPrinciples_(book);
  const zone = book.getSpreadsheetTimeZone();
  const day = (d) => Utilities.formatDate(d, zone, 'yyyy-MM-dd');
  const entries = journalEntries_(sheet, start, end, role, day, items);
  const page = {
    role,
    entries,
    before: start > 2 ? start - 1 : 0,
    choices: items.map(({ key, label, action }) => ({ key, label, action }))
  };
  if (!before) page.periods = lifeChapters_(book);
  if (role === 'child' || before) return page;

  const [band, focus] = journalSheet_(book, 'Child_Guide').getRange(2, 1, 1, 2).getValues()[0];
  const stage = ['baby', 'early', 'school', 'teen'].includes(band) ? band : 'unspecified';
  const today = day(new Date());
  const last = entries[0];
  const recent =
    last &&
    Date.parse(today) - Date.parse(last.date) >= 0 &&
    Date.parse(today) - Date.parse(last.date) < 7 * 86400000;
  const rule =
    items.find((p) => p.key === (recent ? last.key : focus)) ||
    items.find((p) => p.key === 'connect');
  const habits = worldSync_().habit;
  const together = Array.isArray(habits) && habits.includes(today);
  const prefix = together ? 'After your own routine, make space for a moment together. ' : '';
  const action =
    stage === 'baby'
      ? 'Watch for a glance or sound. Respond softly, then pause. Let your baby turn away or rest.'
      : stage === 'teen'
        ? 'Ask permission first. ' + rule.action
        : rule.action;
  page.guide = {
    why: recent ? 'From “' + rule.label + '” · ' + last.date : 'Family focus · ' + rule.label,
    action: prefix + action,
    principles: items
  };
  const ai = AIAdvisor.familyPractice_(
    settings,
    { stage, principle: rule.key, recent: Boolean(recent), personalRoutineToday: together },
    today
  );
  if (ai) page.guide.suggestion = ai;
  return page;
}

// Called only inside the existing owner-only UniverseSky publisher.
// A separate switch covers the shared journal. Publish dates of memories only.
function sharedMemoryDates_(zone) {
  if (
    PropertiesService.getScriptProperties().getProperty('SHARE_MOMENT_DATES') !== 'TRUE' ||
    Security.enforceAuthorization_() !== 'parent'
  )
    return null;
  const sheet = journalSheet_(SpreadsheetRepository.getSpreadsheet_(), 'Shared_Moments');
  const count = sheet.getLastRow() - 1;
  if (count < 1) return [];
  return sheet
    .getRange(2, 1, count, 3)
    .getValues()
    .filter(([date, , key]) => date instanceof Date && key === 'remember')
    .map(([date]) => Utilities.formatDate(date, zone, 'yyyy-MM-dd'));
}

// ---------------------------------------------------------------------------
// Scalable multi-family circle registry (FAMILY_MEMBERS tab).
// Authorization stays strictly in Script Properties (ALLOWED_USERS / FAMILY_*_USERS).
// Never stores emails, private notes, or financial values in this tab.
// ---------------------------------------------------------------------------
const FAMILY_MEMBERS_HEADERS_ = [
  'member_id',
  'display_name',
  'role',
  'joined_year',
  'memory_year',
  'thread_color',
  'can_see_yutori',
  'can_see_finora',
  'active'
];
const TEMPERAMENTS_ = ['Calm', 'Playful', 'Curious', 'Steady', 'Adventurer'];
const FAMILY_MEMBER_ROLES_ = [
  'self',
  'parent',
  'partner',
  'grandparent',
  'child',
  'friend',
  'mentor',
  'colleague',
  'relative'
];

function familyMembersSheet_(book, create) {
  let sheet = book.getSheetByName('FAMILY_MEMBERS');
  if (!sheet) {
    if (!create) return null;
    sheet = book.insertSheet('FAMILY_MEMBERS');
    sheet.getRange(1, 1, 1, FAMILY_MEMBERS_HEADERS_.length).setValues([FAMILY_MEMBERS_HEADERS_]);
    sheet.setFrozenRows(1);
    return sheet;
  }
  if (!matchesJournalHeaders_(sheet, FAMILY_MEMBERS_HEADERS_, ['temperament'])) {
    throw Error('Check the FAMILY_MEMBERS sheet headers.');
  }
  return sheet;
}

function readFamilyMemberRows_(sheet, role) {
  if (!sheet) return [];
  const last = sheet.getLastRow();
  if (last < 2) return [];
  const values = sheet.getRange(2, 1, last - 1, sheet.getLastColumn()).getValues();
  const isChild = role === 'child';
  return values
    .map((r, idx) => ({
      rowIndex: idx + 2,
      id: String(r[0] || '').trim(),
      label: String(r[1] || '').trim().slice(0, 40),
      role: FAMILY_MEMBER_ROLES_.includes(String(r[2] || '').trim().toLowerCase())
        ? String(r[2] || '').trim().toLowerCase()
        : 'relative',
      startYear: Number(r[3]),
      memoryYear: r[4] === '' || r[4] === null || r[4] === undefined ? null : Number(r[4]),
      color: /^#[0-9a-f]{6}$/i.test(String(r[5] || '').trim()) ? String(r[5]).trim() : '',
      canSeeYutori: r[6] === true || String(r[6]).toUpperCase() === 'TRUE',
      canSeeFinora: r[7] === true || String(r[7]).toUpperCase() === 'TRUE',
      temperament: TEMPERAMENTS_.includes(r[9]) ? r[9] : '',
      active: !(r[8] === false || String(r[8]).toUpperCase() === 'FALSE')
    }))
    .filter((m) => m.id && m.label && Number.isInteger(m.startYear) && m.startYear >= 1900 &&
      m.startYear <= new Date().getUTCFullYear() && m.active)
    .map((m) =>
      isChild
        ? {
            id: m.id,
            label: m.label,
            role: m.role,
            startYear: m.startYear,
            memoryYear: null,
            color: m.color,
            temperament: m.temperament,
            self: m.role === 'self'
          }
        : {
            id: m.id,
            label: m.label,
            role: m.role,
            startYear: m.startYear,
            memoryYear: Number.isInteger(m.memoryYear) && m.memoryYear >= m.startYear &&
              m.memoryYear <= new Date().getUTCFullYear() ? m.memoryYear : null,
            color: m.color,
            temperament: m.temperament,
            canSeeYutori: m.canSeeYutori,
            canSeeFinora: m.canSeeFinora,
            self: m.role === 'self'
          }
    );
}

function readFamilyMembers(ticket) {
  const role = Security.verifyWebRequest_(null, ticket, true, true);
  if (!role) throw Error('Family account required.');
  const settings = AppConfig.loadConfiguration_().settings;
  if (AppUtils.parseBoolean_(settings.HIDE_PERSONAL_DATA, false)) {
    return { configured: false, hidden: true, role, members: [] };
  }
  const sheet = familyMembersSheet_(SpreadsheetRepository.getSpreadsheet_(), false);
  if (!sheet) return { configured: false, hidden: false, role, members: [] };
  return {
    configured: true,
    hidden: false,
    role,
    members: readFamilyMemberRows_(sheet, role)
  };
}

function saveFamilyMember(member, ticket) {
  const role = Security.verifyWebRequest_(null, ticket, true, false);
  if (role !== 'parent') throw Error('Parent access required to update family members.');
  if (!member || typeof member !== 'object' || Array.isArray(member)) throw Error('Invalid member.');
  const nowYear = new Date().getUTCFullYear();
  const label = String(member.label || '').trim();
  const memberRole = String(member.role || 'relative').trim().toLowerCase();
  const startYear = Number(member.startYear);
  const memoryYear =
    member.memoryYear === '' || member.memoryYear === null || member.memoryYear === undefined
      ? null
      : Number(member.memoryYear);
  const color = String(member.color || '').trim();
  if (!label || label.length > 40 || /[\u0000-\u001f]/.test(label) || /^[=+@-]/.test(label)) {
    throw Error('Use a short plain text name.');
  }
  if (!FAMILY_MEMBER_ROLES_.includes(memberRole)) throw Error('Invalid family role.');
  if (!Number.isInteger(startYear) || startYear < 1900 || startYear > nowYear) {
    throw Error('Start year must be between 1900 and ' + nowYear + '.');
  }
  if (
    memoryYear !== null &&
    (!Number.isInteger(memoryYear) || memoryYear < startYear || memoryYear > nowYear)
  ) {
    throw Error('Memory year must be between start year and ' + nowYear + '.');
  }
  if (color && !/^#[0-9a-f]{6}$/i.test(color)) throw Error('Color must be #RRGGBB hex.');
  const temperament = member.temperament;
  if (temperament !== undefined && temperament !== '' && !TEMPERAMENTS_.includes(temperament))
    throw Error('Invalid temperament.');
  const rawId = String(member.id || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32);
  const id = rawId || 'm_' + Date.now().toString(36);
  const canSeeYutori = member.canSeeYutori === true;
  const canSeeFinora = memberRole === 'child' ? false : member.canSeeFinora === true;

  return journalLock_(() => {
    const book = SpreadsheetRepository.getSpreadsheet_();
    const sheet = familyMembersSheet_(book, true);
    if (temperament && sheet.getLastColumn() === FAMILY_MEMBERS_HEADERS_.length)
      sheet.getRange(1, 10, 1, 1).setValues([['temperament']]);
    const rowValues = [
      id,
      Security.sanitizeInput_(label),
      memberRole,
      startYear,
      memoryYear === null ? '' : memoryYear,
      color,
      canSeeYutori,
      canSeeFinora,
      true
    ];
    const last = sheet.getLastRow();
    // A legacy edit must leave an existing preference intact.
    if (temperament !== undefined && sheet.getLastColumn() === 10) rowValues.push(temperament);
    let updated = false;
    if (last >= 2) {
      const ids = sheet.getRange(2, 1, last - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) {
        if (String(ids[i][0] || '').trim() === id) {
          sheet.getRange(i + 2, 1, 1, rowValues.length).setValues([rowValues]);
          updated = true;
          break;
        }
      }
    }
    if (!updated) sheet.appendRow(rowValues);
    SpreadsheetApp.flush();
    return { saved: true, id, members: readFamilyMemberRows_(sheet, role) };
  });
}

// Change only column J. Do not overwrite dates, role, permissions or a concurrent archive.
function setFamilyTemperament(id, temperament, ticket) {
  const role = Security.verifyWebRequest_(null, ticket, true, false);
  if (role !== 'parent') throw Error('Parent access required.');
  if (AppUtils.parseBoolean_(AppConfig.loadConfiguration_().settings.HIDE_PERSONAL_DATA, false))
    throw Error('Journal hidden.');
  if (temperament !== '' && !TEMPERAMENTS_.includes(temperament))
    throw Error('Invalid temperament.');
  return journalLock_(() => {
    const sheet = familyMembersSheet_(SpreadsheetRepository.getSpreadsheet_(), false);
    const last = sheet.getLastRow();
    if (last < 2) throw Error('Unknown member.');
    const ids = sheet.getRange(2, 1, last - 1, 1).getValues();
    const idx = ids.findIndex(([value]) => String(value).trim() === id);
    if (idx === -1) throw Error('Unknown member.');
    const row = idx + 2;
    const members = readFamilyMemberRows_(sheet, role);
    if (!members.some(m => m.id === id)) throw Error('Unknown member.');
    if (sheet.getLastColumn() === FAMILY_MEMBERS_HEADERS_.length)
      sheet.getRange(1, 10, 1, 1).setValues([['temperament']]);
    sheet.getRange(row, 10, 1, 1).setValues([[temperament]]);
    SpreadsheetApp.flush();
    return { saved: true, members: readFamilyMemberRows_(sheet, role) };
  });
}

function archiveFamilyMember(memberId, ticket) {
  const role = Security.verifyWebRequest_(null, ticket, true, false);
  if (role !== 'parent') throw Error('Parent access required to archive family members.');
  const id = String(memberId || '').trim();
  if (!id) throw Error('Invalid member ID.');
  return journalLock_(() => {
    const sheet = familyMembersSheet_(SpreadsheetRepository.getSpreadsheet_(), false);
    if (!sheet) return { archived: false, members: [] };
    const last = sheet.getLastRow();
    if (last >= 2) {
      const ids = sheet.getRange(2, 1, last - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) {
        if (String(ids[i][0] || '').trim() === id) {
          sheet.getRange(i + 2, 9, 1, 1).setValues([[false]]);
          SpreadsheetApp.flush();
          return { archived: true, members: readFamilyMemberRows_(sheet, role) };
        }
      }
    }
    return { archived: false, members: readFamilyMemberRows_(sheet, role) };
  });
}

// A named date range is shared. Editing or archiving it never modifies journal rows.
const LIFE_CHAPTER_HEADERS_ = ['chapter_id', 'title', 'start_date', 'end_date', 'active'];

function validChapterDate_(date) {
  return typeof date === 'string' && /^(19|20)\d{2}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
}

function lifeChapters_(book) {
  const sheet = book.getSheetByName('Life_Chapters');
  if (!sheet) return [];
  if (!matchesJournalHeaders_(sheet, LIFE_CHAPTER_HEADERS_, []))
    throw Error('Check Life_Chapters headers.');
  const zone = book.getSpreadsheetTimeZone();
  const iso = v => v instanceof Date ? Utilities.formatDate(v, zone, 'yyyy-MM-dd') : String(v);
  if (sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, 5).getValues()
    .filter(row => String(row[4]).toUpperCase() === 'TRUE')
    .map(([id, title, start, end]) => ({id: String(id), title: String(title).slice(0, 60), start: iso(start), end: iso(end)}))
    .filter(p => p.id && p.title && validChapterDate_(p.start) && validChapterDate_(p.end) && p.start <= p.end)
    .sort((a,b) => b.start.localeCompare(a.start));
}

function saveLifeChapter(period, ticket) {
  const { role, book } = journalSession_(ticket);
  if (role !== 'parent') throw Error('Parent access required.');
  if (!period || typeof period.id !== 'string' || !/^c_[a-z0-9_-]{8,64}$/i.test(period.id))
    throw Error('Invalid chapter ID.');
  const { id, start, end } = period;
  const title = typeof period.title === 'string' ? period.title.trim() : '';
  const archive = period.archive === true;
  if (!archive && (!title || title.length > 60 || /^[=+@-]/.test(title) || /[\u0000-\u001f]/.test(title) ||
      !validChapterDate_(start) || !validChapterDate_(end) || start > end))
    throw Error('Check the chapter title and date range.');
  return journalLock_(() => {
    let sheet = book.getSheetByName('Life_Chapters');
    if (sheet && !matchesJournalHeaders_(sheet, LIFE_CHAPTER_HEADERS_, []))
      throw Error('Check Life_Chapters headers.');
    if (!sheet) {
      if (archive) throw Error('Unknown chapter.');
      sheet = book.insertSheet('Life_Chapters');
      sheet.getRange(1, 1, 1, 5).setValues([LIFE_CHAPTER_HEADERS_]);
      sheet.setFrozenRows(1);
    }
    const count = sheet.getLastRow() - 1;
    const ids = count ? sheet.getRange(2, 1, count, 1).getValues() : [];
    const row = ids.findIndex(([value]) => value === id) + 2;
    if (archive) {
      if (row < 2) throw Error('Unknown chapter.');
      sheet.getRange(row, 5, 1, 1).setValues([[false]]);
    } else {
      const range = sheet.getRange(row < 2 ? count + 2 : row, 1, 1, 5);
      range.setNumberFormat('@');
      range.setValues([[id, Security.sanitizeInput_(title), start, end, true]]);
    }
    SpreadsheetApp.flush();
    return {periods: lifeChapters_(book)};
  });
}

// Bound each request even on a large workbook. Browse past the normal 25-row window.
function readFamilyRevisit(periodId, before, ticket) {
  const { role, book, sheet } = journalSession_(ticket);
  if (!Number.isSafeInteger(before) || before < 0) throw Error('Invalid page.');
  const period = periodId === 'today' ? null : lifeChapters_(book).find(p => p.id === periodId);
  if (periodId !== 'today' && !period) throw Error('Unknown chapter.');
  const zone = book.getSpreadsheetTimeZone();
  const day = d => Utilities.formatDate(d, zone, 'yyyy-MM-dd');
  const today = day(new Date());
  const end = Math.min(sheet.getLastRow(), before || Infinity);
  const start = Math.max(2, end - 249);
  const entries = journalEntries_(sheet, start, end, role, day, familyPrinciples_())
    .filter(e => period ? e.date >= period.start && e.date <= period.end
      : e.date < today && e.date.slice(5) === today.slice(5));
  return { role, entries, before: start > 2 ? start - 1 : 0 };
}
