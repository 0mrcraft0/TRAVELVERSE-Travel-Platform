const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
const {chromium}=require(process.env.PW_LIB||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,headless:true});
 const url=file=>process.env.SITE_URL?new URL(file,process.env.SITE_URL).href:pathToFileURL(path.resolve(file)).href;
 for(const [width,ru] of [[390,true],[1440,false],[320,true]]){
 const p=await browser.newPage({viewport:{width,height:844},locale:ru?'ru-RU':'en-US',reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
 await p.route('**/*',r=>r.request().method()==='GET'&&['file:','https:'].includes(new URL(r.request().url()).protocol)&&['','0mrcraft0.github.io'].includes(new URL(r.request().url()).hostname)?r.continue():r.abort());
 const l=s=>p.locator(s).first(),click=s=>l(s).click(),text=s=>l(s).innerText();
 await p.goto(url('index.html'),{timeout:30000});
 assert.equal(await l('html').getAttribute('lang'),ru?'ru':'en');
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal scroll '+width);
 await click('[data-language=en]');
 await click('[data-language=ru]');if(!ru)await click('[data-language=en]');
 await click('[data-appearance]');
await click('[data-search-trigger]');assert.equal(await p.evaluate(()=>document.activeElement.type),'search');
 await click('[data-mode=Hotels]');
 await l('.search-field input[type=search]').fill(ru?'Киото':'Kyoto');
 await click('#searchButton');assert.ok((await text('dialog')).includes('$235'));
 await click('.offer button:last-child');assert.equal(await text('#offer-total'),'$235');
 await p.reload();assert.equal(await text('#offer-total'),'$235');
 await click('[data-filter=Beach]');
 await click('#explore a');assert.equal(await p.locator('.destination-card').count(),4);
 await click('.map-pin:nth-child(3)');
 await click('.map-detail button');assert.ok(await l('dialog').isVisible());
 await p.keyboard.press('Escape');
 await p.evaluate(()=>localStorage.setItem('other-demo','ok'));
 await click('.reset-demo');
 await Promise.all([p.waitForNavigation(),click('[data-confirm-reset]')]);assert.equal(await p.evaluate(()=>localStorage.getItem('other-demo')),'ok')
 assert.deepEqual(errors,[]);console.log(width,'OK');
 await p.close();
 }
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)});
