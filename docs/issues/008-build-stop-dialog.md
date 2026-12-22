# Build the stop dialog and HUD

## Overview
The HTML layer of the walk: the short and expanded dialog with focus management, the HUD (stop counter, control hint, Quick view, toggle, contact), the visually hidden HTML stop list, and the Next stop as a contact invitation that releases the pin into the footer. Second half of spec phase 7.

## Spec
docs/specs/spec-portfolio-v1.md — §3.2 (dialog, HUD, HTML parity), §3.3 (Next stop), §3.5 (contact), §5 phase 7

## Depends on
007

## Mode
autonomous

## Acceptance
From the phase 7 gate:
- The dialog expands and collapses by keyboard and click, with focus managed.
- The dialog and HTML list show identical text.
- The control hint disappears after the first input.

Also, from §3.3: arriving at Next shows the contact actions, and scrolling further releases the pin into the footer.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.

## Context
- 007 (same branch, block 2): the sticky stage on desktop.
  - The walk store exposes the current stop (−1 on the banner) to React through `useSyncExternalStore`.
  - `StopNav` dots appear once the walk begins.
  - Keys, dots and clicks scroll the page.
  - The stage is a labelled region, and it gets focus from the banner's Walk link.
- `ContactFooter` (005) shows the email with a copy button, LinkedIn and the resume. The fixed `SiteHeader` already carries Quick view, Contact and the language toggle on every screen, so the HUD adds only the counter and the hint.
- `ui.ts` has the `hud`, `dialog` and `next` strings in EN and PT. `formatWhen` and `stopLabel` live in `domain/stops`.

## Plan
### Structure
- **One text source:** `stopView(stop, locale)` (domain) gives each stop's name, dates, role, summary, details, tags and stats. The dialog and the HTML list both render from it, so their text can't drift. Next is named by `ui.next.title`. `stopCounter(n, total, locale)` fills the `STOP {n} / {total}` template with zero-padded numbers.
- **Dialog (`StopDialog`, in the stage):**
  - **short:** name, dates, role, summary and up to three stats (headline and number first);
  - **expanded:** opened by "more", Enter (when focus isn't on a control), ↑ or E. It adds the details and the tech tags, and focus moves into it;
  - **collapse:** Esc, ↓ or "less" collapse it, and focus returns to where it was. Walking to another stop collapses it too;
  - **keys:** ↓ only collapses when the dialog is expanded; otherwise it still scrolls the page;
  - **Next stop:** the dialog is the contact invitation, with the email and its copy button, LinkedIn and the resume. `ContactActions` is extracted from `ContactFooter` and shared.
- **HUD (`Hud`, in the stage):** the stop counter, which is a polite live region, so moving to a stop is announced once, not on every frame; and the control hint until the walker first moves from one stop to another. The store gains `hasWalked`, which notifies React once.
- **HTML parity (`StopList`, after the walk):** an ordered list of every stop, with a heading and each stop as an article with the same text as the dialog, plus the contact actions on Next. It's visually hidden in scroll mode and a visible list in the static sections (009 turns that into the vertical path). New strings: `stops.title` and `dialog.close`.

### Tests first
- `src/domain/stop-view.test.ts`:
  - `stopView` for a landmark (stats), a regular stop, a placeholder date and Next, in both locales;
  - `stopCounter` pads to two digits.
- `src/engine/walk-store.test.ts`: `hasWalked` stays false through the camera drop and at the first stop, turns true once the walk moves from one stop to another, and notifies once.
- `src/components/home/StopDialog.test.tsx`:
  - the short dialog shows name, dates, role, summary and stats, and no details;
  - "more" expands, moves focus into the expanded part and is marked expanded; "less" and Esc collapse and return focus;
  - ↑, E and Enter expand; ↓ collapses only when expanded;
  - a new stop collapses it;
  - Next shows the contact actions.
- `src/components/home/Hud.test.tsx`: the counter reads `STOP 01 / 11`, then `STOP 05 / 11`; the hint shows until the first walk, then never again.
- `src/components/home/StopList.test.tsx`: one item per stop in walk order, each with the same text as that stop's dialog, expanded (name, dates, role, summary, details, tags, stats).
- `tests/e2e/dialog.spec.ts`:
  - the dialog expands and collapses by keyboard and click, with focus managed;
  - walking away collapses it;
  - the hint disappears after the first move;
  - the dialog and the list show identical text;
  - Next shows the contact actions, and scrolling on releases into the footer;
  - snapshots of every stop at 1× and 2× (spec §2.6).

### Steps
1. `domain/stop-view.ts`.
2. The store's `hasWalked`.
3. `ContactActions` extracted from `ContactFooter`; `StopDialog`.
4. `Hud`.
5. `StopList`; `Walk` composes the dialog, HUD and list; `HomePage` passes the stop views and profile actions.
6. e2e, the per-stop snapshots, the full gate, review, docs.

## Files
- Created:
  - `src/domain/stop-view.ts`;
  - `src/components/{ContactActions}.tsx`;
  - `src/components/home/{StopDialog,Hud,StopList}.tsx`;
  - their tests;
  - `tests/e2e/dialog.spec.ts` and its snapshots.
- Changed:
  - `src/engine/walk-store.ts`;
  - `src/components/ContactFooter.tsx`;
  - `src/components/home/{Walk,HomePage}.tsx`;
  - `src/content/ui.ts`.

## Done when
The acceptance gate above passes, plus the per-stop snapshots in three browsers.
