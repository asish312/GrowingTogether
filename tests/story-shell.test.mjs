import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const read=name=>readFile(new URL('../src/'+name,import.meta.url),'utf8');
let html=await read('Index.html');
for(const p of ['Styles','Galaxy','Journal','JavaScript']){const part=await read(p+'.html');html=html.replace("<?!= include_('"+p+"'); ?>",()=>part);}

html=html.replace('<?= worldLinks ?>','').replace('<?= sessionTicket ?>','mock').replace('<?!= bootConfigJson ?>','{"defaultTheme":"dark","ambientSkyEnabled":true}');
html=html.replace('<script>\n      window.__GT_SESSION_TICKET__',`<script>
var screens=['HOME','CARE'].map(key=>({key,displayName:key,layoutType:'LIST'}));
var active={screen:screens[0],sections:[],actionQueue:[{title:'Care appointment',category:'Care',dueText:'Tomorrow',screenKey:'CARE',tone:'warning'}],proactiveAlerts:[{title:'Urgent reminder',severity:'urgent',screenKey:'CARE'},{title:'Optional reminder',severity:'soon',screenKey:'CARE'}]};
var initial={success:true,timestamp:new Date().toISOString(),data:{settings:{APP_NAME:'Growing Together',DEFAULT_THEME:'dark',COMPANION_ENABLED:'true'},screens,forms:[{screenKey:'HOME',formKey:'TEST',title:'Test'}],initialScreen:active,initialScreenKey:'HOME'}};
var pending;
var mockRun={withSuccessHandler(fn){this.ok=fn;return this;},withFailureHandler(){return this;},getInitialAppData(){pending=this.ok;},getDailyVedicQuote(){this.ok({success:true,data:{dailyQuote:{reference:'Test',translation:'Wisdom'}}});},getRemainingScreensData(){this.ok({success:true,data:{screens:{}}});}};
window.google={script:{run:mockRun}};
</script><script>
      window.__GT_SESSION_TICKET__`);
