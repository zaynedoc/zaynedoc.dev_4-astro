import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const origin = process.env.PREVIEW_URL ?? 'http://localhost:4321';
const routes = ['/', '/roles', '/works', '/me', '/works/opacity', '/resume'];
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];
const localLinks = new Set();
const media = new Set();
const failures = [];
await mkdir('docs/phase-1/screenshots', { recursive: true });
try {
  for (const javaScriptEnabled of [false, true]) {
    for (const width of [390, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 1000 }, javaScriptEnabled });
      for (const route of routes) {
        const page = await context.newPage();
        const requests = [];
        page.on('request', request => requests.push(request.url()));
        page.on('pageerror', error => failures.push(`${route}: ${error.message}`));
        const response = await page.goto(origin + route);
        assert.equal(response.status(), 200, route);
        await page.evaluate(() => document.fonts.ready);
        const info = await page.evaluate(() => ({
          title: document.title,
          h1: document.querySelector('h1')?.textContent?.trim(),
          overflow: document.documentElement.scrollWidth > innerWidth,
          scripts: [...document.scripts].filter(script => script.type !== 'application/ld+json').length,
          canonical: document.querySelector('link[rel=canonical]')?.getAttribute('href'),
          hiddenText: [...document.querySelectorAll('h1,h2,p,summary')].filter(element => getComputedStyle(element).opacity === '0').length,
          links: [...document.querySelectorAll('a[href]')].map(link => link.getAttribute('href')),
          media: [...document.querySelectorAll('img[src], link[rel=icon], link[rel=manifest], object[data]')].map(element => element.getAttribute('src') ?? element.getAttribute('href') ?? element.getAttribute('data')),
        }));
        assert.ok(info.h1, `${route} heading`);
        assert.ok(!info.overflow, `${route} horizontal overflow at ${width}px`);
        assert.equal(info.scripts, 0, `${route} executable JavaScript`);
        assert.equal(info.hiddenText, 0, `${route} hidden reading content`);
        assert.equal(info.canonical, new URL(route, 'https://zaynedoc.dev').href);
        assert.ok(!requests.some(url => /\.(mp4|webm)(\?|$)|\/api\/wave/.test(url)), `${route} unexpected video/game download`);
        info.links.filter(link => link.startsWith('/') || link.startsWith('#')).forEach(link => localLinks.add(new URL(link, origin + route).href));
        info.media.filter(Boolean).forEach(path => media.add(new URL(path, origin).href));
        if (route === '/roles' || route === '/works') {
          for (const disclosure of await page.locator('details').all()) {
            await disclosure.locator('summary').click();
            assert.equal(await disclosure.getAttribute('open'), '');
            await disclosure.locator('summary').click();
            assert.equal(await disclosure.getAttribute('open'), null);
          }
        }
        if (!javaScriptEnabled) {
          await page.goto(origin + route);
          await page.evaluate(() => document.fonts.ready);
          // Include lazy media in review screenshots without changing production loading.
          await page.evaluate(async () => {
            const images = [...document.images];
            images.forEach(image => { image.loading = 'eager'; });
            await Promise.all(images.map(image => image.decode().catch(() => {})));
          });
          await page.screenshot({ path: `docs/phase-1/screenshots/${route === '/' ? 'home' : route.slice(1).replaceAll('/', '-')}-${width}.png`, fullPage: true });
        }
        results.push({ route, width, javaScriptEnabled, title: info.title, executableScripts: info.scripts, horizontalOverflow: info.overflow });
        await page.close();
      }
      await context.close();
    }
  }
  // Validate all static media, local destinations and hash targets, including collapsed disclosures.
  const context = await browser.newContext();
  for (const url of media) assert.equal((await context.request.get(url)).status(), 200, url);
  const page = await context.newPage();
  for (const url of localLinks) {
    const documentUrl = new URL(url);
    documentUrl.hash = '';
    assert.equal((await context.request.get(documentUrl.href)).status(), 200, url);
    await page.goto(documentUrl.href);
    const hash = decodeURIComponent(new URL(url).hash.slice(1));
    if (hash) assert.ok(await page.evaluate(id => Boolean(document.getElementById(id)), hash), `${url} missing anchor`);
  }
  for (const route of ['/missing', '/works/1118', '/works/szg', '/library', '/wave']) {
    assert.equal((await page.goto(origin + route)).status(), 404, route);
  }
  for (const route of ['/work','/archive']) {
    await page.goto(origin + route);
    await page.waitForURL('**/works');
  }
  const sitemap = await context.request.get(origin + '/sitemap.xml');
  assert.equal(sitemap.status(), 200);
  assert.equal(((await sitemap.text()).match(/<url>/g) ?? []).length, 5);
  assert.equal((await context.request.get(origin + '/robots.txt')).status(), 200);
  assert.deepEqual(failures, []);
  await context.close();
  await writeFile('docs/phase-1/browser-checks.json', JSON.stringify({ checkedAt: new Date().toISOString(), origin, results, checkedMediaCount: media.size, checkedLinkCount: localLinks.size, pageErrors: failures }, null, 2) + '\n');
  console.log(`Passed ${results.length} page checks, ${media.size} media checks and ${localLinks.size} local link checks.`);
} finally {
  await browser.close();
}
