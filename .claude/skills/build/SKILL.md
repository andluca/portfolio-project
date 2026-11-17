---
name: build
description: Run every pending issue in a queue, in dependency order, stopping at the first failure.
argument-hint: "[issues folder, default docs/issues/]"
disable-model-invocation: true
---

Process the queue in $ARGUMENTS (default `docs/issues/`).

1. List `*.md` except status.md, sort by number, skip issues already `completed`, and respect each issue's "Depends on". Print the pending queue before starting.
2. For each pending issue, one at a time: /run it and wait for it to finish completely before the next.
   A `Mode: pair` or `Mode: hands-on` issue is never run unattended: when the queue reaches one, stop and tell André it's his turn (pair → /run together; hands-on → the design pass, point by point).
3. Stop at the first failure, or when an issue needs a decision its plan and the spec don't cover. Leave later issues untouched and ask André: retry, skip, or stop. Issues are sequential because each builds on the last; never run them in parallel.
4. End with a short summary: completed (ids), the one that stopped and why (one line), remaining. Running /build again resumes from the first pending issue.
