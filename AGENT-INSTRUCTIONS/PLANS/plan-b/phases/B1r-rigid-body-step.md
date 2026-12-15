## Phase B1r - Rigid body step

**Status:** active.
**Depends on:** the shared design in `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-b-coding-done.md`. No landed code from the cloth plan is required or used.
**Scope:** on branch `plan-b`, replace the `stepFallingBodies` import and call in `js/world.js` with `stepRigidBodies(world, dt)` at the same slot, and carry the rigid fields plus the floor contact (friction 0.4, restitution 0.2) in `js/bodies.js`. `makeFallingCircle` is 3-argument on this branch today; this phase may add optional trailing `density = 1` and `material = "default"` parameters with those defaults, and every existing 3-argument caller keeps working. Leave particle integration and `settings.kinds` untouched, and add no `pullGrab` call. This phase is completable on branch `plan-b` alone.
**Gate level:** standard - bounded simulation behaviour in the DOM-free core, no durable state, config migration or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles rigid circles, their mass and inertia, and the floor contact. It does not handle polygons, the spatial hash, SAT, the impulse solver, sleeping or stacks. No second body maker and no second body step is added, and `stepFallingBodies` is deleted once at the settled slot.

**Current state (verified):**
- `js/bodies.js:4` - `makeFallingCircle(world, position, radius)` takes 3 arguments and appends `{ kind: "circle", position, velocity, radius }` with zero velocity. No `density`, `material`, `id`, `sleeping`, `angle`, `angularVelocity`, `mass` or `inertia` field exists, and no `bodyOutline`, `wakeBody` or `MATERIALS` seam exists in this file.
- `js/bodies.js:11` - `stepFallingBodies(world, dt)` applies `settings.gravityY`, advances position, and bounces on the floor with restitution 0.5, zeroing a rebound under 1.
- `js/world.js:4` - imports `{ makeFallingCircle, stepFallingBodies }` from `./bodies.js`. `js/world.js:90` - `stepWorld(world)` runs two substeps of `integrateParticles(world, dt)`, `stepFallingBodies(world, dt)`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles(world)`, `collideBodies(world)`, then increments `tick`. No `pullGrab` call, `world.grab` state or `settings.kinds` key exists in this file, and `integrateParticles` at line 42 reads only `settings.gravityY` and `settings.damping`.
- `js/world.js:23` - `createWorld` settings are `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }`. This phase adds no settings key.
- `js/render.js:27` - `drawWorld` draws each body from its own `position` and `radius`. It calls no outline helper, so this phase needs no render edit.
- `check.mjs` on this branch - builds the opening world twice at 960 by 540, steps 600 ticks, and asserts identical particle and body positions. It holds no grab, event, pin or outline assertions.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-b-coding-done.md` - the settled slot, the body-side ownership, and the correction that `makeFallingCircle` is 3-argument with no id, sleeping, grab or outline seams present.
- `js/bodies.js` - `makeFallingCircle` and `stepFallingBodies` as verified above.
- `js/world.js` - the import at line 4 and the body step call at line 94 in `stepWorld`.
- `docs/requirements.md` items 15, 16, 17 and 22 - angle and angular velocity on each body, mass and inertia from shape and density, integration under gravity and damping, and floor and wall contact.
- `check.mjs` - the existing 600 tick determinism assertions this phase extends.

**Build plan:**
1. `js/bodies.js`, `makeFallingCircle` - change the signature from `makeFallingCircle(world, position, radius)` to `makeFallingCircle(world, position, radius, density = 1, material = "default")`. Compute `mass` as `density * Math.PI * radius * radius` and `inertia` as `0.5 * mass * radius * radius`. Append and return a body with exactly these fields: `{ kind: "circle", position: { x: position.x, y: position.y }, velocity: { x: 0, y: 0 }, angle: 0, angularVelocity: 0, radius, density, material, mass, inertia }`. Bodies keep `position` and `velocity`. Add no `id`, no `sleeping`, no outline, wake or grab field or helper, and no materials table, because none of those seams exist on this branch and this phase invents none of them. Update the file header at line 1 and the maker doc comment to name rigid circle bodies in present tense, with no plan or phase naming.
2. `js/bodies.js`, `stepRigidBodies(world, dt)` - add this exported function and delete `stepFallingBodies`. For each body, in this order: add `world.settings.gravityY * dt` to `velocity.y`; multiply `velocity.x` and `velocity.y` by `world.settings.damping`; advance `position.x` by `velocity.x * dt` and `position.y` by `velocity.y * dt`; advance `angle` by `angularVelocity * dt`. Floor contact: when `position.y + radius > world.height`, set `position.y` to `world.height - radius`, set `velocity.y` to `-velocity.y * 0.2` when `velocity.y` is positive, multiply `velocity.x` by `0.6` (the friction factor `1 - 0.4`), and set `velocity.y` to `0` when its absolute value is under 1. The constants 0.4 and 0.2 appear only through this friction factor and this restitution factor. No other contact, torque or sleeping behaviour is added.
3. `js/world.js` - change the import at line 4 to `import { makeFallingCircle, stepRigidBodies } from "./bodies.js";` and replace the `stepFallingBodies(world, dt)` call in `stepWorld` with `stepRigidBodies(world, dt)` at the same slot, between `integrateParticles(world, dt)` and `solveClothConstraints(world, world.settings.constraintIterations)`. Touch no other line in this file: `integrateParticles` and the settings object stay as verified, no `settings.kinds` key is added, and no `pullGrab` call is added. The bracketed grab slot between particle integration and the body step is placeholder prose for a later grab owner only, and this phase adds no grab code to it.
4. `check.mjs` - adapt the existing script in place and add no test function:
   - After the existing 600 tick determinism assertions, assert every opening body rests on the floor: `position.y` equals `540 - radius` for each body in the first world.
   - Assert the rigid fields on the first opening body: `angle` and `angularVelocity` are `0`, `mass` equals `Math.PI * radius * radius` at the default density 1, and `inertia` equals `0.5 * mass * radius * radius`. Compute both expected values from the body's own `radius` in the assertion.
   - Assert the floor contact factors on one direct `stepRigidBodies` call: build a fresh world, take its first body, set `position.y` to `height - radius`, `velocity` to `{ x: 100, y: 100 }`, then call the exported `stepRigidBodies(world, FIXED_DT / SUBSTEPS)` once. Import `stepRigidBodies` from `./js/bodies.js` and `FIXED_DT` and `SUBSTEPS` from `./js/world.js` for this block. Assert `velocity.y` is negative with absolute value within 2 of `100 * 0.2`, and `velocity.x` is within 2 of `100 * 0.99 * 0.6`. Throw a clear error naming the value otherwise. Keep the existing blocks unchanged.
