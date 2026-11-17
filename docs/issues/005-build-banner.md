# Build the banner

## Overview
The maximal banner as the opening camera position of the shared world, with placeholder art: name, role, the two buttons, scroll hint, and the header with language toggle, Quick view link, contact and the PT hint. Text is HTML over the canvas.

## Spec
docs/specs/spec-portfolio-v1.md — §3.1, §2.2 (toggle, PT hint), §3.5 (contact), §5 phase 5

## Depends on
002, 004

## Mode
autonomous

## Acceptance
The maximal banner structure renders in the shared world with placeholder art: name, role, both buttons, scroll hint, header. Buttons work. Visual snapshots in three browsers.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.
