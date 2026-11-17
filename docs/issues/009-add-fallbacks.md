# Add the fallbacks

## Overview
Make the site work for everyone: reduced motion (static sections, no pin or walk), the vertical path below 1024px, no-JS rendering, and a full keyboard and focus pass.

## Spec
docs/specs/spec-portfolio-v1.md — §3.5, §3.1 (reduced motion), §3.2 (HTML parity), §5 phase 8

## Depends on
008

## Mode
autonomous

## Acceptance
Reduced-motion, 390px and no-JS e2e flows pass. Every stop is reachable by keyboard with visible focus.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.
