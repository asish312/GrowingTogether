import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const requiredFiles = [
  'AppConfig.gs',
  'AppUtils.gs',
  'AiService.gs',
  'Code.gs',
  'DataService.gs',
  'Security.gs',
  'SpreadsheetRepository.gs',
  'Tests.gs',
  'Index.html',
  'JavaScript.html',
  'Styles.html',
  'appsscript.json',
  'package.json'
];

for (const path of requiredFiles) {
  try {
    await readFile(join(root, path), 'utf8');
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
      new vm.Script(blocks[index][1], { filename: filename + '#script-' + (index + 1) });
      syntaxResults.push(filename + '#script-' + (index + 1));
    }
  }
}

const appConfig = await readFile(join(root, 'AppConfig.gs'), 'utf8');
const aiService = await readFile(join(root, 'AiService.gs'), 'utf8');
const security = await readFile(join(root, 'Security.gs'), 'utf8');
const code = await readFile(join(root, 'Code.gs'), 'utf8');
const manifest = JSON.parse(await readFile(join(root, 'appsscript.json'), 'utf8'));
const packageConfig = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
const repository = await readFile(join(root, 'SpreadsheetRepository.gs'), 'utf8');
const dataService = await readFile(join(root, 'DataService.gs'), 'utf8');
const frontend = await readFile(join(root, 'JavaScript.html'), 'utf8');

assert.match(appConfig, /AI_ENABLED:\s*'false'/, 'AI master switch must default to OFF');
assert.match(appConfig, /AI_EXTERNAL_PROCESSING_CONSENT:\s*'false'/, 'External-processing consent must default to OFF');
assert.match(appConfig, /ALLOWED_USERS/, 'Explicit family access configuration must exist');
assert.match(aiService, /AI_EXTERNAL_PROCESSING_CONSENT/, 'AI service must enforce external-processing consent');
assert.match(aiService, /AI_ALLOWED_SOURCE_KEYS/, 'AI service must use source allowlists');
assert.match(aiService, /AI_CONTEXT_FIELDS/, 'AI service must use exact field allowlists');
assert.match(aiService, /fetchSheetRows_\([\s\S]*?maxRows, true/, 'AI context must use bounded newest-row reads');
assert.match(aiService, /AI_RATE_/, 'AI request limits must use persistent per-user counters');
assert.match(aiService, /generativelanguage\.googleapis\.com\/v1beta\/interactions/, 'Gemini must use the current Interactions API');
assert.match(aiService, /store:\s*false/, 'Gemini and OpenAI requests must opt out of provider interaction storage');
assert.match(aiService, /api\.openai\.com\/v1\/responses/, 'OpenAI must use the Responses API');
assert.match(aiService, /api\.anthropic\.com\/v1\/messages/, 'Anthropic must use the Messages API');
assert.match(aiService, /Security\.isPrivacyModeEnabled_\(settings\)/, 'AI service must check the signed-in user privacy preference on the server');
assert.match(security, /PropertiesService\.getUserProperties\(\)/, 'Privacy preferences must be stored per Google user');
assert.match(dataService, /Security\.isPrivacyModeEnabled_\(config\.settings\)/, 'Screen payloads must be redacted server-side for per-user privacy mode');
assert.match(code, /function setPersonalDataPrivacyMode/, 'The app must expose the authorized privacy-preference endpoint');
assert.equal(manifest.runtimeVersion, 'V8', 'Apps Script must use the V8 runtime');
assert.equal(manifest.webapp.executeAs, 'USER_ACCESSING', 'The web app must execute as the signed-in user');
assert.equal(manifest.webapp.access, 'ANYONE', 'The web app must require a signed-in Google account');
assert.ok(manifest.oauthScopes.includes('https://www.googleapis.com/auth/userinfo.email'), 'The manifest must request user identity scope');
assert.equal(packageConfig.scripts.test, 'node scripts/validate.mjs', 'npm test must run the project validator');
assert.match(security, /if \(!allowedRaw\)/, 'Missing access allowlist must fail closed');
assert.match(security, /if \(!activeEmail\)/, 'Unavailable user identity must fail closed');
assert.match(repository, /fromEnd/, 'Repository must support bounded newest-row reads');
assert.match(frontend, /output\.textContent\s*=\s*res\.data\.answer/, 'AI text must be rendered as text, not executable HTML');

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
console.log('Verified: required files, AI opt-in gates, fail-closed authorization, bounded AI context, output safety, and text-source secret patterns.');
