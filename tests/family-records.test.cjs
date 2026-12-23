// Synthetic workbook checks. No credentials or network access required.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const props = {};
const log = [];
let identity = 'Parent@example.test', held = false;
const sheet = {
  getLastRow: () => log.length,
  appendRow: row => log.push(row),
  getRange: () => ({getValues: () => [log[0]]}),
  deleteRows: (row, count) => log.splice(row - 1, count)
};
let writes = 0;
const doses = {
  getLastRow: () => 12,
  getLastColumn: () => 3,
  getRange: row => ({
    getValues: () => [row === 11 ? ['Name','Done','Status'] : ['BCG',true,'Completed']],
    getFormulas: () => [['','','=B12']],
    setValues: () => {assert.ok(held); writes++;}
  })
};
const book = { getSheetByName: key => key === 'GT_ACCESS_LOG' ? sheet : doses };
const globals = vm.createContext({
  PropertiesService: {getScriptProperties: () => ({getProperty: key => props[key]})},
  Session: {getActiveUser: () => ({getEmail: () => identity})},
  LockService: {getScriptLock: () => ({
    tryLock: () => held = true, waitLock: () => held = true,
    hasLock: () => held, releaseLock: () => held = false
  })},
  SpreadsheetApp: {getActiveSpreadsheet: () => book, flush() {}}
});
for (const name of ['Security','SpreadsheetRepository','Code']) {
  vm.runInContext(fs.readFileSync(__dirname+'/../src/'+name+'.gs','utf8'),globals);
}
globals.logAuthorizedOpen_('parent');
assert.equal(log.length,0);
props.GT_ACCESS_LOG='TRUE';
globals.logAuthorizedOpen_('parent');
assert.equal(log[1][1],'parent@example.test');
identity='';
for (let i=0;i<2000;i++) globals.logAuthorizedOpen_('parent');
assert.equal(log.length,2001);
assert.equal(log[1][1],'Unavailable');
assert.equal(held,false);
const update = (patch, expected) => globals.SpreadsheetRepository.updateRecord_(
  'Doses',11,12,12,patch,['Done','Status'],expected
);
assert.throws(() => update({Done:false},{Done:false}), /changed/);
assert.throws(() => update({Status:'New'},{Done:true}), /formula/);
assert.throws(() => update({Name:'New'},{Done:true}), /approved/);
assert.equal(writes,0);
update({Done:false},{Name:'BCG',Done:true});
assert.equal(writes,1);
assert.equal(held,false);
console.log('Access log, retention, stale edits and protected cells passed');
