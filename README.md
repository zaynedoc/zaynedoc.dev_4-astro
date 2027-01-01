# zaynedoc.dev — Astro migration

Phase 0 establishes the build and records the existing portfolio. The preview homepage is temporary. Portfolio content and visual fidelity are scheduled for Phase 1.

## Run the preview

Use Node 22.23.4 or newer. This phase was verified with Node 24.16.0 and npm 11.13.0.

```sh
npm ci
npm run build
npm run preview
```

Open http://localhost:4321. For development, use `npm run dev`.

The production build contains a static homepage and 404 page. Both work with JavaScript disabled. Preview pages request no indexing. The production domain, redirects, original typography, SEO and portfolio styling will be configured as content is migrated.

## Review checkpoints

Each phase is committed and pushed for review before work starts on the following phase.

| Phase | Deliverable | Status |
| --- | --- | --- |
| 0 | Astro foundation and Next.js baseline | Implemented |
| 1 | Static portfolio pages and original styling | Pending |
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

`npm run build` runs Astro diagnostics and creates `dist/`. The Phase 0 browser smoke check verifies HTTP 200 for `/`, HTTP 404 for an unavailable route, no script elements, and no horizontal overflow at 1440 and 390 pixels with JavaScript disabled.

The placeholder is not representative of the completed portfolio's performance. Future comparisons must use equivalent content, device settings and production builds. Lighthouse is a lab measurement. Real-user interaction latency requires field data after deployment.
