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
- **HTML parity (`StopList`, after the walk):** an ordered list of every stop, with a heading and each stop as an article with the same text as the dialog, and at Next its invitation in words (the contact footer right after it carries the actions). It's visually hidden in scroll mode and a visible list in the static sections (009 turns that into the vertical path). New string: `stops.title`.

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
  - `src/components/home/{StopDialog,StopText,Hud,StopList}.tsx`;
  - `src/components/home/{useExpandable,useScrollWalk}.ts`;
  - their tests;
  - `tests/e2e/dialog.spec.ts` and its snapshots.
- Changed:
  - `src/engine/{walk-store,scroll-walk}.ts`;
  - `src/components/ContactFooter.tsx`;
  - `src/components/home/{Walk,HomePage}.tsx`;
  - `src/content/ui.ts`.

## Done when
The acceptance gate above passes, plus the per-stop snapshots in three browsers.

## Refactor findings
- **Step 1, `stopView`:** one function turns a stop into what it says in a locale. The dialog and the list read only from it, so neither touches content or Zod, and the stop content stays on the server: `walkStopsFor(locale)` builds the views there and passes plain data down.
- **Step 2, `hasWalked`:** the store notifies React once, when the stop first changes between two stops (≥ 0). The camera drop and arriving at the first stop don't count, so the hint is still up when the visitor first lands.
- **Step 3, `ContactActions`:** the footer's email, LinkedIn and resume, extracted so the Next dialog shows the same three. `contactFor(profile, locale)` hands client components plain data.
- **Step 4, `Hud`:** only the counter and the hint; the fixed header already carries Quick view, Contact and the language toggle. It doesn't catch the pointer, so a click on a building under it still walks there.
- **Step 5, `StopList` and `Walk`:** the list renders after the track in scroll mode (`sr-only`) and after `#horizon` in the static sections. The stage holds `CurrentDialog`, the only part that re-renders, once per stop.
- **e2e stability:**
  - the track gets `data-walk="ready"` once the walk has attached; tests wait for it, not for a timeout. Without it, a key press could land before GSAP loaded;
  - **refresh catch-up** (`scroll-walk.ts`): updates are skipped while ScrollTrigger refreshes (007), and that can include a tween's last one, which left the store a step behind the page. After each refresh the store reads the scroll once more, unless a resize is under way (that restores the walk's place itself). It's covered by the e2e suite passing repeatedly, not by a test of its own: reproducing a tween ending inside a refresh isn't deterministic.
- **Review fixes (code-review-partner):**
  - **critical:**
    - the hidden list held the contact actions, so "Copy email" was an invisible tab stop beside the walk. The list now holds no control at all: at Next it shows the invitation in words, and the footer that follows carries the actions, in both modes (unit test: nothing focusable in it);
    - collapsing took focus back even when the visitor had moved it, so jumping with a dot from an expanded dialog pulled focus off the dot. Focus now returns only if it fell out of the page with the details or is still inside the dialog (unit and e2e);
    - `StopDialog` (90 lines) split: the expand, keys and focus logic is `useExpandable`, with the key rules in a pure `keyAction`. The dialog and the list share `StopSummary` and `StopDetails`, so their text matches by construction;
    - `ScrollStage` (84 lines) split: loading and attaching the walk is `useScrollWalk`, and the avatar state is `useAvatarState`.
  - **warnings:**
    - the HUD's live region is mounted from the start, empty on the banner, so arriving at the first stop is announced;
    - "is the walk on screen" has one definition, the engine's `isOnStage`, used by its keys and by the dialog's;
    - ↑ on an expanded dialog is held, so it no longer scrolls the walk back a step and snaps forward again;
    - the stats are a list named "Numbers" (the unused `dialog.stats` string), like the tags; the e2e parity test now compares them too;
    - new tests: Walk composes the visible list (static), the hidden list (scroll) and the dialog once the walk starts; Enter on a button doesn't expand; ↑, E and Enter do nothing at Next;
    - the control hint hides after the first walk between stops, not after any input. That's what it teaches, so the spec line now says so (André to confirm in review).
  - **notes taken:** the redundant Next guard and an always-true condition are gone; `data-walk` is removed on teardown; the e2e reads the email from `profile`; tests no longer find focus through `parentElement` or use `as`.
- **Snapshots:** every stop at 1× and 2×, in three browsers (66), at 1280×720, waiting for the walker to arrive and then idle. They replace the 007 horizon snapshots, which showed the first stop only. The review's split changed no pixel.
- **Known flake:** in Firefox under repeated load, about 1 in 80 runs, the banner's Walk click doesn't reach the first stop (the current dot never appears). It passes on retry, and CI retries once. The cause isn't found yet; it stays an open item, not a fix.
- **Deferred:**
  - the Next dialog's heading ("Let's talk") and its dot's name ("the rest of the horizon") differ, which is copy, for 010;
  - on short wide windows (1024×600, PT) the expanded landmark dialog may reach the HUD and dots; layout, for 010;
  - a dot jump updates the counter at each stop it passes; screen readers coalesce polite updates, so it's left as is;
  - `contactFor` could move to `src/domain/`; it's small and only used by components.
