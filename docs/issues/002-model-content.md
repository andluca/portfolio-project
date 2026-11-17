# Model the content

## Overview
Define the Zod schemas and the typed EN/PT content: `stops.ts`, `profile.ts` and UI strings, with the draft bodies moved from the design canvas. The tests make disclosure, translation parity and chronological order impossible to break silently.

## Spec
docs/specs/spec-portfolio-v1.md — §2.3, §2.6, §3.3, §5 phase 2

## Depends on
001. Unknown dates (ETEC, LenePresentes, IlexInventory) use explicit placeholder dates; not blocking.

## Mode
autonomous

## Acceptance
Schemas validate. EN/PT parity test passes. Allowlist test passes. Chronological-order test passes. Every stop has a kind and an emphasis.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.
