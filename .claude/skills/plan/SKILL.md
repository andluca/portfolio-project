---
name: plan
description: Write a detailed implementation plan into an issue file, without changing code.
argument-hint: "@docs/issues/{issue}.md"
disable-model-invocation: true
---

Plan this issue: $ARGUMENTS

Read the issue, the spec sections it points to, the tdd skill, and the code that exists. Change nothing except the issue file and status.md. If the plan would require guessing something the spec doesn't settle, stop and ask André instead of writing the guess into the plan.

Append to the issue:

```markdown
## Context
What exists today that matters: files, modules, tests.

## Plan
### Tests first
Each test file and the behaviors it asserts (describe/it outline). Pure functions in domain/ and scene/ get unit tests; components get Testing Library tests; user flows and pixel output get Playwright tests (visual snapshots for art).

### Steps
Ordered steps, each naming the files it creates or changes.

## Files
Created / changed.

## Done when
The acceptance gate from the issue, plus anything specific this plan adds.
```

Then set the issue to `planned` in status.md and add a dated log line (e.g. "003 — planned: 4 test files, 7 steps").
