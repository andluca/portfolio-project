# Launch the site

## Overview
Ship v1.0.0: OG images per locale, metadata, sitemap and robots, a performance pass to hit the budget, and a final cross-browser pass.

## Spec
docs/specs/spec-portfolio-v1.md — §2.2 (metadata), §4 phase 10, §5 phase 10

## Depends on
010. OQ8 (custom domain) is optional and doesn't block launch.

## Mode
autonomous

## Acceptance
OG images per locale. Sitemap and robots. Lighthouse mobile on `/`: Accessibility ≥ 95, Performance ≥ 90. First-load JS on `/` ≤ 170 KB gzip (André, 2026-12-24; was 150). Released as v1.0.0.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.

## Log

### 2026-12-24 — Ready to go live

André: "yes, let's start the deploy work"; the script gate can move to 170 KB; his phone number on the public resume is fine; Campinas is right for the four stops after Unicamp; Symtropy's story ends with "e que me levou à engenharia de IA".

- **Preview pictures**: 22, one per page and language, made at build time. The scene draws them, so a new building brings its own. Silkscreen is in `assets/silkscreen` (OFL) because the picture's renderer reads font files, not the site's web fonts.
- **Sitemap, robots, Open Graph and Twitter tags** from the same page list and metadata.
- **404** in the site's look, for any address and for an unknown stop.
- **Lighthouse on a phone:** 100 in performance, accessibility, best practices and SEO on `/`, `/pt`, `/quick` and `/stops/unicamp`.
- Tests: page list, Open Graph fields; e2e: the sitemap lists every page and each has a 1200×630 picture, the 404 in both forms. The sheet handle's test measured the handle mid-bob once in WebKit; it checks where the handle ends up now.

**Refactor:** both kinds of page build their metadata in one function. `stopPath` is the one place that spells `/stops/…`.

### 2026-12-24 — Live, at andrelucas.dev

- André merged PR #11 and chose the address, `andrelucas.dev`: added to the Vercel project before the production build, so the shared pictures, the canonical links and the sitemap carry it. `www` redirects to it.
- Production checked: 22 pages and their pictures, in and out of a building, Lighthouse 100 on `/pt` and `/quick`.
- Both resumes carry GitHub and the site (each to its own language). Same files, same format, still two pages.
- Released as v1.0.0.
