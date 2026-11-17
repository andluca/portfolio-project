# Build the horizon scene

## Overview
The world André co-writes: layout along the ground line, building families per kind and emphasis, parallax layers, the avatar sprite and its state machine, lit/dark states. Driven entirely by content, so adding a stop needs no scene code.

## Spec
docs/specs/spec-portfolio-v1.md — §3.2 (world, parallax, avatar), §3.3 (kind, emphasis), §2.3, §2.5, §5 phase 6

## Depends on
002, 004

## Mode
pair

## Acceptance
Every stop in content is drawn from its kind and emphasis; adding a stop needs no scene code. Landmark, regular and minor are visibly distinct, with lit and dark states. Parallax works. Avatar walk cycle and state machine are tested. Scene `DrawOp[]` is unit-tested per stop.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.
