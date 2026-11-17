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
