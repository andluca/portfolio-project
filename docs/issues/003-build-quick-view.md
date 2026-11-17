# Build the quick view

## Overview
The 30-second version at `/quick` and `/pt/quick`: summary, stat tiles, resume/LinkedIn/GitHub/email actions, the timeline newest first, and the link back to the walk. It is the recruiter safety net and the first release, so it works fully without JS. Draft copy and placeholder styling.

## Spec
docs/specs/spec-portfolio-v1.md — §3.4, §3.5 (contact, no JS), §2.2, §5 phase 3

## Depends on
002. OQ10 (LinkedIn/GitHub URLs, resume PDFs) is open: use placeholders until André provides them.

## Mode
autonomous

## Acceptance
Every §3.4 element is present and working at 1440 and 390 widths (draft copy, placeholder styling). Works with JS disabled. Lighthouse mobile: Accessibility ≥ 95, Performance ≥ 95. Released as v0.1.0.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.

## Context
- From 002: `walkStops` and `formatWhen` in `domain/stops`; `profile` with `quickStats` refs and placeholder links (`isPlaceholder`); `ui.quick`, `ui.next` (copy/copied) and `ui.localeSwitch` in `content/ui`. From 001: `PAGE_PATHS`, `localePath`/`otherLocale`/`htmlLang`, `pageMetadata`, and `PlaceholderPage` (which `/quick` and `/pt/quick` use today).
- Canvas `Quick.dc.html` gives the layout: header (name mark, walk link, EN/PT), title, name, summary, 3 stat tiles, 4 actions, timeline, and a "walk the horizon" link.
- Decisions taken from the spec, without guessing:
  - **email** is plain text with a copy button (§3.5), and the button only appears once JS runs, so no-JS shows the text;
  - **the timeline** has every stop newest first, except `next`, which is an invitation (§3.3), not history;
  - **the pixel strip** is a static inline SVG placeholder (`aria-hidden`), because the engine arrives in 004;
  - **placeholder links** (LinkedIn, GitHub, resume, per OQ10) render as visibly disabled links with no `href`, so nothing points at a 404;
  - **the PT hint** belongs to the header built in 005.
- "Released as v0.1.0" needs PRs #1–#3 merged into main first (/release works on main). That step waits on André.

## Plan
### Tests first
- `src/domain/quick.test.ts`:
  - `resolveQuickStats(profile, stops, locale)`: returns value, label and org for each ref, in order;
  - `timeline(stops)`: newest first, without `next`, and doesn't mutate its input.
- `src/components/quick/EmailCopy.test.tsx`:
  - always shows the address as text;
  - the copy button writes the address to the clipboard (fake `navigator.clipboard`) and then says "Copied";
  - with no clipboard API, the button isn't rendered.
- `src/components/quick/QuickView.test.tsx`, per locale:
  - title, name and summary are present;
  - three stat tiles with the spec numbers;
  - the resume action points at the locale's PDF;
  - LinkedIn and GitHub are present (disabled while placeholders);
  - the email is shown;
  - timeline items are in newest-first order with formatted dates;
  - the walk link points at `/` or `/pt`;
  - the locale toggle points at the other locale's quick view.
- `tests/e2e/quick.spec.ts`:
  - at 1440 and 390 widths, every §3.4 element is visible with no horizontal scroll;
  - with JS disabled, every element except the copy button is present;
  - the copy button copies (clipboard stubbed in-page).
- Lighthouse mobile run (manual script `npm run lighthouse`) on `/quick` and `/pt/quick`: Accessibility ≥ 95, Performance ≥ 95.

### Steps
1. `src/domain/quick.ts`: `resolveQuickStats`, `timeline` (red → green → refactor).
2. `EmailCopy` client component (red → green → refactor).
3. `QuickView` and its parts (`StatTiles`, `QuickActions`, `Timeline`, `PixelStrip`, `LocaleToggle`) under `src/components/quick/`. Each stays under ~80 lines, and all copy comes from content.
4. Swap `/quick` and `/pt/quick` to `QuickView`.
5. e2e `quick.spec.ts`.
6. `scripts/lighthouse.mjs` + `npm run lighthouse`, using Playwright's chromium. Run and record the scores.
7. Full gate, review, changelog. /release v0.1.0 once André has merged the stack.

## Files
- Created:
  - `src/domain/quick.ts` (+ test);
  - `src/components/quick/{QuickView,StatTiles,QuickActions,EmailCopy,Timeline,PixelStrip,LocaleToggle}.tsx` (+ tests);
  - `tests/e2e/quick.spec.ts`, `scripts/lighthouse.mjs`.
- Changed: `src/app/(en)/quick/page.tsx`, `src/app/pt/quick/page.tsx`, `package.json`, `CHANGELOG.md`, `docs/issues/status.md`.

## Done when
The issue's acceptance gate (v0.1.0 waits for the merges), plus: the copy button never appears without JS.

## Refactor findings
- **Domain:** `resolveQuickStats` and `timeline` are pure and in `domain/quick`. `timeline` uses `toReversed()`, so it plainly never mutates its input. Missing refs are skipped, because `assertStatRefs` already guarantees them when content loads.
- **EmailCopy:**
  - a clipboard rejection fails quietly (the address stays visible);
  - "Copied" lives in a visible `role="status"` region instead of swapping the button label under focus;
  - "can copy" comes from `useSyncExternalStore`, so the server and first client render agree and no button appears without JS.
- **Duplication:** the locale toggle was in PlaceholderPage and QuickView. It's now `src/components/LocaleToggle.tsx` (a departure from the plan's `quick/` folder, since the header in 005 reuses it).
- **Added beyond the plan:**
  - `ActionLink` (real link vs. disabled placeholder);
  - `src/app/icon.svg`, a placeholder icon: Lighthouse best-practices flagged the `/favicon.ico` 404.
- **Review fixes:**
  - the pixel strip renders at integer scales only (288x36 / 384x48);
  - tests check all three stats, both ActionLink branches, every action's link, and exactly two walk links;
  - the timeline uses `aria-labelledby`;
  - separators are `aria-hidden`;
  - `subscribeNever` naming;
  - e2e locates the timeline by role;
  - PT draft "Prefere a versão completa?".
- **Lighthouse mobile:** `/quick` and `/pt/quick` score 100 in performance, accessibility, best practices and SEO.
