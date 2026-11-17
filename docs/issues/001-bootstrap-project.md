# Bootstrap the project

## Overview
Scaffold the Next.js app with the full toolchain so every later issue lands on a working, tested, deployed base. Includes the four thin routes with the correct `lang`, self-hosted fonts, the tokens file, CI on PRs, the Vercel deploy, and a Claude Code `Stop` hook that runs typecheck and tests.

## Spec
docs/specs/spec-portfolio-v1.md — §2.1, §2.2, §2.3, §2.6, §5 phase 1

## Depends on
none. Linking the Vercel project needs André's account (one manual step).

## Mode
autonomous

## Acceptance
All four routes render with the correct `lang`. Fonts load self-hosted. CI runs on a PR. Vercel production URL is live.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.

## Context
- Empty app apart from docs and `.claude/`. Scaffolded with create-next-app 16.4.6 (React 19.3, Tailwind 4.3 via `@tailwindcss/turbopack`, ESLint flat config, `cacheComponents` + `partialPrefetching` on by default). Dependencies installed.
- Next 16.4 ships its own docs in `node_modules/next/dist/docs/`, and its AGENTS.md says to read them before using Next APIs. Relevant findings:
  - several root layouts are allowed (any layout with no layout above it);
  - navigating between them is a full page load, which is fine for a locale switch;
  - a 404 for unmatched URLs then needs `global-not-found` (experimental), which is out of scope here.
- The spec's routes (`/` = EN with no prefix, `/pt`) don't fit a `[lang]` root segment. So: `app/(en)/layout.tsx` and `app/pt/layout.tsx` are the two root layouts, each setting its own `<html lang>`. No middleware.
- Vercel CLI 65 is installed globally and logged out; André runs `vercel login`.

## Plan
### Tests first
- `src/domain/locale.test.ts`:
  - `htmlLang`: en → `en`, pt → `pt-BR`;
  - `localePath`: (en, `/`) → `/`, (en, `/quick`) → `/quick`, (pt, `/`) → `/pt`, (pt, `/quick`) → `/pt/quick`;
  - `alternates(path)`: returns the hreflang map for both locales plus `x-default` → EN.
- `src/domain/tokens.test.ts`: `toCssVars(tokens)` turns `{ ink: '#…' }` into `{ '--color-ink': '#…' }`, keeps every key, and adds nothing extra.
- `src/components/PlaceholderPage.test.tsx`: renders the locale's draft heading from content and a link to the other locale's same page.
- `tests/e2e/routes.spec.ts` (3 browsers), for each of `/`, `/quick`, `/pt`, `/pt/quick`:
  - 200, `html[lang]` correct, non-empty `<title>`, hreflang alternates present;
  - fonts: at least one `.woff2` served from the site's own origin, and zero requests to fonts.googleapis.com or fonts.gstatic.com.

### Steps
1. Tooling: add Vitest (jsdom, `@vitejs/plugin-react`, `vite-tsconfig-paths`, Testing Library, jest-dom), `vitest.config.mts`, `vitest.setup.ts`; add Playwright with `playwright.config.ts` (chromium, firefox, webkit; webServer builds and starts on port 3210, start only in CI). Scripts: `test`, `test:e2e`, `typecheck` (`next typegen && tsc --noEmit`). Test files are excluded from the Next build.
2. Domain locale (red → green → refactor): `src/domain/locale.ts`.
3. Tokens: `src/styles/tokens.ts` (temporary palette, placeholder values) and `toCssVars` in `src/domain/tokens.ts`, so CSS and later the canvas read one source.
4. Fonts: `src/styles/fonts.ts`, with Silkscreen and JetBrains Mono through `next/font/google` (self-hosted at build), exposed as `--font-pixel` and `--font-mono`; Tailwind `@theme` maps them in `globals.css`.
5. Content: `src/content/meta.ts` (draft title, description and placeholder heading, EN + PT).
6. Shared shell: `src/components/RootDocument.tsx` (html with lang, fonts, token vars, body), and `PlaceholderPage.tsx` (red → green → refactor).
7. Routes: `app/(en)/layout.tsx`, `app/(en)/page.tsx`, `app/(en)/quick/page.tsx`, `app/pt/layout.tsx`, `app/pt/page.tsx`, `app/pt/quick/page.tsx`. All thin; metadata via `generateMetadata`/`metadata` from content plus `alternates`.
8. E2E routes spec green in three browsers.
9. CI: `.github/workflows/ci.yml` runs `npm ci`, lint, typecheck, test, build, Playwright install with deps, and e2e on every PR and push to main.
10. Claude Code `Stop` hook: `.claude/hooks/stop-check.sh` runs typecheck + test, exits 2 with the output on failure (skips when `stop_hook_active` to avoid loops); registered in `.claude/settings.json`.
11. CLAUDE.md: one gotcha line about the bundled Next docs.
12. Vercel (after André's `vercel login`): `vercel link`, `vercel git connect` (production on main, previews on PRs), `vercel deploy --prod` for the first live URL.

## Files
Created:
- `vitest.config.mts`, `vitest.setup.ts`, `playwright.config.ts`
- `src/domain/locale.ts` (+ test), `src/domain/tokens.ts` (+ test)
- `src/styles/tokens.ts`, `src/styles/fonts.ts`
- `src/content/meta.ts`
- `src/components/RootDocument.tsx`, `src/components/PlaceholderPage.tsx` (+ test)
- the six route files
- `tests/e2e/routes.spec.ts`
- `.github/workflows/ci.yml`, `.claude/hooks/stop-check.sh`

Changed: `package.json`, `globals.css`, `.claude/settings.json`, `CLAUDE.md`, `.gitignore`, `CHANGELOG.md`, `docs/issues/status.md`.
Removed: scaffold `src/app/layout.tsx` and `page.tsx`.

## Done when
The issue's acceptance gate, plus:
- the Stop hook blocks a turn when typecheck or tests fail;
- the routes e2e passes in all three browsers locally and in CI.

## Refactor findings
- Locale domain: named the magic `"en"` as `DEFAULT_LOCALE`, since "unprefixed" is a rule about the default locale.
- Tokens: `styles/tokens.ts` imported a type from `domain/`, an upward import. Fixed with a plain `Record<string, string>`.
- PlaceholderPage:
  - the locale list moved to `content/locales.ts`, since content is the bottom layer and domain reads it;
  - route paths moved to `content/pages.ts`, as shared data later issues need;
  - "which locale is the other one" became the tested `otherLocale()`;
  - a comment explains the plain `<a>`.
- Metadata: added beyond the plan as a pure `pageMetadata()`. After review it returns a plain shape, so domain doesn't import Next types. `metadataBase` reads env, so it lives in `app/site.ts`.
- CSS vars: `@theme inline { --color-ink: var(--color-ink) }` and the font vars referred to themselves. Renamed to `--palette-*`, `--font-silkscreen` and `--font-jetbrains`.
- Environment: WebKit can't run natively on Arch. Added `test:e2e:docker` on the same Playwright image CI uses, which also keeps future visual snapshots consistent.
- Review fixes:
  - `lang`/`hrefLang` on the toggle link (WCAG 3.1.2);
  - removed the `as CSSProperties` cast through a typed `CssVars` and a CSSProperties augmentation;
  - tests read copy from content;
  - the e2e requires a `.woff2` and has no `!`;
  - the Stop hook never blocks without `jq`;
  - replaced `vite-tsconfig-paths` with Vite's native `resolve.tsconfigPaths`.
