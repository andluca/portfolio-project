---
name: spec
description: Write or revise a spec in docs/specs/ through an interview with André — every open question asked and answered before the spec is approved.
argument-hint: "[feature to specify, or @docs/specs/{spec}.md to revise]"
disable-model-invocation: true
---

Spec target: $ARGUMENTS

The spec is the contract issues are built from, so it holds decisions, not guesses. A spec is ready when nothing in it was decided on André's behalf without him knowing.

# 1. Gather

- Read CLAUDE.md, the existing specs, and portfolio-domain if content is involved. Revise an existing spec when the change belongs to it, rather than starting a parallel one.
- Build the question list:
  - the spec's Open questions section;
  - every default or assumption in the spec that André hasn't explicitly confirmed;
  - gaps: a feature with no fallback, a phase with no gate, behavior that isn't described step by step.
- Drop anything you can answer yourself from the code, the spec, the design canvas or a quick search. Note what you dropped and why, so André can disagree.
- Order the list: what blocks the earliest phase first, then product → content → visual → technical.

# 2. Interview

Ask with the AskUserQuestion tool, up to 4 related questions per round, grouped by theme.

- Each question must stand on its own: say why it matters and which phase it blocks, since André may see only the dialog.
- Give 2–4 real options. Put your recommendation first, marked "(Recommended)", and use the description to state the trade-off, not to sell it.
- For visual or layout choices, use `preview` with ASCII mockups so options can be compared side by side. For technical choices, preview a short code or config snippet.
- Don't ask what was already decided. Don't offer an "Other" option yourself; the tool adds a free-text one automatically.
- After each round, write the answers into the spec right away: the feature text, the Decisions table (with the rejected alternative), and remove the question from Open questions. If an answer raises a follow-up, add it to the list.
- Briefly tell André what changed in the spec after each round, then continue.

Stop when every remaining question blocks no phase of this spec. Those stay in Open questions with the phase or version they affect.

# 3. Write

Save as `docs/specs/spec-{slug}.md` with these sections:

1. **Summary** — one paragraph a reader can stop at.
2. **Goal and context** — what this delivers, what exists today, what's out of scope.
3. **Foundation** — stack and architecture decisions with enough detail to implement.
4. **Features** — per feature: behavior step by step, content and contracts, edge cases, fallbacks (reduced motion, mobile, no JS).
5. **Validation gates** — objective checks per phase. The general gate is always lint, typecheck, test, test:e2e and build passing.
6. **Implementation phases** — table: # | Phase | Description | Status | Depends on. More than ~10 phases means the spec should be split.
7. **Decisions** — table: Decision | Choice | Rejected alternative | Reason.
8. **Open questions** — question and what it blocks.

Keep `Status: draft` at the top. End by summarizing what the interview changed and asking André to approve. On approval, set `Status: approved`, add a CHANGELOG line, and suggest /break.
