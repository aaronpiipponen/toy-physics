## Phase A1 - Cloth patch and constraints in the step core

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** keep `solveClothConstraints` driven by `settings.constraintIterations` in `stepWorld`; give every particle a `kind` (`"cloth"` from `makeClothPatch`) and add `settings.kinds`, an object from particle kind to optional `{ gravityY, damping }` overrides, empty by default, which particle integration reads in place of the world values for that kind (items 3 and 4); add a second cloth patch, hanging clear of the first, to the opening state through `makeClothPatch`; extend `check.mjs` with the pin, settle, gravity override and damping override assertions.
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
2. `js/world.js` - `createWorld` adds `kinds: {}` to `settings`. In `integrateParticles`, for each particle read `const override = world.settings.kinds[particle.kind] ?? {};` and take `const gravityY = override.gravityY ?? world.settings.gravityY;` and `const damping = override.damping ?? world.settings.damping;`, so a `0` override takes effect instead of falling back to the world value. Keep the `solveClothConstraints(world, world.settings.constraintIterations)` call in each substep and update the `stepWorld` doc comment to state that the constraint pass runs `world.settings.constraintIterations` times. In `createOpeningState`, add a second patch through `makeClothPatch(world, { x: 20, y: 60 }, 4, 4, 24)` after the existing patch call. Its grid spans x 20 to 92 and y 60 to 132, which is clear of the first patch (x 120 to 372, y 60 to 200) and the falling circles, and it hangs from its pinned top row.
3. `check.mjs` - after the existing 600-tick run, assert one pinned particle position equals its position at tick zero and every constraint length sits within 2 pixels of its rest length. Build a fresh world with `world.settings.kinds = { cloth: { gravityY: 0 } }`, capture every particle position, step one tick and assert every particle position equals its tick-zero position while `world.settings.gravityY` is still `900`. Build another fresh world with `world.settings.kinds = { cloth: { gravityY: 0, damping: 0.5 } }` and `world.constraints = []`, take the first unpinned particle, set its `previous.x` to `position.x - 1` with `previous.y = position.y`, step one tick and assert `position.x` moved by `0.75` within `1e-9` and `position.y` is unchanged while `world.settings.damping` is still `0.99`. The `0.75` is the two substeps at damping 0.5, which move the particle by 0.5 and then 0.25.

**Callers / wiring:**
- `js/main.js` calls `createWorld` and `stepWorld` and reads the counters from `js/app.js`. No caller signature changes.
- `check.mjs` imports `js/world.js`, `js/cloth.js`, `js/bodies.js`, `js/events.js` and `js/rng.js` and extends with the new assertions.

**Config / schema:**
- `settings.kinds` joins the world settings, empty by default. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: per-kind overrides in particle integration, `settings.kinds`, the second patch, the step doc comment.
- `js/cloth.js` - changed: `kind` on cloth particles.
- `check.mjs` - changed: pin, settle, gravity override and damping override assertions.
- Adds: `settings.kinds` configuration key on world settings.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- `js/world.js` changes stay within the scope above: per-kind overrides in `integrateParticles`, `settings.kinds` in `createWorld`, the second `makeClothPatch` call in `createOpeningState` and the `stepWorld` doc comment. `js/vec2.js` is unchanged.
- The `pullGrab` call stays in the step and no particle path writes `world.grab`.
- No build step, backend, dependency, external asset or absolute path.
- All randomness from `js/rng.js`. No `Math.random` in the core.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: the pinned particle assertion, the constraint settle assertion, the gravity override assertion and the damping override assertion. At most 3 new test functions; this phase adds none as test functions and extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the opening scene changed.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Then run the browser-load gate: take the `toy-physics-serve` lock and serve the root on port 8911 from `AGENT-INSTRUCTIONS/LOCAL/user-test.json` with `python3 serve.py --port 8911`, stopping only the server PID this session started. Open the page at desktop width and at phone width. Confirm both cloth patches render, the tick counter advances, the particle and constraint counters read 76 and 128 (the starting counts are 60 and 104), and the console carries no error. Save screenshots at both widths.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `settings.constraintIterations` drives the constraint pass and `settings.kinds` overrides gravity and damping per particle kind.
- [ ] The opening state holds two patches and `check.mjs` asserts pin, settle, gravity override and damping override behavior.
- [ ] Named checks pass and the browser load shows both patches.
- [ ] Safety commit on branch `plan-a` and a verification receipt.

**Exit:** the constraint pass runs from world settings, per-kind overrides replace the world gravity and damping, and the opening state shows two hanging patches settling within tolerance.
