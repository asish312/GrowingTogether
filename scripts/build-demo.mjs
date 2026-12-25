import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>readFile(path.join(root,'src',name),'utf8');
const out=path.join(root,'dist','growing-together-demo');
let html=await read('Index.html');
const replace=(a,b)=>{assert.equal(html.split(a).length,2,'Template changed: '+a);html=html.replace(a,()=>b);};
for(const partial of ['Styles','Galaxy','Journal','JavaScript'])replace("<?!= include_('"+partial+"'); ?>",await read(partial+'.html'));
replace('<?= worldLinks ?>','');
replace('<?= sessionTicket ?>','public-demo-no-auth');
replace('<?!= bootConfigJson ?>','{"defaultTheme":"dark","ambientSkyEnabled":true}');
html=html.replace(/\bwindow\.localStorage\b/g,'window.GT_DEMO_STORAGE');
html=html.replace(
  "const previewRoutes = publicDemo",
  "const demoDefaults = { yutori: 'https://asish312.github.io/YUTORI/?view=today', family: 'https://asish312.github.io/GrowingTogether/', finora: 'https://finora.hello-ishavipanda.workers.dev/' }; const previewRoutes = publicDemo"
).replace(
  ": { yutori: '/yutori/?view=today', family: '/family/', finora: '/finora/' };",
  ": preview ? { yutori: '/yutori/?view=today', family: '/family/', finora: '/finora/' } : demoDefaults;"
).replace(
  "(preview || publicDemo) && options[key] === defaults[key]",
  "(preview || demo) && options[key] === defaults[key]"
).replace(
  "const dest = new URL(item.href);",
  "const dest = new URL(item.href, location.href);"
);
replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\' https://fonts.googleapis.com; font-src \'self\' https://fonts.gstatic.com; img-src \'self\' data: blob:; connect-src \'none\'; object-src \'none\'; base-uri \'self\'; form-action \'none\'"><script src="./demo-adapter.js"></script>');
replace('<header class="app-header">','<div style="font-size:11px;padding:4px 16px;text-align:center;border-bottom:1px solid rgba(255,255,255,.07);background:rgba(6,10,20,.82);color:rgba(214,226,248,.8)">PUBLIC PREVIEW · Fictional records · Changes reset on reload · <a style="color:#9fd8ff;text-decoration:underline;text-underline-offset:2px" href="https://github.com/asish312/GrowingTogether">Source</a></div><header class="app-header">');
assert.ok(!/<\?[\s\S]*?\?>/.test(html),'Unresolved template');
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))if(m[1].trim())new Function(m[1]);
await mkdir(out,{recursive:true});
await writeFile(path.join(out,'index.html'),html);
const catalog=vm.runInNewContext(await read('AppConfig.gs')+'\nfamilyPrinciples_()');
await writeFile(path.join(out,'demo-adapter.js'),'window.demoPrinciples='+JSON.stringify(catalog)+';\n'+await readFile(path.join(root,'scripts/demo-adapter.js'),'utf8'));
await writeFile(path.join(out,'.nojekyll'),'');
console.log('Public demo built from shared frontend');
