# Model the content

## Overview
Define the Zod schemas and the typed EN/PT content: `stops.ts`, `profile.ts` and UI strings, with the draft bodies moved from the design canvas. The tests make disclosure, translation parity and chronological order impossible to break silently.

## Spec
docs/specs/spec-portfolio-v1.md — §2.3, §2.6, §3.3, §5 phase 2

## Depends on
001. Unknown dates (ETEC, LenePresentes, IlexInventory) use explicit placeholder dates; not blocking.

## Mode
autonomous

## Acceptance
Schemas validate. EN/PT parity test passes. Allowlist test passes. Chronological-order test passes. Every stop has a kind and an emphasis.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.

## Context
- From 001: `src/content/locales.ts` (LOCALES, DEFAULT_LOCALE), `pages.ts` (PAGE_PATHS), and `meta.ts` (page titles, descriptions and headings, plus `localeSwitchLabel`). Also `domain/locale.ts` and `domain/metadata.ts`.
- Draft stop bodies come from the design canvas (`Journey.dc.html`). Changes made while moving them, per the portfolio-domain skill:
  - **Numbers not in the spec are left out.** Symtropy's "10+ web apps", Advolve's "300%" and IlexInventory's "14 recorded design decisions" come out until André confirms them in the design pass. The ≃960 / 93% / v4 / 22→0 / 1.1M / −50% stats stay as the spec lists them. "100k+ documents" stays, because the skill states it as framing.
  - **The canvas's "Workshop" stop is split** into LenePresentes and IlexInventory (spec §3.3 decision), and ETEC is added.
- Unknown dates use explicit placeholders, flagged `datePlaceholder: true` and shown as "[dates]":
  - ETEC 2020–2022, so it lands before Unicamp;
  - LenePresentes 2026-07 and IlexInventory 2026-08, the spec table's best-known position.
- The spec gives Next no emphasis ("—"), but the gate requires one on every stop. Next gets `regular`, which the scene ignores for kind `next` (no building).

## Plan
### Tests first
- `src/content/schema.test.ts`:
  - a valid stop parses;
  - rejected:
    - a bad date format;
    - `end` before `start`;
    - stats on a non-landmark;
    - more than three stats;
    - a localized field missing PT;
    - an empty EN or PT string.
- `src/domain/stops.test.ts`:
  - `chronological()`:
    - sorts by start;
    - a year-only date sorts as January;
    - is stable for ties;
    - doesn't mutate its input;
  - `formatWhen(stop, locale)`:
    - "Mar 2023 – 2027" and "mar 2023 – 2027";
    - "now"/"atual";
    - Next shows "2027 →";
    - a placeholder shows "[dates]".
- `src/content/content.test.ts` (the gate):
  - every content module parses;
  - every stop has a kind and an emphasis;
  - ids are unique;
  - EN/PT parity: every localized field in stops and profile, and the UI string keys deep-equal between locales;
  - allowlist: every `org` in stops is on `ALLOWLIST`;
  - chronological: the exported `stops` is already in start order, ETEC first, Next last.

### Steps
1. Add `zod`.
2. `src/content/schema.ts`: `Localized`, `YearMonth` (`YYYY` or `YYYY-MM`), `Stat`, `Stop` (id, org?, kind, emphasis, start, end?, datePlaceholder?, role, summary, details, tags, stats?), `Profile`, with refinements (red → green → refactor).
3. `src/domain/stops.ts`: `chronological`, `formatWhen` (red → green → refactor).
4. `src/content/allowlist.ts`, mirroring the portfolio-domain skill.
5. `src/content/stops.ts`: 11 stops, EN + PT draft copy, exported as `chronological(StopsSchema.parse(raw))`, so the build fails on bad content.
6. `src/content/profile.ts`: name, role line, quick summary, email, quick-view stats referencing stop stats, links. LinkedIn, GitHub and resume are placeholders (OQ10).
7. `src/content/ui.ts`: every UI string the spec names (banner buttons, scroll hint, HUD counter template, control hint, dialog more/less, copy/copied, contact, timeline, walk link, PT hint, locale switch labels). The PT type is derived from EN, so parity is enforced by the compiler too. `localeSwitchLabel` moves here from `meta.ts` (001 review note).
8. `src/content/content.test.ts` green; full gate.

## Files
- Created:
  - `src/content/schema.ts` (+ test), `allowlist.ts`, `stops.ts`, `profile.ts`, `ui.ts`, `content.test.ts`;
  - `src/domain/stops.ts` (+ test).
- Changed: `src/content/meta.ts`, `src/components/PlaceholderPage.tsx` (+ test), `package.json`, `CHANGELOG.md`, `docs/issues/status.md`.

## Done when
The issue's acceptance gate, plus: the build fails if any content entry is invalid.

## Refactor findings
- **Schema:** string date comparison rejected a valid year-only end (`2024-08` → `2024`). Replaced with `monthIndex(date, "start" | "end")`. It lives in content because the schema needs it; domain reads it, so there's no cycle.
- **`formatWhen`:** month names come from `ui.ts`, not `Intl`, so server and browsers render identical text. "No end" now means "→" only for the Next stop; other stops show a single date.
- **Layer bug in the plan:** `content/stops.ts` imported `chronological` from domain, an upward import. Content now exports the validated `stopEntries`, and `domain/stops.walkStops` is the one walk order components read. Its test asserts the exact walk, replacing a test that sorted and then checked the sort.
- **Build-time safety:**
  - raw stops use `satisfies z.input<typeof StopsSchema>`, so a structural error fails the typecheck and the build (verified with a bad kind);
  - `assertStatRefs` throws at import for a broken quick-view stat.
- **Review fixes:**
  - The lockfile was regenerated on Node 24 (zod on Node 25's npm had dropped `@emnapi/runtime` again). Node 24 is pinned with `mise.toml`, plus a CLAUDE.md gotcha.
  - **Disclosure:**
    - Advolve no longer names Figma, GitHub or Slack ("third-party APIs");
    - the allowlist test now scans every proper noun in all text and tags against `ALLOWLIST` + `GLOSSARY` (verified: "Figma" fails it).
  - **Next stop:** `details` is now an invitation instead of a `[YOUR STATUS]` placeholder (spec §3.3, §6).
  - **Smaller fixes:**
    - stat values are localized (`1,1M` in PT);
    - booleans renamed `isDatePlaceholder` and `isPlaceholder`;
    - decorative glyphs moved out of button labels;
    - added ProfileSchema, `.strict()` and `assertStatRefs` tests;
    - a type guard replaces an `as` in tests;
    - zod pinned; `QUICK_STAT_COUNT` named;
    - PT wording: "cuido da confiabilidade".
