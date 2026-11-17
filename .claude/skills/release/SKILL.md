---
name: release
description: Cut a version — move Unreleased changelog entries into a dated version and tag it.
argument-hint: "[version, e.g. 0.1.0]"
disable-model-invocation: true
---

Release version $ARGUMENTS.

Versioning: 0.x while the site is being built; 1.0.0 is the public launch (the link goes on the resume). Bump minor for a new milestone visible on the site, patch for fixes.

1. Confirm the working tree is clean, on main, and the full gate passes (lint, typecheck, test, test:e2e, build). Stop if anything fails.
2. In CHANGELOG.md, move everything under `## [Unreleased]` into `## [{version}] - {YYYY-MM-DD}`, leave an empty Unreleased section, and update the compare links at the bottom.
3. Bump `version` in package.json.
4. Commit `chore(release): v{version}` and create an annotated tag `v{version}`.
5. Ask André before pushing. Pushing main deploys to Vercel.
