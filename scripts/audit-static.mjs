import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const origin = process.env.PREVIEW_URL ?? 'http://localhost:4321';
const baseline = JSON.parse(await readFile('docs/baseline/lighthouse-summary.json','utf8'));
const chrome = await launch({ chromeFlags: ['--headless=new', '--no-first-run'] });
const audits = [];
await mkdir('docs/phase-1', { recursive: true });
try {
  for (const route of ['/', '/roles', '/works', '/me', '/works/opacity', '/resume']) {
    const result = await lighthouse(origin + route, { port: chrome.port, logLevel:'error', onlyCategories:['performance','accessibility','best-practices','seo'] });
    if (!result || result.lhr.runtimeError) throw new Error(`Audit failed for ${route}`);
    const { lhr } = result;
    audits.push({ route, lighthouseVersion:lhr.lighthouseVersion, fetchTime:lhr.fetchTime, categories:Object.fromEntries(Object.entries(lhr.categories).map(([key,value])=>[key,value.score])), metrics:Object.fromEntries(['first-contentful-paint','largest-contentful-paint','cumulative-layout-shift','total-blocking-time','total-byte-weight'].map(key=>[key,lhr.audits[key].numericValue])), findings:Object.values(lhr.audits).filter(audit=>audit.score!==null && audit.score<1 && audit.scoreDisplayMode==='binary').map(audit=>({id:audit.id,title:audit.title})) });
    console.log(`Audited ${route}`);
  }
} finally { chrome.kill(); }
await writeFile('docs/phase-1/lighthouse.json', JSON.stringify({conditions:'Single mobile Lighthouse run per route against localhost production preview, default simulated throttling. Static still previews and deferred features differ from source. These are phase measurements, not a completed migration comparison.',audits},null,2)+'\n');
const rows = audits.map(audit=>{
  const before = baseline.audits.find(item=>item.route===audit.route);
  return `| ${audit.route} | ${Math.round(before.categories.performance*100)} | ${Math.round(audit.categories.performance*100)} | ${Math.round(before.metrics['largest-contentful-paint'].value)} | ${Math.round(audit.metrics['largest-contentful-paint'])} | ${Math.round(before.metrics['total-byte-weight'].value/1024)} | ${Math.round(audit.metrics['total-byte-weight']/1024)} |`;
}).join('\n');
await writeFile('docs/phase-1/performance.md', `# Phase 1 measurements\n\nSingle mobile Lighthouse runs against local production servers. The source includes motion and interactive features that are deferred in Phase 1. LCP is in milliseconds and transfers are in KiB. Lab results vary and do not measure real-user INP.\n\n| Route | Source score | Astro score | Source LCP | Astro LCP | Source transfer | Astro transfer |\n| --- | --- | --- | --- | --- | --- | --- |\n${rows}\n`);
