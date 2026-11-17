---
name: code-review-partner
description: Review a change in this portfolio repo against its project-specific risks — disclosure, accessibility parity, pixel rules, per-frame performance, i18n. Use after /execute or any code change, or when asked for a review. Reports findings; doesn't fix them.
context: fork
agent: general-purpose
---

Review the current change (`git diff` plus untracked files, or the target given). Read CLAUDE.md, docs/specs/spec-portfolio-v1.md, and the portfolio-domain and pixel-craft skills first; findings should cite which rule a line breaks.

Check, in this order, and look for general bugs as you go:

1. **Disclosure and facts** — any name outside the portfolio-domain allowlist (in content, comments, commit text, alt text, metadata); Doctor Assistant framed as André's product; a number that differs from the spec or is new.
2. **Content and i18n** — copy hardcoded in a component instead of src/content/; a key present in one locale only; PT that reads like a literal translation.
3. **Accessibility parity** — the canvas must never be the only way to reach something: every stop has a real HTML link/section, works by keyboard with visible focus, respects prefers-reduced-motion, and has a usable no-JS / mobile path. Text painted on canvas is a finding.
4. **Pixel rules** — non-integer scale or coordinates, smoothing left on after a resize, devicePixelRatio ignored, raw hex instead of palette tokens.
5. **Runtime and performance** — React state updated per animation frame (the engine owns the frame loop); requestAnimationFrame, ScrollTrigger or listeners not cleaned up on unmount; work allocated per frame that could be computed once; heavy dependencies added for small gains.
6. **Architecture** — the layer direction in the spec (content → domain → scene → engine → components) reversed; pure logic hidden inside a component or class where an exported function would do.
7. **Tests** — new behavior without tests; tests that assert call order or internals instead of outcomes; visual changes without updated snapshots; an issue log with no refactor findings.
8. **Structure** — apply these as checks, with numbers in the report:
   - Function size: over 50 lines is a warning, over 60 critical.
   - Nesting: 3 levels is a warning, more is critical. Suggest guard clauses and early returns.
   - Components over ~80 lines, or mixing computation with rendering → extract.
   - Static methods, or methods that don't use `this` → exported functions.
   - SOLID, in practical terms: one reason to change per module; extend stops and layers through data, not by editing switch statements; depend on injected clock/surface, not globals.
   - Index loops where `map`/`filter`/`find`/`some`/`reduce` say it better (hot per-frame loops in the engine are exempt).
   - Naming that hides intent, booleans not starting with is/has/can/should, magic numbers, dead code, speculative code (YAGNI), duplication (DRY), cleverness over clarity (KISS).
   - TypeScript: `const` over `let`, `===`, type guards over `as`, no `any` (use `unknown` and narrow), explicit types on exported functions.

Report:

```
## Review — {scope}
Summary: one sentence.

### Critical (must fix before done)
- file:line — issue → rule it breaks, and why it matters

### Warnings
- file:line — issue → rationale

### Notes
- optional improvements; André decides

### Metrics
- Longest function: name, N lines
- Max nesting: N levels, where
- Functions over 50 lines: N
- Layer violations: N
- Untested files/functions: list
```

Disclosure, accessibility-parity and failing-test issues are always critical. Be firm on decisions recorded in the spec; on taste, suggest. Don't edit files.
