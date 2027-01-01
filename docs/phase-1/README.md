# Phase 1 review

The static portfolio migration is ready for review at http://localhost:4321 after `npm run build` and `npm run preview`. This phase was migrated from source commit `a400894644d3d3637167d75e6e3bb003dc9edf82`.

## Included

- Original copy and ordering for the homepage, experience, projects, about page, and complete Opacity case study.
- Original design tokens, variable and display fonts, responsive spacing, fixed gradient, timeline styling, footer navigation and PDF resume.
- Static HTML disclosures for projects and roles. Enter or Space opens the focused summary without JavaScript.
- Scrollable photo and album strips. Native links open the full images. Project demos, Geometry Dash clips and workflow loops use still previews.
- Canonical URLs, Open Graph and Twitter metadata, JSON-LD, favicon, manifest, sitemap and existing robots rules.
- Static redirect fallbacks for `/work` and `/archive`. Vercel configuration specifies permanent redirects and resume noindex response headers for deployment.

## Deliberate differences for this review

Homepage links wrap to fit smaller screens. Measured single-row fitting and the email copy button return in Phase 2. Email currently uses an ordinary mailto link.

Hash links reach the corresponding timeline entry. Automatically opening a linked disclosure and remembering an entry on Back are Phase 2 work. Carousels currently scroll horizontally with native links. The album statistics beneath the strip describe the first album. Selection-based statistics return with carousel interactions.

There is no autoplay, video download, media modal, scroll animation, section highlighting or footer game. Still previews use existing images or frames extracted from the source videos. The originals are retained in the Next.js repository for the appropriate later phase.

The library links open `https://zaynedoc.dev/library` until Phase 5. `/library` and `/wave` remain absent locally. 1118 and SZG retain their historical timeline descriptions without internal launch links or dedicated assets. Legacy deployment redirects to those projects point to their `/works` anchors.

The existing robots disallow rule for `/works/opacity` is retained even though its page metadata and sitemap are indexable, matching the source configuration. This indexing decision can be revisited before launch.

Responsive image generation and additional asset optimization belong to Phase 3. This phase copies only the assets used by the static portfolio and generates compressed still previews for project videos. Gallery cards use WebP previews up to 480 pixels wide, with original images available through links. These previews correct the initial static migration's photo download regression. Regenerate them with `node scripts/generate-gallery-previews.mjs` when gallery sources change. FFmpeg is needed only to regenerate the committed previews, and is unnecessary for ordinary builds. Public assets are approximately 29 MiB on disk, compared with roughly 685 MiB in the source. These totals do not describe initial downloads.

## Content maintenance

`src/data/timeline.json` contains ordered projects, pages, experience and extracurricular roles. Descriptions are strings or trusted, repository-owned HTML for rich lists. Edit the JSON directly during the migration. No React runtime or source checkout is required to build this repository.

`src/data/albums.json` is a snapshot of the source's computed album presentation, including listen counts and favorite tracks. The source import pipeline will be migrated with the library in Phase 5. `src/data/media.ts` lists the car photos and Geometry Dash stills. `src/data/site.ts` contains page metadata and structured data.

## Verification

The production build passes Astro diagnostics. [Browser results](browser-checks.json) record desktop and mobile checks with JavaScript enabled and disabled, static media and anchor checks, native disclosure operation and absence of video/game requests. Review screenshots are under `screenshots/`. Screenshots eagerly load images only for capturing the full document. Production retains lazy loading. Fixed backgrounds in full-page browser screenshots are painted at the initial viewport height, so use a scrolling preview to review the gradient below the first screen.

[Performance measurements](performance.md) use the same local mobile Lighthouse settings as the source baseline. Motion, videos and client interactions are deferred, so these results describe the static milestone. They do not predict the final migration or public network conditions. Vercel headers and HTTP redirects are configured, but hosted behavior awaits deployment in Phase 7.

The five dependency audit findings from Phase 0 remain documented in `docs/baseline/README.md`. No deployment or production domain switch was performed.
