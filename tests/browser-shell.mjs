import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const read = name => readFile(new URL('../src/'+name, import.meta.url),'utf8');
let html = await read('Index.html');
for (const partial of ['Styles','Galaxy','JavaScript']) {
  const text = await read(partial+'.html');
  html = html.replace("<?!= include_('"+partial+"'); ?>",()=>text);
}
html=html.replace('<?= sessionTicket ?>','mock-session').replace('<?!= bootConfigJson ?>','{"defaultTheme":"dark","ambientSkyEnabled":true}');
const browser=await chromium.launch({headless:true});
try {
  for (const width of [320,390,768,1024,1440]) {
    const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
    await page.route('https://fonts.googleapis.com/**',route=>route.abort());
    await page.route('https://fonts.gstatic.com/**',route=>route.abort());
    await page.setContent(html.replace('<script>\n      window.__GT_SESSION_TICKET__',`<script>
      var screens=['HOME','CARE','EXPLORE','FUTURE','JOURNAL','ROADMAP'].map(key=>({key,displayName:key,layoutType:'LIST'}));
      var active={screen:screens[0],sections:[],actionQueue:[{title:'Example care reminder',category:'Care',dueText:'Today',screenKey:'CARE',tone:'warning'}]};
      var initial={success:true,timestamp:new Date().toISOString(),data:{settings:{APP_NAME:'Growing Together',DEFAULT_THEME:'dark',COMPANION_ENABLED:'true'},viewerLabel:'Test Parent',childDisplayName:'Test Child',screens,forms:[{screenKey:'HOME',formKey:'TEST',title:'Test'}],initialScreen:active,initialScreenKey:'HOME'}};
      var mockRun={withSuccessHandler(fn){this.ok=fn;return this;},withFailureHandler(){return this;},getInitialAppData(){this.ok(initial);},getDailyVedicQuote(){this.ok({success:true,data:{dailyQuote:{reference:'Test verse',translation:'Test wisdom'}}});},getRemainingScreensData(){this.ok({success:true,data:{screens:{}}});},getAppSettingsPayload(){this.ok({success:true,data:{settings:initial.data.settings,profile:{},domainInsights:[]}});}};
      window.google={script:{run:mockRun}};
      </script><script>
      window.__GT_SESSION_TICKET__`));
    await page.locator('#screen-container').waitFor({state:'visible',timeout:10000});
    assert.equal(await page.locator('#app-frame').getAttribute('data-gt-ready'),'true');
    assert.equal(await page.locator('html').getAttribute('data-gt-palette'),'starlight');
    assert.ok((await page.locator('#family-greeting').textContent()).includes('Test Parent'));
    assert.equal(await page.locator('#loading-state').isVisible(),false);
    assert.equal(await page.locator('#gt-lumi-flight').count(),0,'Reduced motion suppresses Lumi flight');
    const dimensions = await page.evaluate(()=>({
      scroll:document.documentElement.scrollWidth, client:document.documentElement.clientWidth,
      nav:getComputedStyle(document.getElementById('bottom-nav')).display,
      sidebar:getComputedStyle(document.querySelector('.desktop-sidebar')).display,
      dock:document.getElementById('floating-lumi-dock').getBoundingClientRect().toJSON(),
      add:document.getElementById('fab-quick-add').getBoundingClientRect().toJSON()
    }));
    assert.ok(dimensions.scroll<=dimensions.client+1,'No horizontal overflow at '+width);
    assert.equal(dimensions.nav==='none',width>=1024);
    assert.equal(dimensions.sidebar==='none',width<1024);
    assert.equal(await page.locator('#floating-lumi-dock').isVisible(),false,'Floating Lumi defaults off');
    await page.locator('#btn-discover').click();
    await page.locator('#gt-discover-input').fill('Vitality');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#discover-backdrop').isVisible(),false);
    assert.equal(await page.locator('#btn-discover').evaluate(el=>document.activeElement===el),true);
    await page.evaluate(()=>App.setExperience('floatingLumi',true));
    assert.equal(await page.locator('#floating-lumi-dock').isVisible(),true);
    await page.evaluate(()=>App.setExperience('floatingLumi',false));
    await page.locator('#btn-settings').click();
    await page.locator('#settings-backdrop').waitFor({state:'visible'});
    await page.locator('[data-gt-kind="palette"][data-gt-choice="nebula"]').click();
    assert.equal(await page.locator('html').getAttribute('data-gt-palette'),'nebula');
    await page.getByRole('button',{name:'Living Universe',exact:true}).click();
    await page.locator('[data-gt-kind="background"][data-gt-choice="fireflies"]').click();
    assert.equal(await page.locator('html').getAttribute('data-gt-background'),'fireflies');
    await page.getByLabel('Personalized account greeting').uncheck();
    assert.ok(!(await page.locator('#family-greeting').textContent()).includes('Test Parent'));
    await page.getByLabel('Slow typewriter text').uncheck();
    await page.getByLabel('Writing pace').selectOption('gentle');
    await page.getByLabel('Cinematic welcome').uncheck();
    await page.getByLabel('Daily welcome thoughts').uncheck();
    await page.getByLabel('Lumi arrival animation').uncheck();
    await page.locator('#galaxy-profile').selectOption('immersive');
    await page.locator('#device-motion-btn').click();
    assert.equal(await page.locator('html').getAttribute('data-gt-motion'),'off');
    await page.getByRole('button',{name:'Appearance',exact:true}).click();
    await page.getByRole('button',{name:'Switch light / dark'}).click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    assert.equal(await page.locator('html').getAttribute('data-gt-background'),'fireflies');
    await page.locator('[data-gt-kind="palette"][data-gt-choice="rose"]').click();
    assert.equal(await page.locator('html').getAttribute('data-gt-palette'),'rose');
    assert.equal(await page.locator('[data-gt-kind="palette"]').count(),10);
    await page.locator('[data-gt-kind="palette"][data-gt-choice="starlight"]').click();
    assert.equal(await page.locator('html').getAttribute('data-gt-palette'),'starlight');
    assert.equal(await page.locator('.sidebar-footer button[aria-label="Settings"]').count(),0);
    const layout=await page.evaluate(()=>{const h=document.querySelector('#settings-backdrop .modal-header').getBoundingClientRect(),t=document.getElementById('settings-tabs').getBoundingClientRect(),b=document.getElementById('settings-body').getBoundingClientRect();return h.bottom<=t.top+1&&t.bottom<=b.top+1;});
    assert.ok(layout,'Settings header, tabs and scrolling body must not overlap');
    await page.getByRole('button',{name:'Living Universe',exact:true}).click();
    assert.equal(await page.locator('[data-gt-kind="background"]').count(),7);
    await page.locator('[data-gt-kind="background"][data-gt-choice="silent"]').click();
    assert.equal(await page.locator('html').getAttribute('data-gt-background'),'silent');
    await page.getByRole('button',{name:'Appearance',exact:true}).click();
    await page.getByRole('button',{name:'Reset device appearance',exact:true}).click();
    assert.equal(await page.locator('html').getAttribute('data-gt-background'),'galaxy');
    assert.equal(await page.locator('html').getAttribute('data-gt-palette'),'starlight');
    await page.keyboard.press('Escape');
    await page.locator('#settings-backdrop').waitFor({state:'hidden'});
    assert.equal(await page.locator('#btn-privacy,#btn-theme,#btn-sky-motion,#btn-lumi').count(),0);
    assert.equal(await page.locator('.gt-journey-meta').count(),1);
    assert.equal(await page.locator('#viewer-label').textContent(),'Test Parent');
    assert.ok((await page.locator('.gt-journey-label').textContent()).includes('Test Child'));
    assert.equal(await page.locator('#app-subtitle').textContent(),'Live Fully. Love Deeply. Grow Gently.');
    await page.evaluate(()=>App.togglePrivacy());
    assert.equal(await page.locator('#viewer-chip').isVisible(),false);
    assert.ok(!(await page.locator('.gt-journey-label').textContent()).includes('Test Child'));
    await page.evaluate(()=>App.togglePrivacy());
    const ritual=page.locator('[data-ritual="awaken"]');
    const before=await ritual.getAttribute('aria-pressed');
    await ritual.click();
    assert.notEqual(await ritual.getAttribute('aria-pressed'),before);
    assert.equal(await ritual.locator('.gt-ritual-mark').textContent(),before==='true'?'':'✓');
    await ritual.click();
    assert.equal(await ritual.getAttribute('aria-pressed'),before);
    assert.equal(await page.locator('.gt-home-today > [data-gt-essential]').count(),1);
    const disclosure=page.locator('.hero-card .gt-fold-toggle');
    await disclosure.click();
    assert.equal(await disclosure.getAttribute('aria-expanded'),'false');
    assert.equal(await page.locator('.hero-card > .card-body').getAttribute('aria-hidden'),'true');
    await disclosure.click();
    assert.equal(await disclosure.getAttribute('aria-expanded'),'true');
    const boxes=await page.evaluate(()=>[...document.querySelectorAll('#screen-container > .hero-card,#screen-container > .card,#screen-container > #daily-wisdom-slot')].map(el=>({top:el.getBoundingClientRect().top,bottom:el.getBoundingClientRect().bottom})));
    assert.ok(boxes.every((b,i)=>i===0||b.top>=boxes[i-1].bottom-1),'Top-level cards do not overlap');
    await page.close();
    console.log('[PASS] Responsive shell '+width+'px');
  }
  // Exercise actual asynchronous loading rather than only instant mock replies.
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
  await page.route('https://fonts.googleapis.com/**',route=>route.abort());
  await page.route('https://fonts.gstatic.com/**',route=>route.abort());
  await page.clock.install();
  await page.setContent(html.replace('<script>\n      window.__GT_SESSION_TICKET__',`<script>
      var screens=['HOME','CARE'].map(key=>({key,displayName:key,layoutType:'LIST'}));
      var active={screen:screens[0],sections:[]};
      var initial={success:true,timestamp:new Date().toISOString(),data:{settings:{APP_NAME:'Growing Together',DEFAULT_THEME:'dark',COMPANION_ENABLED:'true'},viewerLabel:'Test Parent',childDisplayName:'Test Child',screens,forms:[],initialScreen:active,initialScreenKey:'HOME'}};
      window.pendingGT=[];
      var mockRun={withSuccessHandler(fn){this.ok=fn;return this;},withFailureHandler(fn){this.fail=fn;return this;},getInitialAppData(){pendingGT.push(this.ok);},refreshAppData(){pendingGT.push(this.ok);},getDailyVedicQuote(){this.ok({success:true,data:{dailyQuote:{reference:'Test verse',translation:'Test wisdom'}}});},getRemainingScreensData(){this.ok({success:true,data:{screens:{}}});},getScreenData(){pendingGT.push(this.ok);}};
      window.google={script:{run:mockRun}};
      </script><script>
      window.__GT_SESSION_TICKET__`));
  assert.equal(await page.locator('#loading-state').getAttribute('data-loading-kind'),'startup');
  assert.equal(await page.locator('#btn-settings').isDisabled(),true);
  assert.equal(await page.locator('#floating-lumi-dock').isVisible(),false);
  assert.equal(await page.locator('#loading-title').getAttribute('aria-label'),'Welcome home.');
  await page.clock.runFor(450);
  const partial=await page.locator('#loading-title .gt-type-text').textContent();
  assert.ok(partial.length>0 && partial.length<'Welcome home.'.length,'Headline types progressively');
  await page.clock.runFor(2100);
  assert.equal(await page.locator('#loading-title .gt-type-text').textContent(),'Welcome home.');
  assert.ok((await page.locator('#awakening-thought .gt-type-text').textContent()).length>0,'Thought follows headline');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.clock.runFor(300);
  await page.locator('#awakening-thought .gt-typing').waitFor({state:'detached'});
  assert.equal(await page.locator('#awakening-thought .gt-type-text').textContent(),await page.locator('#awakening-thought').getAttribute('aria-label'));
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.clock.fastForward(12001);
  assert.equal(await page.locator('#loading-retry').isVisible(),true);
  await page.clock.fastForward(23001);
  assert.equal(await page.locator('#error-state').isVisible(),true);
  await page.evaluate(()=>pendingGT[0](initial));
  assert.equal(await page.locator('#screen-container').isVisible(),false,'Late startup result cannot overwrite timeout');
  await page.locator('#error-state button').click();
  assert.equal(await page.locator('#loading-state').isVisible(),true);
  const flight=await page.evaluate(()=>{pendingGT[1](initial);return Boolean(document.getElementById('gt-lumi-flight'));});
  assert.equal(await page.locator('#screen-container').isVisible(),true,'No forced introduction after data is ready');
  assert.equal(flight,false,'No flight when the floating companion is not opted in');
  assert.equal(await page.locator('#loading-state .gt-typing').count(),0,'Startup typing is cancelled on data arrival');
  assert.ok((await page.locator('#family-greeting').getAttribute('aria-label')).includes('Test Parent'));
  await page.clock.runFor(3200);
  assert.equal(await page.locator('#family-greeting .gt-type-text').textContent(),await page.locator('#family-greeting').getAttribute('aria-label'));
  await page.locator('#welcome-rotator').click();
  assert.equal(await page.locator('#welcome-rotator-text .gt-typing').count(),1);
  await page.evaluate(()=>App.setExperience('floatingLumi',true));
  await page.locator('#floating-lumi-dock').click();
  assert.equal(await page.locator('#lumi-intro .gt-typing').count(),1);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#lumi-intro .gt-typing').count(),0);
  await page.evaluate(()=>{App.setExperience('idleSeconds',30);App.setExperience('idleFold',true);document.activeElement.blur();window.scrollTo(0,0);});
  await page.clock.fastForward(31000);
  assert.equal(await page.locator('#daily-wisdom-slot .quote-card').getAttribute('data-gt-idle-folded'),'true');
  assert.equal(await page.locator('.hero-card').getAttribute('data-gt-idle-folded'),null);
  await page.evaluate(()=>App.setExperience('idleFold',false));
  assert.equal(await page.locator('#daily-wisdom-slot .quote-card').getAttribute('data-gt-idle-folded'),null);
  await page.locator('#bottom-nav [data-screen="CARE"]').click();
  assert.equal(await page.locator('#loading-state').getAttribute('data-loading-kind'),'screen');
  assert.equal(await page.locator('#loading-skeleton').isVisible(),true);
  assert.equal(await page.locator('.awakening-scene').isVisible(),false);
  await page.evaluate(()=>pendingGT[2]({success:true,timestamp:new Date().toISOString(),data:{screen:screens[1],sections:[]}}));
  assert.equal(await page.locator('#screen-container').isVisible(),true);
  assert.equal(await page.locator('#gt-lumi-flight').count(),0,'No flight on subsequent screens');
  assert.equal(await page.locator('.gt-typing').count(),0,'No narrative timer persists after navigation');
  await page.close();
  console.log('[PASS] Async startup, slow connection, timeout, late response, Lumi arrival and navigation skeleton');
} finally { await browser.close(); }
