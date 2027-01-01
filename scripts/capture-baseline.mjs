import { chromium } from 'playwright';
import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import { mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

// Run against `next start` on the source checkout, never `next dev`.
const origin = process.env.BASELINE_URL ?? 'http://localhost:3404';
const source = resolve(process.env.BASELINE_SOURCE ?? '../zaynedoc.dev_4');
const destination = resolve('docs/baseline');
const sourceCommit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: source, encoding: 'utf8' }).trim();
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const routes = ['/', '/roles', '/works', '/me', '/works/opacity', '/resume', '/library', '/wave', '/migration-missing-page'];
const measurements = [];
await mkdir(`${destination}/screenshots`, { recursive: true });

try {
  for (const [device, viewport] of Object.entries({ desktop: { width: 1440, height: 1000 }, mobile: { width: 390, height: 844 } })) {
    for (const route of routes) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile: device === 'mobile', hasTouch: device === 'mobile' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const response = await page.goto(`${origin}${route}`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      // Let the existing entry fades finish without scrolling or starting videos.
      await page.waitForTimeout(2500);
      const metrics = await page.evaluate(() => {
        const resources = performance.getEntriesByType('resource');
        const navigation = performance.getEntriesByType('navigation')[0];
        return {
          title: document.title,
          htmlTransferBytes: navigation.transferSize,
          resourceTransferBytes: resources.reduce((sum, entry) => sum + entry.transferSize, 0),
          scriptTransferBytes: resources.filter(entry => entry.initiatorType === 'script').reduce((sum, entry) => sum + entry.transferSize, 0),
          resourceRequests: resources.length,
          domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
          loadMs: Math.round(navigation.loadEventEnd),
          firstContentfulPaintMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
          resources: resources.map(entry => ({ url: entry.name.replace(location.origin, ''), type: entry.initiatorType, transferBytes: entry.transferSize })),
        };
      });
      const slug = route === '/' ? 'home' : route.slice(1).replaceAll('/', '-');
      await page.screenshot({ path: `${destination}/screenshots/${slug}-${device}.png`, fullPage: true, animations: 'disabled' });
      measurements.push({ route, device, viewport, status: response.status(), errors, ...metrics });
      console.log(`Captured ${device} ${route}`);
      await context.close();
    }
  }
} finally {
  await browser.close();
}

await writeFile(`${destination}/network.json`, JSON.stringify({ sourceCommit, capturedAt: new Date().toISOString(), origin, conditions: 'Local production server, cold browser contexts, no network/CPU throttling, 2.5 second observation after load. Transfer sizes include HTTP overhead and may be zero for cross-origin resources without Timing-Allow-Origin. No user interactions or scrolling before measurement.', measurements }, null, 2) + '\n');

await mkdir(`${destination}/lighthouse`, { recursive: true });
const chrome = await launch({ chromeFlags: ['--headless=new', '--no-first-run'] });
const audits = [];
try {
  for (const route of ['/', '/roles', '/works', '/me', '/works/opacity', '/resume', '/library']) {
    const result = await lighthouse(`${origin}${route}`, {
      port: chrome.port, output: 'html', logLevel: 'error',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    });
    if (!result || result.lhr.runtimeError) throw new Error(`Lighthouse failed for ${route}: ${result?.lhr.runtimeError?.message}`);
    const { lhr } = result;
    const slug = route === '/' ? 'home' : route.slice(1).replaceAll('/', '-');
    await writeFile(`${destination}/lighthouse/${slug}.html`, result.report);
    audits.push({ route, lighthouseVersion: lhr.lighthouseVersion, fetchTime: lhr.fetchTime, warnings: lhr.runWarnings, categories: Object.fromEntries(Object.entries(lhr.categories).map(([key, value]) => [key, value.score])), metrics: Object.fromEntries(['first-contentful-paint', 'largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'speed-index', 'total-byte-weight'].map(key => [key, { value: lhr.audits[key]?.numericValue, unit: lhr.audits[key]?.numericUnit }])), opportunities: Object.values(lhr.audits).filter(audit => audit.score !== null && audit.score < 1 && audit.details?.type === 'opportunity').map(audit => ({ id: audit.id, title: audit.title, savingsMs: audit.details.overallSavingsMs })) });
    console.log(`Audited ${route}`);
  }
} finally {
  chrome.kill();
}
await writeFile(`${destination}/lighthouse-summary.json`, JSON.stringify({ sourceCommit, conditions: 'Single Lighthouse mobile run per route, default simulated mobile throttling. Local production server. Lab results are variable and do not measure real-user INP.', audits }, null, 2) + '\n');
const rows = audits.map(audit => `| ${audit.route} | ${Math.round(audit.categories.performance * 100)} | ${Math.round(audit.categories.accessibility * 100)} | ${Math.round(audit.metrics['largest-contentful-paint'].value)} | ${audit.metrics['cumulative-layout-shift'].value.toFixed(3)} | ${Math.round(audit.metrics['total-blocking-time'].value)} |`).join('\n');
await writeFile(`${destination}/results.md`, `# Baseline results\n\nSingle Lighthouse mobile run per route against the Next.js production build on localhost. LCP and TBT are milliseconds. Scores and timings vary between runs. See README.md for conditions and limitations.\n\n| Route | Performance | Accessibility | LCP (ms) | CLS | TBT (ms) |\n| --- | --- | --- | --- | --- | --- |\n${rows}\n`);
