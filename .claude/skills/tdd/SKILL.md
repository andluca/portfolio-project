---
name: tdd
description: Test-driven development discipline for this repo — red, green, and a real refactor step that shapes the code. Use whenever implementing or changing code: features, components, engine, scene, domain logic, bug fixes.
---

# TDD decides the shape

Structure comes from testability, not from a diagram drawn first:

- Testable with `expect(fn(input)).toEqual(output)`? → an exported pure function, in `domain/` or `scene/`. No class.
- Needs a browser API, a clock or a canvas to work? → a small class or factory in `engine/` that receives those as constructor or function arguments, so tests pass fakes.
- Renders UI? → a component that reads state and calls functions. It doesn't compute walk math, scaling or draw ops itself.
- No static methods. If a method doesn't use `this`, it's a function.

# The cycle

1. **Red** — write the test that describes the behavior. Run it. Watch it fail, and check it fails for the right reason (not a typo or a missing import).
2. **Green** — the least code that makes it pass. Nothing speculative.
3. **Refactor** — the step that turns passing code into good code. It is not optional and not cosmetic. See below.

Then the next behavior, same cycle.

# Refactor — critical analysis

Green code is a first draft. After each green, stop and answer these about the code just written and the code it touches:

1. **Could it be a function?** Any method that doesn't use `this`, any component logic that doesn't need React → extract to an exported function in `domain/` or `scene/` and test it directly.
2. **Is the component or engine class thin?** A component past ~80 lines, or one doing math and rendering, needs extraction. Same for an engine class doing more than coordinating its injected parts.
3. **Do the abstractions pay for themselves?** If removing a layer, wrapper or interface leaves the code just as clear, it was ceremony. Remove it.
4. **Are the mock boundaries right?** Fake only what crosses into the browser or time (canvas context, clock, matchMedia, scroll). Never mock our own domain or scene functions.
5. **Duplication and names.** Repeated drawing or layout logic across stops → one function with data. Names say intent. Magic numbers → named constants, or palette and spacing tokens.
6. **Does the layer direction hold?** content → domain → scene → engine → components; nothing imports "upward".

Write down the findings, even when the answer is "nothing to change, because…", then apply the changes with tests green. The written note is what proves the step happened. /execute collects these notes in the status log.

# Tests assert behavior

Ask: "if I refactor the implementation without changing the contract, does this test break?" If yes, the test is wrong.

- Assert on returned values, rendered output, what a user sees or can do, and emitted draw ops.
- Fakes set up the scenario ("the clock advances 90ms"). They don't verify the sequence of internal calls.
- `toHaveBeenCalledWith` is fine only at a real boundary (the painter received these ops), never for call order or count.

# Three kinds of test here

| Kind | Where | Tool | Example |
|---|---|---|---|
| Pure | `domain/`, `scene/`, `content/` | Vitest, no mocks | `integerScale({ cssH: 1080, dpr: 1 })` → 4; `drawStop(state)` returns lit windows when reached |
| Component | `components/` | Vitest + Testing Library | pressing → moves to the next stop; the dialog shows its name and stats |
| Flow and visual | `tests/e2e/` | Playwright, three browsers | scroll walks and snaps; reduced motion shows the list; banner snapshot at 1× and 2× |

Order inside an issue: pure functions first (fast, no setup), then components, then flows. Cover the happy path, then edge cases (first and last stop, resize mid-walk, DPR changes), then failure and fallback paths.

# Conventions

- Tests sit next to the code as `*.test.ts(x)`; flows go in `tests/e2e/*.spec.ts`.
- `describe` the function or component, nested `describe` for the method or scenario, `it` states the behavior: `it('snaps to the nearest stop when scrolling stops')`.
- Factories for test data: `makeStop({ ... })`, `makeWorldState({ ... })`.
- `vi.fn()` and fake timers from Vitest; never Jest APIs.
- Visual snapshots only change on purpose: an updated snapshot needs a sentence in the issue log saying why.
