# Status — Portfolio v1 (Pixel Horizon)

Last updated: 2026-11-17

## Issues
- [ ] 001-bootstrap-project.md — in_progress
- [ ] 002-model-content.md — pending
- [ ] 003-build-quick-view.md — pending
- [ ] 004-build-pixel-engine.md — pending (pair)
- [ ] 005-build-banner.md — pending
- [ ] 006-build-horizon-scene.md — pending (pair)
- [ ] 007-wire-horizon-walk.md — pending
- [ ] 008-build-stop-dialog.md — pending
- [ ] 009-add-fallbacks.md — pending
- [ ] 010-run-design-pass.md — pending (hands-on)
- [ ] 011-launch-site.md — pending

## Summary
Total: 11 · Completed: 0 · In progress: 1 · Pending: 10 · Failed: 0

## Dependency graph
```
001 bootstrap
├── 002 content
│   ├── 003 quick view (v0.1.0) ─────────────┐
│   ├── 005 banner ◄── also 004              │
│   └── 006 horizon scene (pair) ◄── also 004│
└── 004 pixel engine (pair)                  │
                                             │
005 + 006 ── 007 walk ── 008 dialog/HUD ── 009 fallbacks
                                             │
003 + 005 + 009 ── 010 design pass (hands-on) ── 011 launch (v1.0.0)
```

## Log
- 2026-11-17 — spec broken into 11 issues.
- 2026-11-17 — 001 planned: 4 test files, 12 steps.
- 2026-11-17 — 001 implemented. Tests: 13 unit (locale, tokens, metadata, PlaceholderPage) and 24 e2e (routes × lang/fonts × 3 browsers). Shipped: four routes with two locale root layouts, fonts, temporary tokens, CI, Stop hook (verified: passes clean, blocks a type error with exit 2, loop guard exits 0). Refactor: locale list and paths moved to content, otherLocale/pageMetadata extracted, self-referencing CSS vars renamed. Waiting on CI and on the Vercel link (André's `vercel login`).

## Notes
- Spec phase 7 (walk interaction) is split into 007 (movement: transition, pin, snap, controls) and 008 (HTML layer: dialog, HUD, HTML list, Next stop), so each is reviewable in one sitting. Issue numbers after 007 are one higher than spec phase numbers.
- /build stops at 004 and 006 (pair) and 010 (hands-on).
- 001 needs André to link the Vercel project once.
- Unmatched URLs (`/nope`, `/pt/nope`) get Next's default 404 without `lang` or fonts, because two root layouts need `global-not-found` (experimental). Handle in 011 launch.
- Local e2e: use `npm run test:e2e:docker` (WebKit can't run on Arch). Generate visual snapshots there too.
- 003 ships with placeholder LinkedIn/GitHub URLs and resume PDFs until OQ10 is answered.
