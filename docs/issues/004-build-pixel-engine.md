# Build the pixel engine

## Overview
The custom Canvas 2D engine André co-writes: domain scaling math, surface + frame loop + painter, the `DrawOp` type, an injected clock, the React↔engine external store, and a test scene. Everything later draws through it.

## Spec
docs/specs/spec-portfolio-v1.md — §2.3, §2.4, §2.5, pixel-craft skill, §5 phase 4

## Depends on
001

## Mode
pair

## Acceptance
Scale math unit-tested, including DPR 1, 1.25, 2 and 3. A test scene stays crisp at 90/100/110% zoom in three browsers (visual snapshots). The loop stops when unmounted or the tab is hidden.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.
