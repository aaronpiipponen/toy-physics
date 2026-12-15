## Phase B1 - Rigid bodies in the step core

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** make `makeFallingCircle(world, position, radius, density = 1, material = "default")` in `js/bodies.js` return a rigid circle `{ id, kind: "circle", position, velocity, angle: 0, angularVelocity: 0, radius, density, material, mass, inertia, sleeping: false }` with mass from area times density and inertia from the disc formula; replace `stepFallingBodies` with `stepRigidBodies(world, dt)` in `js/bodies.js`, called in its place in `stepWorld`, so every body integrates in the one body step; give rigid circles a floor contact with friction 0.4 and restitution 0.2 in place of the starting bounce; extend `check.mjs`.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles rigid circles, their mass and inertia, and the floor contact. It does not handle polygons, the spatial hash, SAT, the impulse solver, sleeping or stacks. Those belong to B2 and B3. No second body maker and no second body step is added.

**Current state (verified):**
- `js/world.js` - `stepWorld(world)` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies(world, dt)`, `solveClothConstraints`, `collideParticles` and `collideBodies`, then increments `tick`. `pullGrab` wakes a grabbed body through `wakeBody` and eases its `velocity` toward `world.grab.point` with `GRAB_EASE` and `GRAB_PULL_RATE`. `collideBodies` clamps bodies inside the side walls and above the floor.
- `js/bodies.js` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` appends `{ id, kind: "circle", position, velocity, radius, density, material, sleeping: false }` with zero velocity and returns it. `bodyOutline(body)` returns `{ kind: "circle", center, radius }`. `wakeBody(body)` sets `sleeping` to false. `stepFallingBodies(world, dt)` applies gravity and a floor bounce with restitution 0.5.
- `js/render.js` - draws each body from `bodyOutline`.
- `js/vec2.js` - pure helpers on plain `{x, y}` values.
- `check.mjs` - builds the opening state twice, checks ids, steps 600 ticks and asserts identical positions, then checks the circle outline, that a grabbed sleeping body is woken and pulled, and the `pin` and `unpin` events.

**Read first (do not invent):**
- `docs/requirements.md` items 15 to 17 and 22.
- `js/world.js`, `js/bodies.js`, `js/render.js`, `js/vec2.js` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/bodies.js` - the header names rigid bodies. `makeFallingCircle` keeps its signature, computes mass as density times pi times radius squared and inertia as one half times mass times radius squared, and adds `angle: 0`, `angularVelocity: 0`, `mass` and `inertia`. `stepRigidBodies(world, dt)` applies `settings.gravityY` and `settings.damping`, advances position and angle, and resolves the floor contact at friction 0.4 and restitution 0.2. `stepFallingBodies` is deleted.
2. `js/world.js` - import `stepRigidBodies` and call it where `stepFallingBodies` ran. `pullGrab` stays before it unchanged.
3. `check.mjs` - assert a dropped circle settles with its center one radius above the floor and that a circle's mass and inertia follow the disc formulas. The existing determinism, grab and event assertions keep passing.

**Callers / wiring:**
- `js/main.js` and `js/render.js` read `world.bodies` and `bodyOutline` and need no change for circle bodies.
- Every existing `makeFallingCircle` caller keeps working with three arguments.

**Config / schema:**
- None. Density and material are maker arguments with defaults. Retained records: none.

**Touched files:**
- `js/bodies.js` - changed: rigid circle fields, `stepRigidBodies`, floor contact; `stepFallingBodies` removed.
- `js/world.js` - changed: the body step call.
- `check.mjs` - changed: floor settle and mass assertions.

**Rules / MUST NOT:**
- Shared step-core files `js/world.js` and `js/vec2.js` change only through a coordinator resolution with the cloth plan.
- Bodies keep `position` and `velocity`, and nothing in the body step sets a grabbed body's position.
- No build step, backend, dependency, external asset or absolute path.
- All randomness from `js/rng.js`. No `Math.random` in the core.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: the floor settle assertion and the mass and inertia assertion. At most 3 new test functions; this phase adds none as test functions and extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the body step changes.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py`, open the page, and confirm the rigid circles rest on the floor with the tick counter advancing and no console error.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `makeFallingCircle` returns the stated rigid shape with mass and inertia from the disc formulas.
- [ ] `stepRigidBodies` replaces the falling-body step and the floor contact uses friction 0.4 and restitution 0.2.
- [ ] Named checks pass and the browser load shows the rigid circles at rest.
- [ ] Safety commit on branch `plan-b` and a verification receipt.

**Exit:** every body is a rigid circle from `makeFallingCircle`, integrates in the one body step, settles one radius above the floor, and replays identically from one seed.