5. No `docs/` page changes in this phase: `docs/requirements.md` items 15 to 17 and 22 already state this behaviour, `README.md` states no body field or step name that this phase changes, and `docs/bodies.md` belongs to B3. No render, app, main, server or stylesheet changes.

**Callers / wiring to update:**
- `js/world.js` `createOpeningState` - its three `makeFallingCircle(world, position, radius)` calls stay at 3 arguments and keep working under the new defaults. No caller edit.
- `js/world.js` `stepWorld` - the one body-step import and call change in build step 3. `js/main.js` and `js/app.js` keep calling `createWorld` and `stepWorld` with unchanged signatures, and `js/render.js` `drawWorld` reads `position` and `radius` with no edit.

**Config / schema / migrations:**
- None. `density` and `material` are maker arguments with defaults 1 and `"default"`, carried as body fields. No settings key is added. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `js/bodies.js` - changed: rigid circle fields and disc mass and inertia behind optional trailing `density` and `material` parameters, `stepRigidBodies` with floor friction 0.4 and restitution 0.2, `stepFallingBodies` deleted
- `js/world.js` - changed: body step import and call replaced at the same slot, no other line touched
- `check.mjs` - changed: floor rest, rigid field and disc formula assertions, and one direct floor contact factor block
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not add a `pullGrab` call, a grab bracket with code, or any grab, outline, wake, sleeping or id seam. None of those seams exist on this branch today, and this phase invents none of them.
- Do not touch particle integration, `settings.kinds` or any other settings key in `js/world.js`. The cloth side of the step core belongs to the other plan.
- Do not keep `stepFallingBodies` beside `stepRigidBodies`, and do not add a second body step or a second circle maker.
- Do not change the meaning of the existing 3-argument `makeFallingCircle` calls or the `position` and `velocity` fields bodies carry.
- No build step, backend, dependency, external asset or absolute path. Every asset path stays relative.
- All randomness from `js/rng.js`. No `Math.random` in the core.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` only, adapted in place as in build step 4. Zero new test functions (the script has none and this phase uses 0 of the 3 allowed).
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because the body step changes the opening circles motion (serve under the `toy-physics-serve` lock per `AGENT-INSTRUCTIONS/LOCAL/gates.md`).
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`, with the floor rest, rigid field, disc formula and floor factor assertions passing.
- Serve the root with `python3 serve.py` under the `toy-physics-serve` lock, open the page at desktop width, and confirm the opening rigid circles fall and rest on the floor, the tick and body counters move, and the console carries no error. At phone width confirm zero console errors and moving counters.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `makeFallingCircle` accepts 3 to 5 arguments with defaults `density = 1` and `material = "default"`, returns angle, angular velocity, mass and inertia from the disc formulas, and keeps `position` and `velocity`, with no id, sleeping, outline, wake or grab seam added.
- [ ] `stepRigidBodies(world, dt)` replaces `stepFallingBodies` at the same slot in `stepWorld`, applies gravity and damping, and resolves the floor contact at friction 0.4 and restitution 0.2. Particle integration and settings stay untouched, and no `pullGrab` call exists.
- [ ] `check.mjs` asserts the floor rest, the rigid fields and disc formulas, and both floor factors, with zero new test functions.
- [ ] Named checks pass and the browser load shows the rigid circles at rest.
- [ ] Safety commit on branch `plan-b` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/B1r-rigid-body-step.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** every body on branch `plan-b` is a rigid circle from `makeFallingCircle`, integrates in the one body step at the settled slot, rests on the floor under friction 0.4 and restitution 0.2, and replays identically from one seed.
