const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const child = 'child@example.test',
  parent = 'adult@example.test';
let email = parent;
const props = {
  ALLOWED_USERS: child + ',' + parent,
  FAMILY_PARENT_USERS: parent,
  FAMILY_CHILD_USERS: child,
  GEMINI_API_KEY: 'fictional',
  WORLD_SYNC_EMAIL: parent
};
const settings = {
  AI_ENABLED: true,
  AI_EXTERNAL_PROCESSING_CONSENT: true,
  AI_INCLUDE_WORKBOOK_CONTEXT: false
};
const userProps = {},
  cache = new Map(),
  calls = [];
const store = { get: (k) => cache.get(k), put: (k, v) => cache.set(k, v) };
const sheets = {};
const book = {
  getSheetByName: (name) => sheets[name],
  getSpreadsheetTimeZone: () => 'UTC',
  insertSheet(name) {
    const rows = [];
    return (sheets[name] = {
      rows,
      getLastColumn: () => rows[0].length,
      getLastRow: () => rows.length,
      setFrozenRows() {},
      appendRow: (r) => rows.push(r),
      getRange(i, j, n, m) {
        const values = () => rows.slice(i - 1, i - 1 + n).map((row) => row.slice(j - 1, j - 1 + m));
        return {
          getValues: values,
          setNumberFormat(format) { assert.equal(format, '@'); },
          setValues: (v) => {
            for (let ri = 0; ri < v.length; ri++) {
              const target = i - 1 + ri;
              if (!rows[target]) rows[target] = [];
              for (let ci = 0; ci < v[ri].length; ci++) rows[target][j - 1 + ci] = v[ri][ci];
            }
          },
          createTextFinder: (q) => ({
            matchEntireCell: () => ({ findNext: () => values().some((r) => r[0] === q) })
          })
        };
      }
    });
  }
};
const context = vm.createContext({
  Date,
  console,
  Session: { getActiveUser: () => ({ getEmail: () => email }) },
  SpreadsheetApp: { flush() {} },
  SpreadsheetRepository: { getSpreadsheet_: () => book },
  Utilities: { getUuid: () => email, formatDate: (d) => d.toISOString().slice(0, 10) },
  PropertiesService: {
    getScriptProperties: () => ({ getProperty: (k) => props[k] }),
    getUserProperties: () => ({
      getProperty: (k) => userProps[k],
      setProperty: (k, v) => (userProps[k] = v)
    })
  },
  CacheService: { getUserCache: () => store, getScriptCache: () => store },
  UniverseSky: { snapshot: () => ({ habit: [new Date().toISOString().slice(0, 10)] }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  UrlFetchApp: {
    fetch: (_, o) => {
      calls.push(o.payload);
      return {
        getResponseCode: () => 200,
        getContentText: () =>
          JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Listen first.' }] } }] })
      };
    }
  }
});
for (const file of ['Utilities', 'AppConfig', 'Security', 'AIAdvisor', 'FamilyJournal', 'Code'])
  vm.runInContext(fs.readFileSync('src/' + file + '.gs', 'utf8'), context);
context.AppConfig.loadConfiguration_ = () => ({ settings });
const api = context.Security;
const adult = api.issueSessionTicket_();
context.setupFamilyJournal_();
context.setupFamilyJournal_();
assert.equal(sheets.Child_Guide.rows.length, 11);
assert.throws(() => context.readFamilyJournal(0, 'no-ticket'));
email = child;
const kid = api.issueSessionTicket_();
assert.throws(() => api.verifyWebRequest_(null, kid, true), /restricted/);
assert.throws(() => context.setupFamilyJournal_());
assert.throws(() => context.recordFamilyMoment('try', ' =IMPORTDATA()', 'bad-note-1', kid));
assert.throws(() => context.recordFamilyMoment('parent', 'hi', 'bad-role-1', kid));
context.recordFamilyMoment('try', 'SECRET_NOTE', 'unique-one', kid);
assert.throws(
  () => context.recordFamilyMoment('try', 'SECRET_NOTE', 'unique-one', kid),
  /Duplicate/
);
cache.delete('submit_tok_unique-one');
context.recordFamilyMoment('try', 'SECRET_NOTE', 'unique-one', kid);
const shared = context.readFamilyJournal(0, kid);
assert.equal(shared.entries.length, 1);
assert.equal(shared.entries[0].author, 'child');

// FAMILY_MEMBERS scalable registry + strict child-safety tests
email = parent;
const unconfigured = context.readFamilyMembers(adult);
assert.equal(unconfigured.configured, false);
assert.equal(unconfigured.members.length, 0);

assert.throws(() => context.saveFamilyMember({ label: '=BAD()', role: 'parent', startYear: 1992 }, adult));
assert.throws(() => context.saveFamilyMember({ label: 'Bad Year', role: 'parent', startYear: 2020, memoryYear: 2015 }, adult));
assert.throws(() => context.saveFamilyMember({ label: 'Bad Color', role: 'parent', startYear: 1992, color: 'red' }, adult));

const savedSelf = context.saveFamilyMember(
  { id: 'self', label: 'You', role: 'self', startYear: 1992, canSeeYutori: true, canSeeFinora: true },
  adult
);
assert.equal(savedSelf.saved, true);
context.saveFamilyMember(
  { id: 'grandma', label: 'Grandma', role: 'grandparent', startYear: 1992, memoryYear: 2020, canSeeYutori: false, canSeeFinora: false },
  adult
);
context.saveFamilyMember(
  { id: 'kid1', label: 'Demo Child', role: 'child', startYear: 2023, canSeeYutori: true, canSeeFinora: true },
  adult
);
const adultMembers = context.readFamilyMembers(adult);
assert.equal(adultMembers.configured, true);
assert.equal(adultMembers.members.length, 3);
// Child role can never be granted FINORA link even if caller tries!
assert.equal(adultMembers.members.find((m) => m.id === 'kid1').canSeeFinora, false);
assert.equal(adultMembers.members.find((m) => m.id === 'grandma').memoryYear, 2020);

email = child;
assert.throws(() => context.saveFamilyMember({ label: 'Hack', role: 'parent', startYear: 2000 }, kid));
assert.throws(() => context.archiveFamilyMember('self', kid));
const childMembers = context.readFamilyMembers(kid);
assert.equal(childMembers.members.find((m) => m.id === 'grandma').memoryYear, null);
assert.equal(childMembers.members.find((m) => m.id === 'self').canSeeFinora, undefined);
assert.equal(childMembers.members.find((m) => m.id === 'self').canSeeYutori, undefined);

email = parent;
const archived = context.archiveFamilyMember('grandma', adult);
assert.equal(archived.archived, true);
assert.equal(archived.members.length, 2);
console.log('FAMILY_MEMBERS registry, validation, soft-archive, and child-isolation checks passed.');
assert.equal(shared.guide, undefined);
assert.ok(!JSON.stringify(shared).includes(parent));
email = parent;
const read = () => context.readFamilyJournal(0, adult);
assert.match(read().guide.action, /routine.*believe/);
assert.equal(calls.length, 0);
context.recordFamilyMoment('learn', 'SECRET_PARENT', 'unique-two', adult);
assert.equal(read().entries[0].author, 'parent');
props.DAILY_GUIDANCE_CONSENT = 'TRUE';
assert.equal(read().guide.suggestion, 'Listen first.');
assert.equal(read().guide.suggestion, 'Listen first.');
assert.equal(calls.length, 1);
assert.match(calls[0], /teach you/);
assert.match(calls[0], /personalRoutineToday/);
assert.doesNotMatch(calls[0], /SECRET_|example.test/);
sheets.Child_Guide.rows[1][0] = 'baby';
assert.match(read().guide.action, /baby/);
assert.equal(read().guide.suggestion, undefined);
settings.HIDE_PERSONAL_DATA = true;
assert.throws(read, /hidden/);
settings.HIDE_PERSONAL_DATA = false;
props.FAMILY_CHILD_USERS = parent;
assert.throws(read, /restricted/);
props.FAMILY_CHILD_USERS = child;
email = '';
assert.throws(read, /verified/);
email = 'other@example.test';
assert.throws(read, /authorized/);
props.ALLOWED_USERS = '';
assert.throws(read, /restricted/);
console.log('Family access, shared timeline, AI minimization, privacy and replay checks passed.');

email = parent;
props.ALLOWED_USERS = parent + ',' + child;
assert.equal(context.sharedMemoryDates_('UTC'), null);
props.SHARE_MOMENT_DATES = 'TRUE';
assert.equal(context.sharedMemoryDates_('UTC').length, 0);
context.recordFamilyMoment('remember', 'PRIVATE', 'unique-three', adult);
assert.equal(context.sharedMemoryDates_('UTC').length, 1);
for (let i = 0; i < 26; i++) context.recordFamilyMoment('rest', 'quiet', 'test-entry-' + i, adult);
const first = read();
assert.equal(first.entries.length, 25);
assert.equal(context.readFamilyJournal(first.before, adult).entries.length, 4);
assert.throws(() => context.readFamilyJournal(-1, adult));

// Phase 1.5. Legacy layouts stay intact through reads and unmarked writes.
const registry = sheets.FAMILY_MEMBERS.rows;
const journal = sheets.Shared_Moments.rows;
assert.equal(registry[0].length, 9);
assert.equal(journal[0].length, 5);
assert.ok(context.isJournalSheet_('FAMILY_MEMBERS'));
const profile = { id: 'friend', label: 'Alex', role: 'friend', startYear: 2016 };
assert.throws(() => context.saveFamilyMember({ ...profile, temperament: 'Fast' }, adult));
assert.equal(registry[0].length, 9);
context.saveFamilyMember({ ...profile, temperament: 'Curious' }, adult);
assert.equal(registry[0][9], 'temperament');
context.saveFamilyMember(profile, adult);
assert.equal(context.readFamilyMembers(adult).members.find(m => m.id === profile.id).temperament, 'Curious');
const oldFields = registry[1].slice(0, 9);
context.setFamilyTemperament('self', 'Calm', adult);
assert.deepEqual(registry[1].slice(0, 9), oldFields);
assert.equal(registry[1][9], 'Calm');
assert.throws(() => context.setFamilyTemperament('grandma', 'Steady', adult));
assert.throws(() => context.setFamilyTemperament('self', 'Fast', adult));
const details = { pair: ['self', 'friend'], chapter: 'lesson', takeaway: 'PARENT_ONLY' };
for (const [i, invalid] of [
  { pair: ['kid1', 'kid1'] }, { pair: ['kid1', 'grandma'] }, { pair: ['unknown', 'self'] },
  { pair: ['kid1'] }, { chapter: 'guess' }, { takeaway: 'no chapter' },
  { ...details, takeaway: ' =IMPORTDATA()' }, { ...details, takeaway: 'x'.repeat(241) }
].entries()) {
  assert.throws(() => context.recordFamilyMoment('learn', '', 'invalid-' + i, invalid, adult));
}
assert.equal(journal[0].length, 5);
context.recordFamilyMoment('learn', 'A shared note', 'new-lesson', details, adult);
assert.equal(journal[0].length, 9);
assert.equal(read().entries[0].takeaway, 'PARENT_ONLY');
assert.equal(read().entries[0].chapter, 'lesson');
assert.equal(read().entries[1].pair, undefined);
context.setupFamilyJournal_();
cache.delete('submit_tok_new-lesson');
const length = journal.length;
context.recordFamilyMoment('learn', 'A shared note', 'new-lesson', details, adult);
assert.equal(journal.length, length);
email = child;
assert.throws(() => context.setFamilyTemperament('friend', 'Calm', kid));
assert.throws(() => context.recordFamilyMoment('learn', '', 'kid-lesson', details, kid));
assert.throws(() => context.recordFamilyMoment('try', '', 'kid-private', {takeaway:'private'}, kid));
assert.equal(context.readFamilyMembers(kid).members.find(m => m.id === 'friend').temperament, 'Curious');
const safe = context.readFamilyJournal(0, kid);
assert.equal(safe.entries[0].note, 'A shared note');
assert.equal(safe.entries[0].pair.join(','), 'self,friend');
assert.equal(safe.entries[0].chapter, undefined);
assert.doesNotMatch(JSON.stringify(safe), /PARENT_ONLY|takeaway|new-lesson/);
for (const chapter of ['joy', 'comeback', 'win', 'restart']) {
  context.recordFamilyMoment('try', '', 'chapter-' + chapter, { chapter, pair: ['kid1', 'self'] }, kid);
  assert.equal(context.readFamilyJournal(0, kid).entries[0].chapter, chapter);
}
email = parent;
context.recordFamilyMoment('play', 'Legacy client', 'old-client', adult);
assert.equal(read().entries[0].note, 'Legacy client');
assert.equal(context.sharedMemoryDates_('UTC').length, 1);
assert.doesNotMatch(JSON.stringify(calls), /PARENT_ONLY|A shared note/);
const thanks = { chapter: 'gratitude', thanksTo: 'friend' };
for (const [i, invalid] of [{chapter:'gratitude'}, {...thanks, thanksTo:'grandma'},
  {...thanks, pair:['self','friend']}, {...thanks,chapter:'joy'}].entries())
  assert.throws(() => context.recordFamilyMoment('connect','Thank you', 'bad-thanks-' + i, invalid, adult));
assert.throws(() => context.recordFamilyMoment('connect','   ', 'blank-gratitude', thanks, adult));
email = child;
context.recordFamilyMoment('connect','Thanks for listening', 'kid-thanks', thanks, kid);
const light = context.readFamilyJournal(0, kid).entries[0];
assert.equal(light.thanksTo, 'friend');
assert.equal(light.pair, undefined);
assert.equal(light.chapter, 'gratitude');
email = parent;
assert.equal(read().entries[0].thanksTo, 'friend');
assert.doesNotMatch(JSON.stringify(calls), /Thanks for listening/);

// A named chapter is a shared date filter. Neither it nor recall changes the journal.
const period = {id:'c_firstyear', title:'A year together', start:'2020-01-01', end:'2020-12-31'};
assert.equal(read().periods.length, 0);
assert.equal(sheets.Life_Chapters, undefined);
for (const invalid of [{title:'=A1'}, {start:'2020-02-31'}, {start:'2021-01-01'}, {id:'bad'}])
  assert.throws(() => context.saveLifeChapter({...period, ...invalid}, adult));
assert.equal(sheets.Life_Chapters, undefined);
const originalRows = journal.length;
context.saveLifeChapter(period, adult);
context.saveLifeChapter({...period, title:'Moving house'}, adult);
assert.equal(read().periods.length, 1);
assert.equal(journal.length, originalRows);
const past = new Date();
past.setUTCFullYear(past.getUTCFullYear() - 4);
const append = (date,note) => journal.push([date, 'parent', 'play', note, 'token', 'kid1', 'self', 'lesson', 'PRIVATE_THOUGHT']);
append(new Date('2020-01-01'), 'First day');
append(new Date('2020-12-31'), 'Last day');
append(new Date('2021-01-01'), 'Outside');
append(past, 'Prior anniversary');
append(new Date(), 'This year');
const archivePage = context.readFamilyRevisit(period.id, 0, adult);
assert.equal(archivePage.entries.map(e => e.note).join(','), 'Last day,First day');
assert.equal(archivePage.entries[0].takeaway, 'PRIVATE_THOUGHT');
email = child;
assert.equal(context.readFamilyJournal(0, kid).periods[0].title, 'Moving house');
assert.throws(() => context.saveLifeChapter(period, kid));
assert.throws(() => context.saveLifeChapter({...period, archive:true}, kid));
const day = context.readFamilyRevisit('today', 0, kid);
assert.ok(day.entries.some(e => e.note === 'Prior anniversary'));
assert.ok(!day.entries.some(e => e.note === 'This year'));
assert.doesNotMatch(JSON.stringify(day), /PRIVATE_THOUGHT|lesson|takeaway|token/);
assert.doesNotMatch(JSON.stringify(context.readFamilyRevisit(period.id, 0, kid)), /PRIVATE_THOUGHT|takeaway|lesson/);
assert.throws(() => context.readFamilyRevisit(period.id, -1, kid));
for (let i=0; i<250; i++) append(new Date(), 'Later');
const recentOnly = context.readFamilyRevisit(period.id, 0, kid);
assert.equal(recentOnly.entries.length, 0);
assert.equal(context.readFamilyRevisit(period.id, recentOnly.before, kid).entries.length, 2);
settings.HIDE_PERSONAL_DATA = true;
assert.throws(() => context.readFamilyRevisit('today', 0, kid));
settings.HIDE_PERSONAL_DATA = false;
email = parent;
context.saveLifeChapter({...period, archive:true}, adult);
assert.equal(read().periods.length, 0);
assert.throws(() => context.readFamilyRevisit(period.id, 0, adult));
console.log('Shared date ranges, anniversary recall, paging and chapter privacy passed.');
journal[0][8] = 'unexpected';
assert.throws(read, /setup/);
registry[0][9] = 'unexpected';
assert.throws(() => context.readFamilyMembers(adult), /headers/);
console.log('Living Human Threads compatibility, privacy and replay checks passed.');
