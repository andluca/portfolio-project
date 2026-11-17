---
name: break
description: Break an approved spec into numbered issues with a status.md tracker.
argument-hint: "@docs/specs/{spec}.md"
disable-model-invocation: true
---

Break this spec into issues: $ARGUMENTS

- Refuse to break a spec still marked `draft`; ask André to approve it first.
- The first spec's issues go in `docs/issues/`; any later spec gets its own folder `docs/issues/{spec-slug}/` so queues don't mix.
- One file per issue, `NNN-{verb}-{thing}.md` (e.g. `003-build-quick-view.md`), numbered in dependency order. Usually one issue per spec phase; split a phase only when it can't be reviewed in one sitting.
- Each issue holds only what /plan needs to start:

```markdown
# {Title}

## Overview
{2–4 sentences: what this delivers and why}

## Spec
docs/specs/{spec}.md — §{sections}

## Depends on
{issue ids, or "none"}

## Mode
{autonomous | pair | hands-on — pair when the spec phase is marked (pair), hands-on when marked (hands-on)}

## Acceptance
{the phase's validation gate, copied from the spec}
```

- An issue blocked by an open question in the spec says so under Depends on.

Then create `status.md` in the same folder:

```markdown
# Status — {spec name}

Last updated: {YYYY-MM-DD}

## Issues
- [ ] 001-....md — pending

## Summary
Total: N · Completed: 0 · In progress: 0 · Pending: N · Failed: 0

## Dependency graph
{ascii tree}

## Log
(one dated line per plan/execute/fail event)

## Notes
(decisions, blockers)
```

Issue states: pending → planned → in_progress → completed | failed.
