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
      var active={screen:screens[0],sections:[]};
      var initial={success:true,timestamp:new Date().toISOString(),data:{settings:{APP_NAME:'Growing Together',DEFAULT_THEME:'dark',COMPANION_ENABLED:'true'},viewerLabel:'Test Parent',screens,forms:[{screenKey:'HOME',formKey:'TEST',title:'Test'}],initialScreen:active,initialScreenKey:'HOME'}};
      var mockRun={withSuccessHandler(fn){this.ok=fn;return this;},withFailureHandler(){return this;},getInitialAppData(){this.ok(initial);},getRemainingScreensData(){this.ok({success:true,data:{screens:{}}});},getAppSettingsPayload(){this.ok({success:true,data:{settings:initial.data.settings,profile:{},domainInsights:[]}});}};
      window.google={script:{run:mockRun}};
      </script><script>
      window.__GT_SESSION_TICKET__`));
    await page.locator('#screen-container').waitFor({state:'visible',timeout:10000});
    assert.equal(await page.locator('#app-frame').getAttribute('data-gt-ready'),'true');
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
    assert.ok(dimensions.dock.right<=dimensions.add.left+1,'Dock buttons do not overlap');
    await page.locator('#btn-settings').click();
    await page.locator('#settings-backdrop').waitFor({state:'visible'});
    await page.locator('[data-gt-kind="palette"][data-gt-choice="nebula"]').click();
    assert.equal(await page.locator('html').getAttribute('data-gt-palette'),'nebula');
    await page.getByRole('button',{name:'Living Universe',exact:true}).click();
    await page.locator('[data-gt-kind="background"][data-gt-choice="fireflies"]').click();
    assert.equal(await page.locator('html').getAttribute('data-gt-background'),'fireflies');
    await page.getByLabel('Personalized account greeting').uncheck();
    assert.ok(!(await page.locator('#family-greeting').textContent()).includes('Test Parent'));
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
    assert.equal(await page.locator('[data-gt-kind="palette"]').count(),9);
    await page.getByRole('button',{name:'Living Universe',exact:true}).click();
    assert.equal(await page.locator('[data-gt-kind="background"]').count(),7);
    await page.locator('[data-gt-kind="background"][data-gt-choice="silent"]').click();
    assert.equal(await page.locator('html').getAttribute('data-gt-background'),'silent');
    await page.getByRole('button',{name:'Appearance',exact:true}).click();
    await page.getByRole('button',{name:'Reset device appearance',exact:true}).click();
    assert.equal(await page.locator('html').getAttribute('data-gt-background'),'galaxy');
    await page.keyboard.press('Escape');
    await page.locator('#settings-backdrop').waitFor({state:'hidden'});
    await page.close();
    console.log('[PASS] Responsive shell '+width+'px');
  }
} finally { await browser.close(); }
