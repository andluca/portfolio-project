# Launch the site

## Overview
Ship v1.0.0: OG images per locale, metadata, sitemap and robots, a performance pass to hit the budget, and a final cross-browser pass.

## Spec
docs/specs/spec-portfolio-v1.md — §2.2 (metadata), §4 phase 10, §5 phase 10

## Depends on
010. OQ8 (custom domain) is optional and doesn't block launch.

## Mode
autonomous

## Acceptance
OG images per locale. Sitemap and robots. Lighthouse mobile on `/`: Accessibility ≥ 95, Performance ≥ 90. First-load JS on `/` ≤ 150 KB gzip. Released as v1.0.0.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.
