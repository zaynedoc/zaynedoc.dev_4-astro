# Next.js baseline

The source production build passed with Next.js 16.5.1 on Node 24.16.0. The source commit is `a400894644d3d3637167d75e6e3bb003dc9edf82` (Adjusted order of workflow items).

The build prerendered all portfolio pages. `/api/wave` runs on demand. Next.js reported an existing warning about a package lock outside the repository. Source files were unchanged by the baseline build.

## Capture conditions

The production server runs locally on port 3404. Desktop screenshots use 1440 × 1000 and mobile screenshots use 390 × 844 at device scale 1. Screenshots capture the document after initial entry animations finish. They do not scroll to activate below-the-fold fades or video playback, so lower content may remain hidden by the original reading fade behavior. Embedded PDF rendering depends on headless Chrome.

`network.json` contains cold-context, unthrottled initial-load timings and resource lists. Each capture waits 2.5 seconds after load. Values describe that observation window, including existing prefetch behavior, and exclude later interactions. Cross-origin transfers may be reported as zero by the browser. A 404 is expected for `/migration-missing-page`.

`lighthouse-summary.json` contains single-run mobile scores and metrics with Lighthouse's default simulated throttling. Full HTML reports are local artifacts. These measurements describe a local server, not the public site's CDN or visitor connections. Repeat comparable measurements after meaningful migration milestones. Real-user INP cannot be inferred from this audit.

## Source inventory

| Area | Migration consideration |
| --- | --- |
| Shared page fades | IntersectionObserver and CSS wrapped in React |
| Experience and projects | Native details elements with hash synchronization |
| Shared footer | Wave game currently imported with site navigation |
| Library | Approximately 640 KiB of uncompressed listening statistics JSON |
| Public media | Approximately 520 MiB of videos and 32 MiB of images |
| Deferred pages | Framer Motion and Three.js imports are confined to SZG |
| Server behavior | Wave leaderboard, redirects and response headers need explicit migration |

Asset directory sizes describe files on disk, not page transfer budgets. Do not copy the entire public directory into the new project without checking which routes use each asset.

## Initial dependency audit

The Phase 0 install reports five npm audit findings, including two high and three moderate findings, through Astro's SVGO dependency tree (`css-select`, `css-what` and `domutils`). No forced downgrade or dependency override was applied. The current preview uses no SVG processing and publishes static HTML and CSS. Recheck the dependency tree before adding media processing and before deployment.
