# Portfolio — André Lucas (Pixel Horizon)

Personal portfolio: a pixel-art banner, then a scroll-driven horizon where an avatar walks André's career, plus a 30-second quick view. Bilingual EN/PT.

# Source of truth
- Spec: docs/specs/spec-portfolio-v1.md. If a task needs something the spec doesn't cover, raise it with André and update the spec before coding.
- Progress: docs/issues/status.md
- History: CHANGELOG.md (Keep a Changelog). Each completed issue adds a user-facing line under [Unreleased].
- Workflow: /spec → /break → /plan → /execute (or /run, /build), then /release for deployable milestones.

# Commands
- Dev: npm run dev
- Unit/component tests: npm run test (one file: npx vitest run path/to/file.test.ts)
- E2E (chromium, firefox, webkit): npm run test:e2e:docker (same Playwright image as CI; WebKit can't run natively on Arch). npm run test:e2e runs on the host.
- Typecheck: npm run typecheck
- Lint: npm run lint

# Conventions
- Code is written test-first with the tdd skill. The refactor step is where the structure gets decided, so each one leaves written findings.
- Text is always HTML, never painted on the canvas, so it stays accessible, translatable and indexable. The one exception is a building's real sign (spec §3.6).
- Every user-facing string lives in src/content/ with both EN and PT; components never hardcode copy.
- Anything about André's career goes through the portfolio-domain skill first: disclosure follows an allowlist, and getting it wrong is the costliest mistake in this repo.
- Colors, art and motion feel are decided hands-on with André. Propose options; don't finalize them alone.
- A project is one entry in src/content/projects.ts; the neighborhood builds itself. Follow docs/adding-a-project.md.
- A stop's building is only its design and its copy; the mechanism is shared. Follow docs/adding-a-building.md. A building gets no tests of its own, and art or copy changes don't call for a browser suite run.

# Gotchas
- CI runs Node 24 (.nvmrc, mise.toml). Change dependencies with `mise exec -- npm install ...`: a lockfile written by Node 25's npm drops optional entries and breaks `npm ci` in CI.
- Next.js 16.4 differs from older versions you may know. Before using a Next API, read its guide in node_modules/next/dist/docs/ (see AGENTS.md).
- gh CLI's active account is andlucaUni, but this repo belongs to andluca. Run gh as `GH_TOKEN=$(gh auth token --user andluca) gh ...` and don't switch the active account. Git push already uses the andluca token via repo-local credential config.
