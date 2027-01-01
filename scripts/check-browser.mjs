import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const origin=process.env.PREVIEW_URL ?? 'http://localhost:4321';
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL ?? 'chrome'});
const errors=[];
const checks=[];
const screenshotFolder='docs/final/screenshots';
await mkdir(screenshotFolder,{recursive:true});
async function check(name,run) { await run(); checks.push(name); console.log(`Passed ${name}`); }
try {
  for(const width of [390,1440]) {
    const context=await browser.newContext({viewport:{width,height:width===390?844:1000},permissions:['clipboard-read','clipboard-write'],reducedMotion:'reduce'});
    const page=await context.newPage();
    page.on('pageerror',error=>errors.push(error.message));
    // Browser tests never write to the connected production database.
    await page.route('**/api/wave',route=>route.fulfill({json:[{initials:'ACE',score:1000,mode:'easy'}]}));
    await check(`routes and layout at ${width}px`,async()=>{
      for(const route of ['/','/roles','/works','/me','/works/opacity','/resume','/library','/wave']) {
        assert.equal((await page.goto(origin+route)).status(),200,route);
        await page.evaluate(()=>document.fonts.ready);
        if (route==='/library' || route==='/wave') {
          await page.locator('astro-island').first().evaluate(async island=>{while(island.hasAttribute('ssr')) await new Promise(resolve=>setTimeout(resolve,25));});
          if(route==='/wave') await page.waitForFunction(()=>{const canvas=document.querySelector('canvas');return canvas && canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some(value=>value!==0);});
        }
        assert.ok(await page.locator('h1').count(),`${route} heading`);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${route} overflow`);
        assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),new URL(route,'https://zaynedoc.dev').href);
        await page.screenshot({path:`${screenshotFolder}/${route==='/'?'home':route.slice(1).replaceAll('/','-')}-${width}.png`});
      }
    });
    await check(`homepage copy, fitting and responsive resizing at ${width}px`,async()=>{
      await page.goto(origin);
      await page.getByRole('button',{name:'Copy email address'}).click();
      await page.getByRole('status').filter({hasText:'Email address copied'}).waitFor();
      assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'zayne@zaynedoc.dev');
      const list=page.locator('[data-single-line]').first();
      await page.waitForFunction(()=>document.querySelector('[data-single-line]')?.hasAttribute('data-fitted'));
      assert.ok(await list.getByRole('link',{name:'More experience and roles'}).isVisible());
      await page.setViewportSize({width:320,height:844});
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      await page.setViewportSize({width,height:width===390?844:1000});
    });
    await check(`timeline anchors, video mounting and Back at ${width}px`,async()=>{
      await page.goto(origin+'/works#opacity');
      await page.waitForFunction(()=>document.querySelector('details#opacity')?.open);
      await page.locator('#opacity video').waitFor();
      await page.waitForFunction(()=>Boolean(document.querySelector('#opacity video')?.getAttribute('src')));
      await page.locator('#opacity').getByRole('link',{name:'Read case study'}).click();
      await page.waitForURL('**/works/opacity');
      await page.goBack();
      await page.waitForFunction(()=>document.querySelector('details#opacity')?.open);
      await page.locator('#opacity summary').click();
      await page.waitForFunction(()=>!document.querySelector('#opacity video')?.getAttribute('src'));
      await page.goto(origin+'/roles#figma');
      await page.waitForFunction(()=>document.querySelector('details#figma')?.open);
      const carousel=page.locator('#figma [aria-roledescription=carousel]');
      await carousel.locator('..').evaluate(async island=>{ while(island.hasAttribute('ssr')) await new Promise(resolve=>setTimeout(resolve,25)); });
      await carousel.focus(); await page.keyboard.press('ArrowRight');
      await page.waitForFunction(()=>Boolean(document.querySelector('#figma img[alt="Figma Campus Leader, photo 2 of 5"]')));
    });
    await check(`about carousels, album statistics and viewer at ${width}px`,async()=>{
      await page.goto(origin+'/me');
      const car=page.getByRole('group',{name:'Photos of Zayne’s Genesis Coupe'});
      await car.scrollIntoViewIfNeeded();
      await car.evaluate(async element=>{const island=element.closest('astro-island');while(island?.hasAttribute('ssr')) await new Promise(resolve=>setTimeout(resolve,25));});
      const nextPhoto=car.getByRole('button',{name:'Show next photo'});
      await nextPhoto.click();
      await car.getByRole('button',{name:'View Silver Genesis Coupe parked near UCF'}).click();
      const viewer=page.getByRole('dialog',{name:'Silver Genesis Coupe parked near UCF'});
      await viewer.waitFor();
      await page.keyboard.press('Escape'); await viewer.waitFor({state:'hidden'});
      const album=page.getByRole('group',{name:'Album collection',exact:true});
      await album.scrollIntoViewIfNeeded();
      const initial=await page.locator('.album-info').innerText();
      const beforeText=await page.locator('.album-info').textContent();
      await album.getByRole('button',{name:'Show next album'}).click();
      await page.waitForFunction(before=>document.querySelector('.album-info')?.textContent!==before,beforeText);
      assert.notEqual(await page.locator('.album-info').innerText(),initial);
    });
    await check(`case study image and video viewer at ${width}px`,async()=>{
      await page.goto(origin+'/works/opacity');
      const enlarge=page.getByRole('button',{name:/View full-size image:/}).first();
      await enlarge.scrollIntoViewIfNeeded(); await enlarge.click();
      const dialog=page.getByRole('dialog').filter({visible:true});
      await dialog.waitFor(); await page.getByRole('button',{name:'Close viewer',exact:true}).filter({visible:true}).click();
      await dialog.waitFor({state:'hidden'});
    });
    await check(`library collection, search, album tracks and artist links at ${width}px`,async()=>{
      const requested=[];
      page.on('request',request=>{if(request.url().includes('/data/library.json')) requested.push(request.url());});
      await page.goto(origin+'/library');
      await page.locator('astro-island').first().evaluate(async island=>{while(island.hasAttribute('ssr')) await new Promise(resolve=>setTimeout(resolve,25));});
      await page.getByRole('button',{name:'View full collection'}).click();
      await page.waitForURL('**/library#albums');
      assert.equal(requested.length,0,'Overview does not download full track data');
      const search=page.locator('input[type=search]');
      await search.fill('Minecraft');
      assert.ok(await page.getByRole('region',{name:'Albums',exact:true}).getByText('Minecraft',{exact:false}).count());
      // Open by direct hash as well as testing the collection filters.
      await page.goto(origin+'/library#album-Minecraft%20Volume%20Beta');
      await page.getByRole('listbox',{name:'Tracks on Minecraft Volume Beta'}).filter({visible:true}).getByRole('option').first().waitFor();
      assert.ok(requested.length>0);
      await page.goto(origin+'/library#artist-C418');
      await page.getByRole('region',{name:'C418'}).waitFor();
      if(width===1440) {
        await page.getByRole('button',{name:'Sort by Title',exact:true}).first().click();
        await page.getByRole('separator',{name:'Resize Title column'}).first().focus();
        await page.keyboard.press('ArrowRight');
      }
    });
    await check(`Wave difficulty, focus navigation and leaderboard at ${width}px`,async()=>{
      await page.goto(origin+'/works#wave');
      await page.locator('#wave').evaluate(async element=>{const island=element.closest('astro-island');while(island?.hasAttribute('ssr')) await new Promise(resolve=>setTimeout(resolve,25));});
      const surface=page.getByRole('button',{name:'start wave game',exact:true});
      await surface.click({position:{x:30,y:12}});
      await page.waitForFunction(()=>document.querySelector('#wave button[data-phase]')?.getAttribute('data-phase')==='playing');
      await page.keyboard.press('Escape');
      await page.getByRole('button',{name:'Hard 5x',exact:true}).click();
      await page.getByRole('link',{name:'Focus',exact:true}).click();
      await page.waitForURL('**/wave');
      await page.waitForFunction(()=>document.querySelector('button[aria-pressed=true]')?.textContent?.includes('Hard'));
      await page.getByRole('button',{name:'Leaderboard',exact:true}).click();
      await page.getByRole('dialog',{name:'Leaderboard',exact:true}).waitFor();
      await page.getByText('ACE',{exact:true}).waitFor();
      assert.ok(await page.getByText('ACE',{exact:true}).isVisible());
      await page.keyboard.press('Escape');
      await page.getByRole('dialog',{name:'Leaderboard',exact:true}).waitFor({state:'hidden'});
      await page.getByRole('button',{name:'start wave game',exact:true}).click();
      await page.keyboard.press('Escape');
      await page.getByRole('button',{name:'resume wave game',exact:true}).waitFor();
    });
    await context.close();
  }
  await check('static reading without JavaScript',async()=>{
    const context=await browser.newContext({javaScriptEnabled:false});
    const page=await context.newPage();
    for(const route of ['/','/roles','/works','/me','/works/opacity','/resume','/library']) {
      assert.equal((await page.goto(origin+route)).status(),200);
      assert.ok(await page.locator('main').innerText());
    }
    await context.close();
  });
  await check('HTTP routes, indexing, media ranges and asset caching',async()=>{
    const context=await browser.newContext();
    const request=context.request;
    for(const route of ['/work','/archive']) {
      const response=await request.get(origin+route,{maxRedirects:0});
      assert.equal(response.status(),308);
      assert.equal(response.headers().location,'/works');
    }
    for(const prefix of ['archive','works']) for(const id of ['1118','szg']) {
      const response=await request.get(`${origin}/${prefix}/portfolio-v2/${id}`,{maxRedirects:0});
      assert.equal(response.status(),308);
      assert.equal(response.headers().location,`/works/${id}`);
    }
    for(const route of ['/missing','/api/editor/save-room']) assert.equal((await request.get(origin+route)).status(),404);
    for (const id of ['1118', 'szg']) {
      const response = await request.get(origin + '/' + id, { maxRedirects: 0 });
      assert.equal(response.status(), 308);
      assert.equal(response.headers().location, '/works/' + id);
      assert.equal((await request.get(origin + '/works/' + id)).status(), 200);
    }
    const pdf=await request.head(origin+'/Zayne_Dockery_Resume.pdf');
    assert.match(pdf.headers()['x-robots-tag'],/noindex/);
    const data=await request.get(origin+'/data/library.json');
    assert.match(data.headers()['x-robots-tag'],/noindex/);
    assert.ok((await data.json()).every(album=>Array.isArray(album.tracks)));
    const video=await request.get(origin+'/videos/projects/opacity.mp4',{headers:{Range:'bytes=0-1023'}});
    assert.equal(video.status(),206); assert.equal((await video.body()).length,1024);
    const sitemap=await request.get(origin+'/sitemap.xml');
    assert.equal(((await sitemap.text()).match(/<url>/g)??[]).length,5);
    const page=await context.newPage();
    await page.goto(origin+'/me');
    const optimized=await page.locator('img[src*="/images/optimized/"]').first().getAttribute('src');
    assert.match((await request.head(origin+optimized)).headers()['cache-control'],/immutable/);
    await context.close();
  });
  assert.deepEqual(errors,[],'No browser errors');
  await writeFile('docs/final/browser-checks.json',JSON.stringify({checkedAt:new Date().toISOString(),origin,checks,errors},null,2)+'\n');
} finally { await browser.close(); }