const browser=await chromium.launch({headless:true,...(process.env.GT_BROWSER_CHANNEL?{channel:process.env.GT_BROWSER_CHANNEL}:{})});
try{
 for(const width of [320,390,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.route('https://fonts.gstatic.com/**',r=>r.abort());
  await page.setContent(html);
  await page.waitForFunction(()=>typeof pending==='function');
  assert.equal(await page.locator('.app-header').isVisible(),false);
  assert.equal(await page.locator('#bottom-nav').isVisible(),false);
  const startup=await page.locator('#loading-state').boundingBox();
  assert.ok(Math.abs(startup.x+startup.width/2-width/2)<15,'Startup horizontally centered');
  await page.evaluate(()=>pending(initial));
  await page.locator('#screen-container').waitFor({state:'visible'});
  assert.equal(await page.locator('#gt-header-nav,.sidebar-brand,.gt-role-banner,.gt-oxygen').count(),0);
  assert.equal(await page.getByText('Urgent reminder',{exact:true}).isVisible(),true);
  assert.equal(await page.locator('.family-today .family-row:visible').count(),2);
  assert.equal(await page.getByText('Care appointment',{exact:true}).isVisible(),false);
  assert.equal(await page.locator('.gt-signal').count(),0);
  await page.locator('.gt-growth-launch').click();
  const reader=page.locator('#gt-growth');
  assert.equal(await reader.isVisible(),true);
  assert.equal(await reader.locator('#gt-growth-play').isVisible(),false);
  for(let scene=0;scene<6;scene++){
    assert.equal(await reader.locator('canvas').getAttribute('data-scene'),String(scene));
    assert.ok(await reader.locator('canvas').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0)));
    await reader.locator('[data-step="1"]').click();
  }
  await page.keyboard.press('Escape');
  await reader.waitFor({state:'hidden'});
  if(width>=1024){
   const nav=page.locator('.desktop-sidebar');
   assert.equal(await nav.isVisible(),true);
  await page.evaluate(()=>App.toggleSidebarCollapse());
   await nav.waitFor({state:'hidden'});
  await page.evaluate(()=>App.toggleSidebarCollapse());
   await nav.waitFor({state:'visible'});
  }
  const dock=page.locator('#floating-lumi-dock'),before=await dock.boundingBox();
  if(before){
   await page.mouse.move(before.x+before.width/2,before.y+before.height/2);
   await page.mouse.down();await page.mouse.move(before.x-100,before.y-100,{steps:6});await page.mouse.up();
   const after=await dock.boundingBox();assert.ok(after.y<before.y-20,'Lumi moves with drag');
   assert.equal(await page.locator('#companion-backdrop').isVisible(),false,'Dragging must not open assistant');
   await page.evaluate(()=>App.resetLumiDock());
  }
  await page.getByRole('button',{name:'Thumbs-Up Jar'}).click();
  await page.getByLabel('A little win').fill('Tried again');
  await page.getByText('Add star',{exact:true}).click();
  await page.locator('.win-jar button').click();
  assert.match(await page.locator('#win-note').innerText(), /Tried again/);
  await page.keyboard.press('Escape');
  // Force real scrolling without relying on the sample workbook length.
  await page.evaluate(()=>{const extra=document.createElement('div');extra.style.height='1800px';extra.textContent='Scroll test';document.getElementById('screen-container').append(extra);window.scrollTo(0,400);});
  await page.waitForFunction(()=>window.scrollY>100);
  for(const palette of ['starlight','rose','nebula']){
   await page.evaluate(p=>App.setExperience('palette',p),palette);
   const styles=await page.evaluate(()=>{const h=document.querySelector('.app-header'),s=getComputedStyle(h);return {blur:s.backdropFilter,bg:s.backgroundColor,top:h.getBoundingClientRect().top,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};});
   assert.notEqual(styles.blur,'none','Frosted glass header for '+palette);
   assert.match(styles.bg,/^rgba?\(/,'Frosted sticky header for '+palette);
   assert.ok(Math.abs(styles.top)<2,'Header stays sticky');
   assert.ok(styles.overflow<=1,'No horizontal overflow at '+width);
  }
  const deferred=page.locator('#living-universe img[data-texture]');
  assert.equal(await deferred.count(),14);
  await page.locator('[data-worlds]').click();
  assert.equal(await deferred.count(),0);
  const map=page.locator('#living-universe dialog');
  assert.equal(await map.locator('#worlds [aria-current]').getAttribute('data-id'),'family');
  assert.equal(await map.locator('nav a[data-id="finora"]').getAttribute('href'),'https://finora-living-world.hello-ishavipanda.workers.dev/');
  await page.keyboard.press('Escape');
  await map.waitFor({state:'hidden'});
  await page.close();
  console.log('[PASS] Story shell '+width+'px');
 }
 // The animated sky, folded cards and the reader share motion preferences.
 {
  const page=await browser.newPage({viewport:{width:1440,height:960},reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.setContent(html);
  await page.waitForFunction(()=>typeof pending==='function');
  await page.locator('#gt-growth-intro[data-scene="1"]').waitFor({timeout:8000});
  await page.evaluate(()=>{
    Object.assign(active.actionQueue[0],{sourceKey:'VISITS',rowIndex:9});
    Object.assign(active.proactiveAlerts[0],{sourceKey:'VISITS',rowIndex:9});
    pending(initial);
  });
  await page.locator('.family-today').waitFor();
  assert.equal(await page.getByText('Care appointment',{exact:true}).count(),0,'No duplicate task for the same record');
  await page.evaluate(()=>App.setExperience('particles',false));
  await page.evaluate(()=>App.setExperience('particles',true));
  await page.locator('.gt-growth-launch').click();
  await page.locator('#gt-growth-play').click();
  assert.equal(await page.locator('#gt-growth-play').textContent(),'Play');
  await page.keyboard.press('Escape');
  await page.locator('#gt-growth').waitFor({state:'hidden'});
  const colors=[];
  for(const palette of ['starlight','aurora','nebula','gold','rose']){
    colors.push(await page.evaluate(async p=>{
      App.setExperience('palette',p);
      await Promise.all(document.body.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished));
      return getComputedStyle(document.body).backgroundColor;
    },palette));
  }
  assert.equal(new Set(colors).size,colors.length);
  for(const sky of ['aurora','fluid','constellation','galaxy','natural','fireflies','planetary','silent']){
    await page.evaluate(b=>App.setExperience('background',b),sky);
    assert.equal(await page.locator('html').getAttribute('data-gt-background'),sky);
    if(sky!=='silent')await page.waitForFunction(()=>{
      const c=document.getElementById('livingSkyCanvas');
      return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0);
    },null,{timeout:3000});
  }
  await page.locator('.gt-signal').waitFor({state:'detached',timeout:3000});
  assert.equal(await page.locator('#livingSkyCanvas').isVisible(),false);
  assert.equal(await page.locator('.gt-signal').count(),0);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('[PASS] Growth story, related records and independent sky settings');
 }
 // Exercise the assembled app. HtmlService passes its outer query via boot config.
 const demo = name => readFile(new URL('../dist/growing-together-demo/'+name,import.meta.url),'utf8');
 const built = await demo('index.html');
 const builtAdapter = await demo('demo-adapter.js');
 const launch = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const launchErrors = [];
 launch.on('pageerror', error => launchErrors.push(error.message));
 await launch.route('**/*', route => {
   const url = new URL(route.request().url());
   if(url.origin !== 'https://launch.test') return route.abort();
   if(url.pathname === '/demo-adapter.js') return route.fulfill({body:builtAdapter,contentType:'text/javascript'});
   const body = url.pathname === '/frame'
     ? built.replace('{"defaultTheme":"dark","ambientSkyEnabled":true}', '{"defaultTheme":"dark","ambientSkyEnabled":true,"intent":"threads"}')
     : built;
   return route.fulfill({body,contentType:'text/html'});
 });
 for(const path of ['/?intent=threads','/frame']){
   await launch.goto('https://launch.test'+path);
   const threads = launch.locator('#gt-life-threads-overlay');
   await threads.waitFor();
   await launch.keyboard.press('Escape');
   await threads.waitFor({state:'hidden'});
   assert.equal(await launch.locator('family-journal[data-open-threads]').count(),0);
 }
 await launch.goto('https://launch.test/?intent=care');
 const list=launch.locator('.family-list .family-row');
 assert.equal(await list.count(),5);
 await launch.locator('.family-pages').getByText('Next',{exact:true}).click();
 assert.equal(await list.count(),1);
 await launch.getByText('Pending',{exact:true}).click();
 await list.first().click();
 await launch.getByLabel('Given Date').fill('2025-12-22');
 await launch.getByText('Brand, batch and clinic').click();
 await launch.getByLabel('Brand Name').fill('Example brand');
 await launch.getByText('Save dose details').click();
 await launch.getByText('Completed',{exact:true}).first().click();
 await list.filter({hasText:'6-in-1'}).first().click();
 assert.equal(await launch.getByLabel('Brand Name').inputValue(),'Example brand');
 launch.once('dialog',dialog=>dialog.accept());
 await launch.getByText('Remove administration').click();
 await launch.getByText(/2 of 6 completed/).waitFor();
 await launch.goto('https://launch.test/?intent=unknown');
 await launch.locator('family-journal #open-threads:enabled').waitFor({state:'attached'});
 assert.equal(await launch.locator('#gt-life-threads-overlay').isVisible(),false);
 await launch.evaluate(()=>document.dispatchEvent(new Event('universeopen')));
 const galaxy = launch.locator('#living-universe dialog');
 await galaxy.locator('#rewind').click();
 await galaxy.locator('#threads').click();
 await galaxy.waitFor({state:'hidden'});
 await launch.locator('#gt-life-threads-overlay').waitFor();
 await launch.keyboard.press('Escape');
 assert.deepEqual(launchErrors, []);
 await launch.close();
 console.log('[PASS] Life Threads launch from a public URL and a framed boot config');
 // Exercise the same journal partial in isolation, including the public session adapter.
 const journal = (await read('Journal.html')).replace(/\bwindow\.localStorage\b/g, 'window.GT_DEMO_STORAGE');
 assert.doesNotMatch(journal, /app-frame|living-universe|getInitialAppData|askCompanionAdvisor/);
 const adapter = await readFile(new URL('../scripts/demo-adapter.js', import.meta.url), 'utf8');
 const page = await browser.newPage({ viewport: { width: 320, height: 680 }, reducedMotion: 'reduce', timezoneId: 'UTC' });
 await page.clock.setFixedTime(new Date('2026-01-15T12:00:00Z'));
 const errors = [];
 page.on('pageerror', error => errors.push(error.message));
 await page.route('https://threads.test/**', route => route.fulfill({
   contentType: 'text/html',
   body: `<!doctype html><meta charset="utf-8"><body><script>
     window.__GT_SESSION_TICKET__ = 'public-demo-no-auth';
     window.demoPrinciples = [{key:'try',label:'I tried',action:'Listen'}, {key:'play',label:'I played'}];
     const proto = CanvasRenderingContext2D.prototype;
     window.bridges = [];
     window.knots = 0;
     for (const name of ['quadraticCurveTo', 'ellipse']) {
       const original = proto[name];
       proto[name] = function(...args) {
         if (name === 'ellipse') window.knots++;
         else window.bridges.push(args);
         return original.apply(this, args);
       };
     }
     ${adapter}
     if (location.search === '?single') {
       // A registry with no personal thread. This person is not part of the log.
       window.GT_DEMO_STORAGE.setItem('gt.lifeThreads.v1', JSON.stringify([
         {id:'friend',label:'Test friend',role:'friend',startYear:2020}
       ]));
       window.pulseX = [];
       let x;
       const arc = proto.arc, fill = proto.fill;
       proto.arc = function(...args) { x = args[0]; return arc.apply(this, args); };
       proto.fill = function(...args) {
         if (this.fillStyle === '#ffda86') window.pulseX.push(x);
         return fill.apply(this, args);
       };
     }
   </script>${journal}<family-journal></family-journal></body>`
 }));
 await page.goto('https://threads.test/');
 page.setDefaultTimeout(6000);
 const home = page.locator('family-journal');
 const overlay = page.locator('#gt-life-threads-overlay');
 const open = home.locator('#open-threads');
 await open.click();
 await overlay.locator('#sub').waitFor();
 const title = await overlay.locator('h2').boundingBox();
 assert.ok(title.x >= 12 && title.y >= 12);
 assert.equal(await overlay.locator('#play').isVisible(), false);
 assert.ok(await overlay.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
 await overlay.locator('#explore').selectOption('sky');
 const skyStatus = overlay.locator('#sky-status');
 assert.equal(await skyStatus.innerText(), 'Winter · day');
 const sampleSky = () => page.evaluate(async () => {
   await new Promise(resolve => requestAnimationFrame(resolve));
   const canvas = document.getElementById('gt-life-threads-sky');
   return [...canvas.getContext('2d').getImageData(160, 217, 1, 1).data];
 });
 const north = await sampleSky();
 await overlay.locator('#season-mode').selectOption('south');
 assert.equal(await skyStatus.innerText(), 'Summer · day');
 assert.notDeepEqual(await sampleSky(), north);
 await overlay.locator('#season-mode').selectOption('classic');
 assert.equal(await skyStatus.innerText(), 'Classic');
 assert.equal(await page.evaluate(() => window.GT_DEMO_STORAGE.getItem('gt.threadSky.v1')), 'classic');
 await overlay.locator('#season-mode').selectOption('north');
 await overlay.getByRole('button', {name:'Done', exact:true}).click();
 await overlay.locator('#toggle-cfg').click();
 await overlay.locator('#in-label').fill('Test friend');
 await overlay.locator('#in-role').selectOption({label:'Friend'});
 await overlay.locator('#in-start').fill('2020');
 await overlay.locator('#in-mood').selectOption('Adventurer');
 await overlay.locator('button[type=submit]').click();
 await overlay.locator('#cfg').waitFor({state:'hidden'});
 assert.match(await page.evaluate(() => window.GT_DEMO_STORAGE.getItem('gt.lifeThreads.v1')), /Adventurer/);
 await page.keyboard.press('Escape');
 await home.locator('#add').click();
 await home.locator('form summary').click();
 await home.locator('#first').selectOption('self');
 await home.locator('#second').selectOption('kid');
 await home.locator('#chapter').selectOption('lesson');
 await home.locator('#takeaway').fill('Parent reflection only');
 await home.locator('section > form:not(#period-editor) button').click();
 await home.getByText('Added to this preview.').waitFor();
 await open.click();
 await page.waitForFunction(() => window.knots > 0 && window.bridges.length > 0);
 await overlay.locator('#explore').selectOption('p2');
 assert.match(await overlay.locator('#mem-pop').innerText(), /Last shared moment/);
 await overlay.locator('#together').selectOption('kid');
 assert.match(await overlay.locator('#journey').textContent(), /You \+ Child/);
 await overlay.locator('.year-link').first().click();
 const linked = await overlay.locator('#mem-pop').innerText();
 assert.match(linked, /Parent reflection only/);
 assert.doesNotMatch(linked, /followed shadows/);
 await overlay.locator('#journey').click();
 await overlay.locator('#together').selectOption('friend');
 assert.match(await overlay.locator('#mem-pop').innerText(), /No linked moments/);
 assert.equal(await overlay.locator('.year-link').count(), 0);
 await overlay.locator('#all-threads').click();
 assert.equal(await overlay.locator('#focus-bar').isVisible(), false);
 await page.keyboard.press('Escape');
 await home.locator('#revisit summary').click();
 await home.locator('#open-period').click();
 await home.locator('#period-list').getByText(/followed shadows/).waitFor();
 await home.locator('#new-period').click();
 await home.locator('#period-title').fill('First walks');
 await home.locator('#period-start').fill('2000-01-01');
 await home.locator('#period-end').fill('2099-12-31');
 await home.getByText('Save chapter', {exact:true}).click();
 await home.getByText('Chapter saved.').waitFor();
 await home.locator('#open-period').click();
 await home.locator('#period-sky').click();
 assert.equal(await overlay.locator('#journey').textContent(), 'First walks');
 await overlay.locator('#journey').click();
 assert.ok(await overlay.locator('.year-link').count() >= 2);
 await page.keyboard.press('Escape');
 await page.evaluate(()=>google.script.run.withSuccessHandler(()=>document.dispatchEvent(new Event('gt-journal-reload'))).switchDemoJournal());
 await home.locator('#manage-periods').waitFor({state:'hidden'});
 assert.equal(await home.locator('#new-period').isVisible(), false);
 await home.locator('#period').selectOption({label:'First walks'});
 await home.locator('#open-period').click();
 await home.locator('#period-list').getByText(/followed shadows/).waitFor();
 assert.doesNotMatch(await home.evaluate(el => el.shadowRoot.textContent), /Parent reflection only|Setback/);
 await page.evaluate(() => { window.knots = 0; window.bridges.length = 0; });
 await open.click();
 await page.waitForFunction(() => window.bridges.length > 0);
 assert.equal(await overlay.locator('#toggle-cfg').isVisible(), false);
 assert.equal(await page.evaluate(() => window.knots), 0);
 await overlay.locator('#explore').selectOption('p6');
 await overlay.locator('#together').selectOption('self');
 await overlay.locator('.year-link').first().click();
 assert.doesNotMatch(await overlay.locator('#mem-pop').innerText(), /Parent reflection only|lesson|followed shadows/);
 await overlay.locator('#all-threads').click();
 await page.keyboard.press('Escape');
 await home.locator('#thank').click();
 await home.locator('.thank-card select').selectOption('friend');
 await home.locator('.thank-card input').fill('Thanks for listening');
 await home.getByText('Light a star').click();
 await home.locator('.thank-card.lit').waitFor();
 await page.keyboard.press('Escape');
 assert.match(await home.locator('#list article').first().innerText(), /Thank you · Childhood friend/);
 await open.click();
 await overlay.locator('#explore').selectOption('p5');
 assert.match(await overlay.locator('#mem-pop').innerText(), /Thanks for listening/);
 await overlay.locator('#together').selectOption('kid');
 assert.equal(await overlay.locator('.year-link').count(), 0);
 await overlay.locator('#all-threads').click();
 await page.emulateMedia({reducedMotion:'no-preference'});
 await overlay.locator('#play').waitFor();
 await page.mouse.move(26, 380);
 await page.mouse.down();
 await page.mouse.move(290, 380, {steps:5});
 await page.mouse.up();
 await page.keyboard.press('Escape');
 await overlay.waitFor({state:'hidden'});
 await page.goto('https://threads.test/?single');
 await home.locator('#add').click();
 await home.locator('section > form:not(#period-editor) button').click();
 await home.getByText('Added to this preview.').waitFor();
 await page.waitForFunction(() => window.pulseX.length > 0);
 const xs = await page.evaluate(() => window.pulseX);
 assert.ok(xs.every(x => x > 260), 'An unlinked attempt stays on the shared star, clear of the centered friend');
 assert.deepEqual(errors, []);
 await page.close();
 console.log('[PASS] Living Human Threads, parent and child in Chrome');
}finally{await browser.close();}
