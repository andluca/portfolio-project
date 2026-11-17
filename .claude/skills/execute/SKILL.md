---
name: execute
description: Implement a planned issue test-first, review it, and record it in status and changelog.
argument-hint: "@docs/issues/{issue}.md"
disable-model-invocation: true
---

Implement this issue: $ARGUMENTS

1. The issue must already have a plan (run /plan first if not). Set it to `in_progress` in status.md.
2. Load the tdd skill. For each step of the plan run the full cycle: red (watch it fail), green (least code), refactor (the critical analysis in the tdd skill). Keep the refactor findings for each step, including "no change, because…", and show them to André before moving to the next step.
3. Run the full gate: `npm run lint && npm run typecheck && npm run test && npm run build`, and `npm run test:e2e` when the issue touches UI. For visual work, also look at the result in the browser and show André.
4. Run /code-review-partner on the change and fix its critical findings.
5. Add a line under `## [Unreleased]` in CHANGELOG.md, in the right category (Added, Changed, Fixed, Removed), written for someone visiting the site rather than as a commit message. Purely internal work (tooling, refactors) goes under Changed only if it's worth knowing later.
6. Mark the issue `completed` in status.md with a dated log line: tests added, what shipped, what the refactor steps changed (one line), anything deferred. An issue whose log has no refactor line isn't done.

**Pair mode** (`Mode: pair` in the issue): André co-writes this code because he wants to own it. Work one plan step at a time and follow the split agreed in the spec (see its pair-mode section). Explain the reasoning behind each design choice, and leave him room to decide and type the core logic. Don't batch several steps into one big change.

If a check fails and you can't fix it, mark the issue `failed`, write what failed and what you tried in the log and Notes, and stop. Never mark an issue completed with a skipped or partly passing check.
