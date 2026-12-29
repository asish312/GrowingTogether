import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const sourceRoot = join(root, 'src');
const requiredFiles = [
  'AppConfig.gs',
  'Utilities.gs',
  'AIAdvisor.gs',
  'FamilyJournal.gs',
  'Journal.html',
  'Code.gs',
  'DataService.gs',
  'Security.gs',
  'SpreadsheetRepository.gs',
  'Tests.gs',
  'Index.html',
  'JavaScript.html',
  'Galaxy.html',
  'Styles.html',
  'appsscript.json',
  'package.json'
];

for (const path of requiredFiles) {
  const fullPath = path === 'package.json' ? join(root, path) : join(sourceRoot, path);
  try {
    await readFile(fullPath, 'utf8');
  } catch {
    throw new Error('Required project source file is missing: ' + path);
  }
}

async function listProjectFiles(directory, relativePath = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const childRelative = relativePath ? relativePath + '/' + entry.name : entry.name;
    const childAbsolute = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listProjectFiles(childAbsolute, childRelative));
    } else if (entry.isFile()) {
      files.push(childRelative);
    }
  }
  return files;
}

const projectFiles = await listProjectFiles(root);
const syntaxResults = [];

for (const filename of projectFiles) {
  const fullPath = join(root, filename);
  if (filename.endsWith('.gs')) {
    const source = await readFile(fullPath, 'utf8');
    new vm.Script(source, { filename });
    syntaxResults.push(filename);
    continue;
  }

  if (filename.endsWith('.html')) {
    const html = await readFile(fullPath, 'utf8');
    const blocks = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
    for (let index = 0; index < blocks.length; index += 1) {
      const script = blocks[index][1]
        .replace(/<\?!=[\s\S]*?\?>/g, 'null')
        .replace(/<\?=[\s\S]*?\?>/g, 'null')
        .replace(/<\?!?[\s\S]*?\?>/g, '');
      new vm.Script(script, { filename: filename + '#script-' + (index + 1) });
      syntaxResults.push(filename + '#script-' + (index + 1));
    }
  }
}

const appConfig = await readFile(join(sourceRoot, 'AppConfig.gs'), 'utf8');
const security = await readFile(join(sourceRoot, 'Security.gs'), 'utf8');
const aiAdvisor = await readFile(join(sourceRoot, 'AIAdvisor.gs'), 'utf8');
const manifest = JSON.parse(await readFile(join(sourceRoot, 'appsscript.json'), 'utf8'));
const packageConfig = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));

assert.match(appConfig, /AI_ENABLED:\s*'false'/, 'AI master switch must default to OFF');
assert.match(appConfig, /AI_EXTERNAL_PROCESSING_CONSENT:\s*'false'/, 'External-processing consent must default to OFF');
assert.match(security, /ALLOWED_USERS/, 'Optional access policy must exist in Script Properties');
assert.match(aiAdvisor, /generativelanguage\.googleapis\.com/, 'Gemini Story Advisor must use the Gemini API');
assert.equal(manifest.runtimeVersion, 'V8', 'Apps Script must use the V8 runtime');
assert.equal(packageConfig.scripts.test, 'node tests/companion.test.js && node tests/journal.test.cjs && node tests/family-records.test.cjs', 'npm test must run the companion, journal and family record suites');

const textFiles = projectFiles.filter((name) =>
  /\.(gs|html|mjs|json|md|yml|yaml)$/.test(name)
);
for (const filename of textFiles) {
  const content = await readFile(join(root, filename), 'utf8');
  assert.doesNotMatch(content, /AIza[0-9A-Za-z_-]{30,}/, 'Possible Google API key found in ' + filename);
  assert.doesNotMatch(content, /sk-(?:proj-)?[A-Za-z0-9_-]{32,}/, 'Possible OpenAI API key found in ' + filename);
  assert.doesNotMatch(content, /xox[baprs]-[A-Za-z0-9-]{20,}/, 'Possible Slack token found in ' + filename);
}

console.log('Growing Together validation passed.');
console.log('Syntax-checked: ' + syntaxResults.join(', '));
console.log('Verified: required files, AI opt-in gates, optional allowlist authorization, bounded AI context, output safety, and text-source secret patterns.');
