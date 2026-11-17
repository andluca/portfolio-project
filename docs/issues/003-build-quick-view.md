# Build the quick view

## Overview
The 30-second version at `/quick` and `/pt/quick`: summary, stat tiles, resume/LinkedIn/GitHub/email actions, the timeline newest first, and the link back to the walk. It is the recruiter safety net and the first release, so it works fully without JS. Draft copy and placeholder styling.

## Spec
docs/specs/spec-portfolio-v1.md — §3.4, §3.5 (contact, no JS), §2.2, §5 phase 3

## Depends on
002. OQ10 (LinkedIn/GitHub URLs, resume PDFs) is open: use placeholders until André provides them.

## Mode
autonomous

## Acceptance
Every §3.4 element is present and working at 1440 and 390 widths (draft copy, placeholder styling). Works with JS disabled. Lighthouse mobile: Accessibility ≥ 95, Performance ≥ 95. Released as v0.1.0.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.
