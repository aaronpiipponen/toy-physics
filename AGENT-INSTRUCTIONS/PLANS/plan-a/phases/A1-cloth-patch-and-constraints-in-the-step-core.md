## Phase A1 - Cloth patch and constraints in the step core

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** drive `solveClothConstraints` from `settings.constraintIterations` in `stepWorld`; add `pinParticle(world, particle)` and `unpinParticle(world, particle)` in `js/cloth.js`; add a free-hanging second cloth patch to the opening state through `makeClothPatch`; extend `check.mjs` with the pin and settle assertions.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles the constraint pass, pin helpers and one more patch. It does not handle soft-body loops, ropes, tearing, wind, debug drawing or scenarios. Those belong to later phases and plans. No second constraint path and no validation layer is added.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` builds settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }` and calls `createOpeningState(world)` before returning. `stepWorld(world)` runs two substeps of verlet integration, falling-body integration, `solveClothConstraints(world, world.settings.constraintIterations)`, then particle and body wall clamps, and increments `tick`.
- `js/world.js` - `createOpeningState(world)` calls `makeClothPatch(world, {x: 120, y: 60}, 10, 6, 28)` and adds three falling circles.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` pins the top row and adds structural constraints. `solveClothConstraints(world, iterations)` satisfies constraints in place.
- `js/vec2.js` - `add`, `sub`, `scale`, `dot`, `length` and `distance` on plain `{x, y}` values.
- `check.mjs` - builds the opening state twice at 960 by 540, steps 600 ticks and asserts identical serialized positions.

**Read first (do not invent):**
- `docs/requirements.md` items 1 to 5 and 11 to 14.
- `js/world.js`, `js/cloth.js`, `js/vec2.js`, `js/bodies.js` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/cloth.js` - add `pinParticle(world, particle)` setting `particle.pinned` to true and `unpinParticle(world, particle)` setting it to false. The world parameter is the seam later tools use; the helpers ignore no other state.
2. `js/world.js` - keep the `solveClothConstraints(world, world.settings.constraintIterations)` call in each substep and name the setting in the doc comment. `createOpeningState(world)` adds a second patch, free-hanging with no pinned row beyond the maker default row handling the phase detail settles, through `makeClothPatch` at an origin clear of the first patch.
3. `check.mjs` - after 600 ticks, assert a pinned particle position equals its position at tick zero, and assert every constraint length sits within 2 pixels of its rest length.

**Callers / wiring:**
- `js/main.js` calls `createWorld` and `stepWorld` and reads the counters from `js/app.js`. No caller signature changes.
- `check.mjs` imports `js/world.js`, `js/cloth.js`, `js/bodies.js` and `js/rng.js` and extends with the new assertions.

**Config / schema:**
- None. `settings.constraintIterations` already exists on the world. Retained records: none.

**Touched files:**
- `js/world.js` - changed: opening state gains the second patch; step doc comment names the setting.
- `js/cloth.js` - changed: pin and unpin helpers.
- `check.mjs` - changed: pin and settle assertions.

**Rules / MUST NOT:**
- Shared step-core files `js/world.js` and `js/vec2.js` change only through a coordinator resolution with the rigid-body plan.
- No build step, backend, dependency, external asset or absolute path.
- All randomness from `js/rng.js`. No `Math.random` in the core.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: the pinned particle assertion and the constraint settle assertion. At most 3 new test functions; this phase adds none as test functions and extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the opening scene changed.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py`, open the page, and confirm both cloth patches render, the counters for particles and constraints rise over the starting counts, and the console carries no error.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `settings.constraintIterations` drives the constraint pass and both pin helpers exist.
- [ ] The opening state holds two patches and `check.mjs` asserts pin and settle behavior.
- [ ] Named checks pass and the browser load shows both patches.
- [ ] Safety commit on branch `plan-a` and a verification receipt.

**Exit:** the constraint pass runs from world settings, particles pin and unpin through helpers, and the opening state shows a pinned patch and a free-hanging patch settling within tolerance.
