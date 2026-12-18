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
  assert.equal(await page.locator('.gt-next-actions .gt-fold-toggle').getAttribute('aria-expanded'),'false');
  assert.equal(await page.locator('.gt-oxygen .gt-fold-toggle').getAttribute('aria-expanded'),'false');
  assert.equal(await page.getByText('Urgent reminder',{exact:true}).isVisible(),true);
  assert.equal(await page.getByText('Optional reminder',{exact:true}).isVisible(),false);
  assert.equal(await page.locator('.gt-story-divider').count(),3);
  if(width>=1024){
   assert.equal(await page.locator('.desktop-sidebar').isVisible(),false);
   await page.locator('#gt-header-nav').click();
   await page.locator('.desktop-sidebar').waitFor({state:'visible'});
   await page.locator('#gt-header-nav').click();
  }
  const dock=page.locator('#floating-lumi-dock'),before=await dock.boundingBox();
  if(before){
   await page.mouse.move(before.x+before.width/2,before.y+before.height/2);
   await page.mouse.down();await page.mouse.move(before.x-100,before.y-100,{steps:6});await page.mouse.up();
   const after=await dock.boundingBox();assert.ok(after.y<before.y-20,'Lumi moves with drag');
   assert.equal(await page.locator('#companion-backdrop').isVisible(),false,'Dragging must not open assistant');
   await page.evaluate(()=>App.resetLumiDock());
  }
  await page.locator('.gt-oxygen .gt-fold-toggle').click();
  // The expanded state changes before the CSS visibility transition completes.
  await page.locator('[data-ritual="awaken"]').waitFor({state:'visible',timeout:3000});
  await page.evaluate(()=>App.navigate('HOME'));
  assert.equal(await page.locator('.gt-oxygen .gt-fold-toggle').getAttribute('aria-expanded'),'true');
  // Force real scrolling without relying on the sample workbook length.
  await page.evaluate(()=>{const extra=document.createElement('div');extra.style.height='1800px';extra.textContent='Scroll test';document.getElementById('screen-container').append(extra);window.scrollTo(0,400);});
  await page.waitForFunction(()=>window.scrollY>100);
  for(const palette of ['starlight','rose','nebula']){
   await page.evaluate(p=>App.setExperience('palette',p),palette);
   const styles=await page.evaluate(()=>{const h=document.querySelector('.app-header'),s=getComputedStyle(h);return {bg:s.backgroundColor,top:h.getBoundingClientRect().top,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};});
   assert.match(styles.bg,/^rgb\(/,'Opaque sticky header for '+palette);
   assert.ok(Math.abs(styles.top)<2,'Header stays sticky');
   assert.ok(styles.overflow<=1,'No horizontal overflow at '+width);
  }
  await page.locator('[data-worlds]').click();
  const map=page.locator('#living-universe dialog');
  assert.equal(await map.locator('#worlds [aria-current]').getAttribute('data-id'),'family');
  assert.equal(await map.locator('nav a[data-id="finora"]').getAttribute('href'),'https://finora-living-world.hello-ishavipanda.workers.dev/');
  await page.keyboard.press('Escape');
  await map.waitFor({state:'hidden'});
  await page.close();
  console.log('[PASS] Story shell '+width+'px');
 }
}finally{await browser.close();}
