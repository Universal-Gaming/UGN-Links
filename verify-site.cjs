const {chromium,devices}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve('_site'),origin='https://projects.universalgaming.us';
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain'};
(async()=>{const browser=await chromium.launch({headless:true});try{
for(const [name,opts] of [['desktop',{viewport:{width:1440,height:1000}}],['tablet',{viewport:{width:768,height:1024},hasTouch:true,isMobile:true}],['phone-390',{...devices['iPhone 13']}],['phone-320',{viewport:{width:320,height:640},isMobile:true,hasTouch:true,deviceScaleFactor:1}]]){
const context=await browser.newContext(opts);const page=await context.newPage();const errors=[],counterWrites=[],counterValues=new Map();page.on('pageerror',e=>errors.push(e.message));
await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin===origin){let file=path.join(root,u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname);if(file.startsWith(root)&&fs.existsSync(file)&&fs.statSync(file).isFile())return r.fulfill({status:200,contentType:mime[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});return r.fulfill({status:404,body:'Not found'});}
if(u.hostname==='www.googletagmanager.com')return r.fulfill({status:200,contentType:'application/javascript',body:'window.__testTagLoaded=true;'});
if(u.hostname==='abacus.jasoncameron.dev'){const [,action,namespace,key]=u.pathname.split('/');assert.equal(namespace,'projects.universalgaming.us-clicks-v1');if(action==='hit'){counterWrites.push(key);counterValues.set(key,(counterValues.get(key)||0)+1);}const exists=counterValues.has(key);return r.fulfill({status:exists?200:404,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(exists?{value:counterValues.get(key)}:{error:'Key not found'})});}
if(u.hostname==='api.github.com')return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'[]'});
return r.fulfill({status:200,body:''});});
await page.goto(origin+'/',{waitUntil:'load'});await page.locator('#orbit-nodes button').first().waitFor();assert.equal(await page.locator('#orbit-nodes button').count(),6);
assert.equal(await page.locator('#social-hub a.social-link').count(),23);assert.equal(await page.locator('#social-hub a[href*="mcuniversenetwork1649"], #social-hub a[href*="instagram.com/mcuniversenetwork"], #social-hub a[href="https://tiktok.com/@mcuniversenetwork"]').count(),0);
assert.equal(await page.locator('.social-link[data-counter-key]>.project-click-count').count(),23);
assert.equal(await page.locator('#grid .project .actions a[href]:not(.preview)>.project-click-count').count(),await page.locator('#grid .project .actions a[href]:not(.preview)').count());
assert.equal(counterWrites.length,0,'Reading counters must never increment');
assert.equal(await page.locator('#ugn-google-analytics').count(),0,'No GA before opt-in');
await page.getByRole('button',{name:'No thanks',exact:true}).click();assert.equal(await page.locator('#ugn-google-analytics').count(),0,'Declined GA');
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' horizontal overflow');
assert(await page.locator('#grid article').count()>=21);
assert(await page.evaluate(()=>[...document.querySelectorAll('.social-panel,.orbit-node,.toolbar,.grid article')].filter(e=>e.getBoundingClientRect().width>0).every(e=>{let p=e.getBoundingClientRect();return p.left>=-1&&p.right<=innerWidth+1})),name+' out-of-viewport element');
await page.getByRole('button',{name:'Rotate worlds right'}).click();
assert.equal(await page.locator('#orbit-label').innerText(),'Software');await page.locator('#orbit-explore').click();assert.equal(await page.locator('#filters button[aria-pressed=true]').innerText(),'Software');
await page.getByRole('button',{name:'Reset',exact:true}).click();await page.getByRole('searchbox',{name:'Search projects'}).fill('UGN Craft');assert.equal(await page.locator('#grid article:visible').count(),1);await page.getByRole('button',{name:'Reset',exact:true}).click();
await page.locator('.ugn-social summary').click();assert(await page.locator('.ugn-social details').evaluate(e=>e.open));await page.locator('.ugn-social summary').click();
await page.locator('#ugn-analytics-settings').click();await page.getByRole('button',{name:'Allow analytics',exact:true}).click();await page.waitForFunction(()=>window.__testTagLoaded===true);assert(await page.evaluate(()=>dataLayer.some(e=>e[0]==='event'&&e[1]==='page_view')));
await page.evaluate(()=>window.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()}));
await page.locator('.ugn-social .brand-yt').click();await page.locator('.ugn-social').getByRole('link',{name:'Instagram',exact:true}).click();assert.equal(await page.locator('.ugn-social').getByRole('link',{name:'Instagram',exact:true}).getAttribute('href'),'https://www.instagram.com/universalgaming0420');await page.locator('.ugn-social summary').click();await page.locator('.ugn-social').getByRole('link',{name:'Personal Instagram',exact:true}).click();assert.equal(await page.locator('.ugn-social').getByRole('link',{name:'Personal Instagram',exact:true}).getAttribute('href'),'https://www.instagram.com/ddalass');await page.locator('.ugn-social summary').click();assert(await page.evaluate(()=>['universalgaming0420','ddalass'].every(profile=>dataLayer.some(e=>e[1]==='social_click'&&e[2]?.brand==='ugn'&&e[2]?.platform==='instagram'&&e[2]?.profile===profile))));await page.locator('.fbnc-social .brand-ig').click();await page.locator('.fbnc-social .brand-dc').click();await page.locator('.fbnc-social [data-social-platform="discord"]').click();
assert(await page.evaluate(()=>dataLayer.some(e=>e[1]==='social_click'&&e[2]?.brand==='ugn'&&e[2]?.platform==='youtube')));
assert(await page.evaluate(()=>dataLayer.some(e=>e[1]==='social_click'&&e[2]?.brand==='fbnc'&&e[2]?.platform==='instagram')));assert(await page.evaluate(()=>dataLayer.filter(e=>e[1]==='social_click'&&e[2]?.brand==='fbnc'&&e[2]?.platform==='discord').length===2));
assert(await page.evaluate(()=>dataLayer.some(e=>e[1]==='discord_join_click'&&e[2]?.destination==='fbnc')));
await page.waitForFunction(()=>document.querySelector('.ugn-social .brand-yt [data-click-value]').textContent==='1');
assert.equal(counterWrites.filter(x=>x==='social-ugn-youtube').length,1);
assert.equal(counterWrites.filter(x=>x==='social-fbnc-discord').length,1);
const craft=page.locator('#grid .project').filter({has:page.locator('strong',{hasText:/^UGN-Craft$/})});
const site=craft.locator('a[href="https://ugncraft.universalgaming.us/"]:not(.preview)');
const source=craft.locator('a[href="https://github.com/Universal-Gaming/UGN-Craft"]');
const releases=craft.locator('a[href="https://github.com/Universal-Gaming/UGN-Craft/releases"]');
const play=craft.locator('a[href="https://craft.sdk.universalgaming.us/"]:not(.preview)');
const keys=await Promise.all([site,source,releases,play].map(a=>a.getAttribute('data-counter-key')));
assert(keys.every(Boolean));assert.equal(new Set(keys).size,4,'Each project destination has an independent counter');
await source.click();await releases.click();
await page.waitForFunction(keys=>keys.slice(1,3).every(key=>[...document.querySelectorAll('[data-counter]')].some(b=>b.dataset.counter===key&&b.querySelector('[data-click-value]').textContent==='1')),keys);
assert.equal(counterWrites.filter(x=>x===keys[1]).length,1);
assert.equal(counterWrites.filter(x=>x===keys[2]).length,1);
assert.equal(counterWrites.filter(x=>x===keys[0]).length,0);
assert.equal(counterWrites.filter(x=>x===keys[3]).length,0);
const beforeReload=counterWrites.length;
await page.locator('#filters button').filter({hasText:'Studios'}).click();assert(await page.evaluate(()=>dataLayer.some(e=>e[1]==='project_category_select'&&e[2]?.category==='studios')));
await page.locator('#ugn-analytics-settings').click();await page.getByRole('button',{name:'No thanks',exact:true}).click();await page.waitForLoadState('load');assert.equal(await page.locator('#ugn-google-analytics').count(),0,'Revoked GA');assert.equal(counterWrites.length,beforeReload,'Reload does not generate a click');
await page.getByRole('link',{name:'Socials',exact:true}).click();await page.screenshot({path:'_test-results/'+name+'.png',fullPage:false,animations:'disabled'});assert.deepEqual(errors,[]);const article=await page.goto(origin+'/community/mapart-material-planning/',{waitUntil:'load'});assert.equal(article.status(),200);assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),origin+'/community/mapart-material-planning/');assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('#ugn-google-analytics').count(),0);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' MapArt guide overflow');assert.equal(await page.locator('a[href="https://mapart.universalgaming.us/index.html"]').count(),2);const siteMap=await page.evaluate(async()=>{const response=await fetch('/sitemap.xml');return {status:response.status,xml:await response.text()}});assert.equal(siteMap.status,200);assert(siteMap.xml.includes(origin+'/community/mapart-material-planning/'));const studioPage=await page.goto(origin+'/community/studios/',{waitUntil:'load'});assert.equal(studioPage.status(),200);assert.equal(await page.locator('a[href="/community/mapart-material-planning/"]').count(),1);assert.deepEqual(errors,[]);console.log('PASS MapArt article '+name);console.log('PASS '+name+': no overflow, social profiles, orbit filters, search/reset, analytics consent/events/revoke');await context.close();}
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
