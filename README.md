# zaynedoc.dev — Astro

An Astro migration of [zaynedoc.dev_4](https://github.com/zaynedoc/zaynedoc.dev_4), preserving its design tokens, typography, content and interactive features. Portfolio pages are prerendered. React islands retain the original carousels, media viewers, music library and Wave game. The homepage uses small native browser scripts for link fitting and email copying.

Use Node 24.x. The package engine, version file and GitHub workflow keep development and deployment on the same major version.

```sh
npm ci
npm run dev
```

For the production preview, run `npm run preview` and open http://localhost:4321. This builds the Node adapter and serves the result with compression and byte range support. `npm run build` produces the Vercel deployment under `.vercel/output/`. Both commands regenerate share cards and refresh the responsive image manifest before compiling. Existing image variants are reused when their source content is unchanged. Run `npm run images -- --force` after changing encoding settings or to regenerate all variants. No FFmpeg or Python installation is required for an ordinary build.

The routes are `/`, `/roles`, `/works`, `/me`, `/works/opacity`, `/resume`, `/library` and `/wave`. The existing 404 page, redirects, metadata, sitemap, manifest and indexing restrictions are retained. `/works/1118` and `/works/szg` remain deferred. Their historical timeline entries remain available. Reading fades and cross-page motion are deferred. Carousel controls, automatic cycling, media playback and gameplay remain functional.

| Command | Purpose |
| --- | --- |
| `npm run check` | Astro and TypeScript diagnostics |
| `npm test` | Wave physics, protection and API tests using a mock database |
| `npm run check:browser` | Desktop/mobile interaction checks against the running production preview |
| `npm run audit:performance` | Mobile Lighthouse measurements against the running production preview |
| `npm run covers` | Generate case-study Open Graph cards |
| `npm run images` | Generate responsive WebP previews and their manifest |
| `npm run data:listening` | Import listening statistics, refresh library cards and optimize new images |
| `npm run practice` | Build the standalone offline Wave practice file in `out/` |
| `npm run wave:backup` | Export scores from the linked Supabase project to an ignored local backup |

Browser checks and Lighthouse use Google Chrome by default. `BROWSER_CHANNEL=chromium` selects an installed Playwright Chromium for interaction checks. `PREVIEW_URL` overrides the local preview address. The GitHub Actions workflow builds both adapters and runs unit and browser checks.

`src/styles/tokens.css` and the component CSS preserve the original design system. `src/data/timeline.json` holds the ordered project and role entries. Rich descriptions are trusted repository-owned HTML. `src/data/site.ts` holds metadata and structured data. About-page albums derive from `src/data/albums.ts`, `album-settings.ts` and the generated listening statistics. The library initially receives album summaries and loads full track data from `/data/library.json` when an album or artist view needs it.

Images keep their original full-resolution files for viewers. Generated WebP files have content-based names and responsive sizes. The original display fonts are served as WOFF2. Videos retain their original paths and use H.264/AAC with MP4 fast start. Timeline videos attach their sources when the disclosure opens and release them when it closes. Other media loads as its component becomes visible. Full Geometry Dash clips load when opened. `scripts/optimize-videos.mjs` can regenerate the encoded videos from the sibling source checkout with FFmpeg.

The listening-data import needs `uv` and the WMPL Wrap logger. Set `WMPL_LOGGER_ROOT` and, when necessary, `WMPL_COVER_ART_ROOT`, as in the original workflow. The import preserves album settings and refreshes the library overview and social preview. The build uses committed snapshots and does not access the local music library or database.

Copy `.env.example` to `.env.local` and set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` for the leaderboard. Configure the same server-only values in Vercel. The existing Supabase migrations are retained under `supabase/migrations`. The existing project already has those migrations. Deployment does not reapply them. CLI backups and future migrations require linking the intended Supabase project first. Keep `.env.local`, CLI state and `.wave-backups/` out of Git.

Wave preserves replay validation, request limits, origin and body checks, duplicate detection, score caching, local best scores and both difficulties. Moving from the footer to Focus carries the selected difficulty once through session storage. A direct visit starts on Easy. Automated submission tests use a local mock database, and the connected leaderboard was checked with a read-only request.

See [the implementation and validation notes](docs/final/README.md), [performance measurements](docs/final/performance.md), and [browser results](docs/final/browser-checks.json). Phase 0 and Phase 1 documents are historical checkpoints. Local validation is complete. The supplied Vercel logs confirm a successful deployment. CLI-based inspection of the deployed project requires Vercel authentication.
