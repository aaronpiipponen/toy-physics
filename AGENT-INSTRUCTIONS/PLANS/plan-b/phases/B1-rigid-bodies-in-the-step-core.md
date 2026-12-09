## Phase B1 - Rigid bodies in the step core

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** create `js/rigid.js` with `makeRigidCircle(world, position, radius, density)` returning `{ kind: "circle", position, velocity, angle: 0, angularVelocity: 0, radius, mass, inertia }` with mass from area times density and inertia from the disc formula; integrate rigid bodies inside `stepWorld` after the falling-body step; give rigid circles a floor contact with friction 0.4 and restitution 0.2 in place of the starting bounce; extend `check.mjs`.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles rigid circles, their mass and inertia, and the floor contact. It does not handle polygons, the spatial hash, SAT, the impulse solver, sleeping or stacks. Those belong to B2 and B3. No second integration path is added.

**Current state (verified):**
- `js/world.js` - `stepWorld(world)` runs two substeps of particle integration, `stepFallingBodies(world, dt)`, the cloth constraint pass, then wall clamps, and increments `tick`.
- `js/bodies.js` - `makeFallingCircle(world, position, radius)` appends `{ kind: "circle", position, velocity, radius }` with zero velocity. `stepFallingBodies(world, dt)` applies gravity and a floor bounce with restitution 0.5.
- `js/vec2.js` - pure helpers on plain `{x, y}` values.
- `check.mjs` - builds the opening state twice, steps 600 ticks and asserts identical serialized positions.

**Read first (do not invent):**
- `docs/requirements.md` items 15 to 17 and 22.
- `js/world.js`, `js/bodies.js`, `js/vec2.js` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/rigid.js` (create) - one-sentence header, doc comments on exports. `makeRigidCircle` computes mass as density times pi times radius squared and inertia as one half times mass times radius squared, appends the body to `world.bodies` with angle 0 and angular velocity 0, and returns it. `stepRigidBodies(world, dt)` applies gravityY and damping, advances position and angle, and resolves the floor contact at friction 0.4 and restitution 0.2 for rigid circles only.
2. `js/world.js` - import `stepRigidBodies` and call it in each substep after `stepFallingBodies`. The falling-body bounce stays for starting bodies.
3. `check.mjs` - assert a dropped rigid circle settles with its center one radius above the floor, and assert two runs from one seed give identical positions after 600 ticks.

**Callers / wiring:**
- `js/main.js` and `js/render.js` read `world.bodies` and need no change for circle bodies.
- `check.mjs` imports `js/rigid.js` for the new assertions.

**Config / schema:**
- None. Density is a maker argument. Retained records: none.

**Touched files:**
- `js/rigid.js` - created: rigid circle maker, mass and inertia, floor contact.
- `js/world.js` - changed: rigid step after the falling-body step.
- `check.mjs` - changed: floor settle and determinism assertions.

**Rules / MUST NOT:**
- Shared step-core files `js/world.js` and `js/vec2.js` change only through a coordinator resolution with the cloth plan.
- No build step, backend, dependency, external asset or absolute path.
- All randomness from `js/rng.js`. No `Math.random` in the core.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: the floor settle assertion and the 600-tick determinism assertion. At most 3 new test functions; this phase adds none as test functions and extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the rendered bodies change.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py`, open the page, and confirm the rigid circles rest on the floor with the tick counter advancing and no console error.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `makeRigidCircle` returns the stated shape with mass and inertia from the disc formulas.
- [ ] Rigid integration runs after the falling-body step and the floor contact uses friction 0.4 and restitution 0.2.
- [ ] Named checks pass and the browser load shows the rigid circles at rest.
- [ ] Safety commit on branch `plan-b` and a verification receipt.

**Exit:** rigid circles integrate in the step core, settle one radius above the floor, and replay identically from one seed.
