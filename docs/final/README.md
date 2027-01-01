# Migration review

The migration uses source commit `a400894644d3d3637167d75e6e3bb003dc9edf82`. The original Next.js checkout remains unchanged. All migration changes belong to `zaynedoc.dev_4-astro`.

The portfolio retains the original design tokens, font families, fixed gradient, content widths, navigation and copy. The homepage's single-row link fitting and copy control are restored. Timeline hash links open the right entry, internal navigation remembers the return anchor, and browser Back reopens it. Native disclosures retain keyboard operation.

The about page uses the original carousel and media-viewer components, including arrow controls, keyboard selection, swipe handling, album statistics, car photos and Geometry Dash previews and clips. Opacity retains its full content, nested section navigation with visibility highlighting, image viewers, video expansion, playback controls and workflow loops. Reading fades and cross-page transitions remain deferred under the user's latest instruction. Automatic carousels and functional media behavior are retained.

The library retains its original overview, time windows, listening rankings, favorites, search, cover/list views, album and artist navigation, track sorting, column resizing and reordering, share menu, help, mobile navigation and direct hash links. Full track data loads separately after an album or artist is requested. The original import scripts now write to `src/data` and regenerate optimized images. Listening snapshots were preserved during migration.

Wave retains its original drawing and physics, Easy and Hard modes, keyboard/pointer/touch controls, pause/retry, local best scores, footer expansion and Focus navigation. `/api/wave` uses the original server validation and Supabase RPCs behind an Astro endpoint. The existing database schema and migrations remain intact. No migration or real score submission was made during validation.

Performance work includes prerendered pages, selective hydration, responsive WebP previews, WOFF2 display fonts, deferred video sources, optimized MP4 files with fast start, hashed image caching and separate library track data. The local production server compresses text assets and supports video byte ranges. Hosted delivery and caching await deployment verification.

## Validation evidence

- `npm run build` passes Astro diagnostics and generates the Vercel deployment. `node scripts/build-local.mjs` also passes for the local Node preview.
- All 23 Wave/API tests pass. The API test uses a local mock database to exercise reads, valid submissions, invalid scores, duplicate responses and cache refreshes.
- Browser checks pass at 390 and 1440 pixels, covering all routes, copy feedback, responsive fitting, timeline anchors and Back, carousel selection, album statistics, viewers, library tracks and artist views, column controls, Wave difficulty/Focus, leaderboard display and pause controls.
- Static reading is checked with JavaScript disabled. No browser page errors were recorded.
- A connected leaderboard GET returned HTTP 200. Live submissions were not sent. Database SQL tests are retained for a separate test project and were not executed against production.
- The local server returns gzip for HTML, HTTP 308 for `/work`, noindex headers for the resume PDF, and HTTP 206 for an MP4 byte range.
- A scan of the Vercel public output found no Supabase server credential.
- Review screenshots are under `screenshots/`. Mobile Lighthouse results and measurement conditions are in `performance.md` and `lighthouse.json`.

## Remaining limits

`/works/1118` and `/works/szg` remain deferred, including their engines and dedicated assets. Legacy aliases point to their historical timeline entries. Decorative reading fades remain deferred.

The original robots rule that blocks `/works/opacity` is retained, alongside its existing indexable metadata and sitemap entry. Its indexing behavior should be decided before launch. The resume uses the original embedded PDF approach, whose layout behavior varies by browser.

The dependency audit reports 11 transitive findings, with eight moderate and three high findings, through Astro's SVG tooling and Vercel build dependencies. The compatible `path-to-regexp` 6.3.0 override resolves the affected older parser in Vercel routing tools. The remaining findings require upstream changes or major dependency overrides. No forced downgrade or incompatible override was applied. Recheck before deployment.

The supplied Vercel logs confirm a successful deployment of commit `d2ad847`. The local Vercel CLI remains signed out, so CLI inspection and deployed-header verification require authentication. The deployment follow-up pins Node to 24.x, explicitly approves the installed esbuild 0.28.2 install script for npm versions that require it, and reuses unchanged image variants during builds. Existing SEO restrictions remain unchanged.
