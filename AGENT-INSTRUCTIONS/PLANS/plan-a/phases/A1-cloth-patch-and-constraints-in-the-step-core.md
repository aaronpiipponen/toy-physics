## Phase A1 - Cloth patch and constraints in the step core

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** keep `solveClothConstraints` driven by `settings.constraintIterations` in `stepWorld`; give every particle a `kind` (`"cloth"` from `makeClothPatch`) and add `settings.kinds`, an object from particle kind to optional `{ gravityY, damping }` overrides, empty by default, which particle integration reads in place of the world values for that kind (items 3 and 4); add a second cloth patch, hanging clear of the first, to the opening state through `makeClothPatch`; extend `check.mjs` with the pin, settle and override assertions.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles the constraint pass setting, per-kind overrides and one more patch. It uses the starting `pinParticle` and `unpinParticle` and adds no pin path. It does not handle soft-body loops, ropes, tearing, wind, debug drawing or scenarios. Those belong to later phases and plans. No second constraint path and no validation layer is added.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` builds `{ seed, rng, tick, width, height, nextId, grab: null, recordedEvents: [], settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }, particles, constraints, bodies }` and calls `createOpeningState(world)` before returning. `stepWorld(world)` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`, then increments `tick`. `integrateParticles` reads `settings.gravityY` and `settings.damping` for every particle.
- `js/world.js` - `createOpeningState(world)` calls `makeClothPatch(world, {x: 120, y: 60}, 10, 6, 28)` and adds three circles through `makeFallingCircle`.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` gives each particle `{ id, position, previous, pinned }`, pins the top row and adds structural constraints `{ a, b, rest }`. `pinParticle(world, particle)` and `unpinParticle(world, particle)` set `particle.pinned`. `solveClothConstraints(world, iterations)` satisfies constraints in place.
- `js/vec2.js` - `add`, `sub`, `scale`, `dot`, `length` and `distance` on plain `{x, y}` values.
- `check.mjs` - builds the opening state twice at 960 by 540, checks unique and repeatable ids, steps 600 ticks and asserts identical positions, then checks the body outline, the grab pull and the `pin` and `unpin` events.

**Read first (do not invent):**
- `docs/requirements.md` items 1 to 5 and 11 to 14.
- `js/world.js`, `js/cloth.js`, `js/vec2.js`, `js/bodies.js` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/cloth.js` - `makeClothPatch` sets `kind: "cloth"` on each particle.
2. `js/world.js` - `createWorld` adds `kinds: {}` to `settings`. `integrateParticles` uses `settings.kinds[particle.kind]?.gravityY` and `?.damping` when present, else the world values. Keep the `solveClothConstraints(world, world.settings.constraintIterations)` call in each substep and name the setting in the doc comment. `createOpeningState(world)` adds a second patch through `makeClothPatch` at an origin clear of the first patch, hanging from the top row the maker pins and touching nothing else.
3. `check.mjs` - after 600 ticks, assert a pinned particle position equals its position at tick zero and every constraint length sits within 2 pixels of its rest length; assert that with a `cloth` gravity override of 0 every cloth particle keeps its tick zero position after one tick while `settings.gravityY` is unchanged.

**Callers / wiring:**
- `js/main.js` calls `createWorld` and `stepWorld` and reads the counters from `js/app.js`. No caller signature changes.
- `check.mjs` imports `js/world.js`, `js/cloth.js`, `js/bodies.js`, `js/events.js` and `js/rng.js` and extends with the new assertions.

**Config / schema:**
- `settings.kinds` joins the world settings, empty by default. Retained records: none.

**Touched files:**
- `js/world.js` - changed: per-kind overrides in particle integration, `settings.kinds`, the second patch, the step doc comment.
- `js/cloth.js` - changed: `kind` on cloth particles.
- `check.mjs` - changed: pin, settle and override assertions.

**Rules / MUST NOT:**
- Do not change the step order inside `stepWorld`; this phase keeps the existing passes and only adds `kinds` to settings, the per-kind override in particle integration and the second patch in `js/world.js`, plus `kind` in `js/cloth.js`.
- The `pullGrab` call stays in the step and no particle path writes `world.grab`.
- No build step, backend, dependency, external asset or absolute path.
- All randomness from `js/rng.js`. No `Math.random` in the core.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: the pinned particle assertion, the constraint settle assertion and the override assertion. At most 3 new test functions; this phase adds none as test functions and extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the opening scene changed.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py`, open the page, and confirm both cloth patches render, the counters for particles and constraints rise over the starting counts, and the console carries no error.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `settings.constraintIterations` drives the constraint pass and `settings.kinds` overrides gravity and damping per particle kind.
- [ ] The opening state holds two patches and `check.mjs` asserts pin, settle and override behavior.
- [ ] Named checks pass and the browser load shows both patches.
- [ ] Safety commit on branch `plan-a` and a verification receipt.

**Exit:** the constraint pass runs from world settings, per-kind overrides replace the world gravity and damping, and the opening state shows two hanging patches settling within tolerance.
