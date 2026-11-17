# Status — Portfolio v1 (Pixel Horizon)

Last updated: 2026-11-17

## Issues
- [ ] 001-bootstrap-project.md — pending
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
Total: 11 · Completed: 0 · In progress: 0 · Pending: 11 · Failed: 0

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

## Notes
- Spec phase 7 (walk interaction) is split into 007 (movement: transition, pin, snap, controls) and 008 (HTML layer: dialog, HUD, HTML list, Next stop), so each is reviewable in one sitting. Issue numbers after 007 are one higher than spec phase numbers.
- /build stops at 004 and 006 (pair) and 010 (hands-on).
- 001 needs André to link the Vercel project once.
- 003 ships with placeholder LinkedIn/GitHub URLs and resume PDFs until OQ10 is answered.
