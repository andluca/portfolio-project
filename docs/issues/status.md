# Status — Portfolio v1 (Pixel Horizon)

Last updated: 2026-12-23

## Issues
- [x] 001-bootstrap-project.md — completed
- [x] 002-model-content.md — completed
- [x] 003-build-quick-view.md — completed
- [x] 004-build-pixel-engine.md — completed (PR #6, merged)
- [x] 005-build-banner.md — completed (PR #7, merged)
- [x] 006-build-horizon-scene.md — completed (PR #7, merged)
- [x] 007-wire-horizon-walk.md — completed (PR #8, with 008)
- [x] 008-build-stop-dialog.md — completed (PR #8, with 007)
- [x] 009-add-fallbacks.md — completed (PR #9)
- [ ] 010-run-design-pass.md — in progress (hands-on): wordmark, day palette, hometown banner, career horizon, TCC stop, life on the horizon, avatar, fossils and sky, performance pass, slow-load walker, ETEC and Investyo, the TCC (building, card, page), the quick view in the banner palette done; Unicamp and Symtropy done; Advolve, ALL TAX, EvidenceOne and Doctor Assistant done; the projects' neighborhood done: every stop has its building
- [ ] 011-launch-site.md — pending (now also after 012)
- [ ] 012 building pages — started inside 010, stop by stop (André, 2026-12-23): the page structure, the shared interior and the transition are built with ETEC

## Summary
Total: 12 · Completed: 9 · In progress: 1 · Pending: 2 · Failed: 0

## Dependency graph
```
001 bootstrap
├── 002 content
│   ├── 003 quick view (v0.1.0) ─────────────┐
│   ├── 005 banner ◄── also 004              │
│   └── 006 horizon scene ◄── also 004       │
└── 004 pixel engine                         │
                                             │
005 + 006 ── 007 walk ── 008 dialog/HUD ── 009 fallbacks
                                             │
003 + 005 + 009 ── 010 design pass (hands-on) ── 011 launch (v1.0.0)
```

## Log
- 2026-11-17 — spec broken into 11 issues.
- 2026-11-17 — 001 planned: 4 test files, 12 steps.
- 2026-11-17 — 001 implemented. Tests: 13 unit (locale, tokens, metadata, PlaceholderPage) and 24 e2e (routes × lang/fonts × 3 browsers). Shipped: four routes with two locale root layouts, fonts, temporary tokens, CI, Stop hook (verified: passes clean, blocks a type error with exit 2, loop guard exits 0). Refactor: locale list and paths moved to content, otherLocale/pageMetadata extracted, self-referencing CSS vars renamed.
- 2026-11-17 — 001 completed. CI green on PR #2 after a lockfile regeneration: npm on Node 24 needed an optional `@emnapi/runtime` entry that npm on Node 25 had left out. Vercel project linked under andlucas-projects; production deploy at https://portfolio-project-kappa-peach.vercel.app; all four routes 200 with the correct lang. Deferred: Vercel↔GitHub connection, which needs André to install the Vercel GitHub App.
- 2026-11-17 — 002 planned: 3 test files, 8 steps. Canvas numbers missing from the spec (10+, 300%, 14 decisions) are left out of the drafts until André confirms them.
- 2026-11-17 — 002 completed. Tests: 45 unit (schema, monthIndex, profile, stat refs, chronological, formatWhen, walkStops, parity, free-text allowlist scan); e2e 24 unchanged. Shipped: Zod schemas, 11 stops, profile, all UI strings in EN + PT. Refactor: walk order moved to domain (`walkStops`), `monthIndex` replaced string date comparison, build-time `satisfies` + `assertStatRefs`. Review: lockfile regenerated on Node 24 (mise pin), vendor names removed from Advolve, Next stop rewritten as an invitation. Deferred to André: see Notes.
- 2026-11-17 — 003 planned: 4 test files + Lighthouse script, 7 steps. v0.1.0 release waits on André merging PRs #1–#3.
- 2026-11-17 — 003 implemented. Tests: 66 unit (+ quick domain, EmailCopy, QuickView per locale, ActionLink), 45 e2e (+ 1440/390, no-JS, copy). Lighthouse mobile: 100 in all four categories on both pages. Refactor: shared LocaleToggle, quiet clipboard failure with a status region, integer-scale strip. Not completed yet: the "Released as v0.1.0" gate needs PRs #1–#4 merged to main, then /release.
- 2026-11-18 — 004 planned (pair): 7 test files, 8 steps. Vertical leftover: the art extends upward, capped at 337 rows, and the ground stays at the bottom.
- 2026-12-21 — 003 merged (PRs #1–#4 on main since 2026-11-17); only the v0.1.0 release is left. 004 resumed on `feat/004-build-pixel-engine`: step 1 tests written (191, all red), implementation next.
- 2026-12-21 — 003 completed: released as v0.1.0. The tag is on the release commit `131743c`, which is merged into main together with PR #5 (TalkToStellar on the allowlist). Release gate on main: lint, typecheck, 66 unit, build, 45 e2e (Docker, 3 browsers). Production redeploy from main waits on a Vercel CLI login; production already serves the quick view from an earlier manual deploy.
- 2026-12-21 — Pair mode dropped (André): Claude implements 004 and 006 test-first, and André reviews each PR. Spec §2.5 and Decisions updated.
- 2026-12-21 — 004 implemented. Tests: 310 unit (+ pixelLayout incl. DPR 1/1.25/2/3 and zoom float noise, test scene, loop, surface, viewport, painter, PixelCanvas) and 84 e2e (+ 39 on `/engine-test`: canvas sizing, palette-only pixels, snapshots at 1×, 2×, 90% and 110% zoom in three browsers). Shipped: domain scaling, scene `DrawOp`, engine loop/surface/viewport/painter/mount, `PixelCanvas`, noindex `/engine-test`. Refactor: the surface split from its browser viewport (container measured, not `innerWidth`), `rect()` moved next to `DrawOp`, the store moved to 007. Review: no blank frame on resize, `watchResolution` extracted, 270–337 rule in spec and pixel-craft. CI green on PR #6; merge waits on André's review.
- 2026-12-21 — 004 merged (PR #6), after review: the `pixelLayout` tests now check rules over many viewports instead of derived numbers, and the snapshots stay.
- 2026-12-21 — /build of 005–009 started (André). PRs come in blocks: 005 + 006 (the world), 007 + 008 (the walk), 009 (fallbacks); each block branches off the previous one. Header Contact → `#contact` footer, built in 005 (André). Spec updated.
- 2026-12-21 — 005 planned: 9 test files, 8 steps. One world drawn by `drawWorld(layout, time, view)` with per-layer parallax; the banner is its opening view.
- 2026-12-21 — 005 completed. Tests: 452 unit (+ sprite, world incl. horizontal and vertical parallax per layer, scene cache, pt-hint, PtHint, LocaleToggle, SiteHeader, ContactFooter, Banner, skipped repaints) and 129 e2e (+ 45 banner: elements in EN and PT, Walk/Quick view/Contact, no-JS contact, PT hint flows, snapshots at 1×, 2× and phone in three browsers). Shipped: the banner over the dusk world (sky, ridge, skyline, hill with the sitting avatar, fireflies), a fixed header, the `#contact` footer, the once-only PT hint. Refactor: one world drawn as parallax layers by `drawWorld`, the painter's camera removed (each layer snaps its own offset), the engine skips repainting identical ops, `EmailCopy`/`ActionLink` shared, canvas stubs shared. Deferred: smooth-scroll and header margin to 007, reduced-motion fireflies to 009.
- 2026-12-21 — 006 planned: 6 test files, 7 steps. The world view gains a walker; buildings come from kind × emphasis via `buildingsLayer(placeStops(stops))`; a noindex building catalog for snapshots.
- 2026-12-21 — 006 completed. Tests: 613 unit (+ placeStops, nextAvatar, walk cycle and walker, buildings for every content stop and every kind × emphasis, catalog, walk line, the walk view, cache) and 144 e2e (+ 15 horizon: canvas sizing, horizon snapshots at 1× and 2×, building catalog at 1× and 2×, three browsers). Shipped: building families by kind and emphasis (lit and dark), clouds, the walk line, the walker sprite and state machine, the horizon section at the first stop, the noindex `/engine-test/buildings`. Refactor: `createWorld(buildings)` with plain building data from the server (stop content stays out of the browser bundle), an allocation-free frame cache where each animated layer owns its step, the walker snapped once per frame, the first stop moved to 760. Banner snapshots re-baselined (clouds). Deferred to 007: `data-state`, one stage for both canvases, smooth scroll vs ScrollTrigger, header scroll margin.
- 2026-12-21 — 007 planned on `feat/007-008-walk` (block 2, off PR #7): 5 test files, 5 steps. One sticky stage for banner and walk (CSS sticky pin, ScrollTrigger for progress and snap); every control scrolls the window, so scroll drives the walk.
- 2026-12-21 — 007 completed. Tests: 693 unit (+ walk domain incl. snapping, stepStop and settle; stageView; walk store; StopNav; Walk modes and reading order) and 177 e2e (+ 33 walk: pin holds and releases without a jump, scroll and dots in step, snapping, keys incl. rapid presses and ← on the banner, dot jump, building click through the stops between, banner button with focus, resize keeps the stop, nothing pinned below 1024px). Shipped: one sticky stage for banner and walk (CSS sticky, ScrollTrigger for progress and snap, GSAP loaded only in scroll mode), the camera drop and stand-up, scroll-driven walk with `data-state`, keys, dots, building clicks. Refactor: the adapter split into trigger, tween and keys; the pure `stepStop` and `settle`; a cached stage view; the store ignores sub-pixel jitter and refresh measurements. Horizon snapshots re-baselined (stage with dots). Deferred: per-stop snapshots to 008, static-mode `data-state` and focus to 009, GSAP weight to 011.
- 2026-12-21 — 008 planned: 6 test files, 6 steps. One text source (`stopView`) for dialog and list; the HUD is the counter and hint, the header already carrying the links.
- 2026-12-22 — 008 completed. Tests: 742 unit (+ stopView and stopCounter, `hasWalked`, StopDialog incl. keys and focus, Hud, StopList parity, Walk composition) and 258 e2e (+ dialog: expand and collapse by click and keys with focus, focus kept on a dot, walking away collapses, the hint, dialog vs list text incl. stats, Next actions and release into the footer, every stop at 1× and 2× in three browsers; the 007 horizon snapshots replaced). Shipped: the short and expanded stop dialog, the HUD counter and hint, the hidden HTML stop list, the Next stop as the contact invitation. Refactor: one text source and shared stop markup for dialog and list, `useExpandable` and `useScrollWalk`, the engine's `isOnStage`, a `data-walk="ready"` signal, a store catch-up after refreshes. Spec: the hint hides after the first walk between stops (André to confirm). Known: a rare Firefox flake on the banner Walk click (about 1 in 80 under load).
- 2026-12-22 — 009 planned on `feat/009-fallbacks` (block 3, off PR #8): 4 test files, 5 steps. One static layout (banner + vertical path, the world framed at each stop) for small screens, reduced motion and no JS; still frames under reduced motion; a global focus outline.
- 2026-12-22 — 009 completed. Tests: 745 unit (+ still frames with reduced motion, the path's art slot, the static layout) and 282 e2e (+ fallbacks: reduced motion without a pin and with still art, the 390px path, no JS, a focus ring on every dot and Tab stop, the path snapshot at 2×). Shipped: one static layout (banner + vertical path) for phones, reduced motion and no JS; still frames under reduced motion; a global focus outline. Known: the rare Firefox flake from 008 again (walk.spec, banner Walk button). /build stops here: 010 is the hands-on design pass.

## Notes
- Spec phase 7 (walk interaction) is split into 007 (movement: transition, pin, snap, controls) and 008 (HTML layer: dialog, HUD, HTML list, Next stop), so each is reviewable in one sitting. Issue numbers after 007 are one higher than spec phase numbers.
- /build stops at 010 (hands-on). Pair mode was dropped on 2026-12-21, so 004 and 006 run like any other issue.
- Vercel production: https://portfolio-project-kappa-peach.vercel.app (the `-andlucas-projects` alias sits behind Vercel Deployment Protection). Git integration is pending: André installs the Vercel GitHub App on andluca/portfolio-project, then `vercel git connect`. Until then, deploys are manual (`vercel deploy --prod`).
- `/engine-test` (from 004) is noindex and unlinked; keep it out of the sitemap in 011.
- Unmatched URLs (`/nope`, `/pt/nope`) get Next's default 404 without `lang` or fonts, because two root layouts need `global-not-found` (experimental). Handle in 011 launch.
- Local e2e: use `npm run test:e2e:docker` (WebKit can't run on Arch). Generate visual snapshots there too.
- For André (002): Advolve text no longer names Figma/GitHub/Slack. Add them to the allowlist if you want them back. Numbers left out of drafts until confirmed: Symtropy "10+ web apps", Advolve "300%", IlexInventory "14 design decisions". Research has no month (sorts as Jan 2026, before Doctor Assistant).
- Design pass (from 003): Research shows as a second "Unicamp" row in the timeline; the footer arrow wraps alone at 390px; PT "Prefere a versão completa?" is a draft.
- 003 ships with placeholder LinkedIn/GitHub URLs and resume PDFs until OQ10 is answered.
