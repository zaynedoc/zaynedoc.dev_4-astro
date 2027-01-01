# zaynedoc.dev — Astro migration

Phase 1 brings the portfolio's static content and original styling to Astro. The build includes `/`, `/roles`, `/works`, `/me`, `/works/opacity`, `/resume`, and a 404 page.

## Run the preview

Use Node 22.23.4 or newer. This phase was verified with Node 24.16.0 and npm 11.13.0.

```sh
npm ci
npm run build
npm run preview
```

Open http://localhost:4321. For development, use `npm run dev`.

Every portfolio page works with JavaScript disabled and ships no executable client JavaScript. Original typography, fixed gradient, content widths, metadata and social previews are included. Structured data is embedded as JSON-LD. The canonical domain remains `https://zaynedoc.dev`.

Use `npm run check:static` against the running production preview for browser validation. Use `npm run audit:static` for mobile Lighthouse measurements. Both commands use an installed Google Chrome. `PREVIEW_URL` overrides the default local address. [Phase 1 notes](docs/phase-1/README.md) describe the temporary static behavior and remaining work.

## Review checkpoints

Each phase is committed and pushed for review before work starts on the following phase.

| Phase | Deliverable | Status |
| --- | --- | --- |
| 0 | Astro foundation and Next.js baseline | Implemented |
| 1 | Static portfolio pages and original styling | Implemented |
| 2 | Essential interactions and navigation state | Pending |
| 3 | Media and delivery optimization | Pending |
| 4 | Motion with reduced-motion support | Pending |
| 5 | Music library | Pending |
| 6 | Wave game and server endpoint | Pending |
| 7 | Final validation and deployment | Pending |

The source is [zaynedoc.dev_4](https://github.com/zaynedoc/zaynedoc.dev_4). `/works/1118` and `/works/szg` are deferred. The current site continues serving production while this repository is reviewed.

## Reproduce the baseline

Install Google Chrome. Keep the source checkout beside this repository. In the source checkout, run `npm ci`, `npm run build`, then `npm run start -- --port 3404`. In this repository, run `npm run baseline`.

`BASELINE_SOURCE` and `BASELINE_URL` can override the source checkout and local server. This command overwrites baseline measurements and screenshots, so review its Git diff before committing refreshed results.

The capture script uses a new browser context for each page at desktop and mobile sizes. It records the initial load without interacting with games or submitting scores. It then runs one Lighthouse mobile audit per portfolio route. Network results and Lighthouse metrics use different throttling conditions and should be compared separately.

See [the baseline notes](docs/baseline/README.md), [results table](docs/baseline/results.md), [network measurements](docs/baseline/network.json), and [Lighthouse summary](docs/baseline/lighthouse-summary.json). Full Lighthouse HTML reports are generated locally under `docs/baseline/lighthouse/` and excluded from Git.

## Validation

`npm run build` runs Astro diagnostics and creates `dist/`. Browser checks cover all six portfolio routes at 1440 and 390 pixels with JavaScript enabled and disabled. They verify static rendering, native disclosures, media files, local links and anchors, redirect fallbacks, indexing files and the unavailable routes. The checks also reject executable scripts, hidden reading content, page overflow, video requests and Wave API calls.

Phase 1 uses still previews and defers interactive features. Compare [its performance results](docs/phase-1/performance.md) with those differences in mind. Future comparisons must use equivalent content, device settings and production builds. Lighthouse is a lab measurement. Real-user interaction latency requires field data after deployment.
