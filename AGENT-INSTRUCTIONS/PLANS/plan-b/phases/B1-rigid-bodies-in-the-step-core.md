## Phase B1 - Rigid bodies in the step core

**Status:** active.
**Depends on:** `phases/done/B1r-rigid-body-step.md` (frozen contract).
**Scope:** prove the remaining clauses of the B1 exit that the B1r check does not yet assert, against the landed rigid step. Adapt `check.mjs` in place to assert angle integration, a non-default density through `makeFallingCircle`, side wall contact through `stepWorld`, and angle in the replay snapshot. Make no production change unless a new assertion exposes a defect, in which case fix only the named root cause at the lines cited below, with no signature change. This phase adds no new seam.
**Gate level:** standard - bounded simulation behaviour in the DOM-free core, no durable state, config migration or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** the rigid circle maker, the one body step and the floor contact already exist and stay as built. This phase handles proof of angle advance, density scaling, side wall contact and replay of angle. It does not handle polygons, the spatial hash, SAT, the impulse solver, sleeping, stacks, materials tables, ids, outlines or grab, because none of those seams exist on this branch and B2 and B3 introduce the ones they need.

**Current state (verified):**
- `js/bodies.js:4` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` appends `{ kind: "circle", position, velocity, angle: 0, angularVelocity: 0, radius, density, material, mass, inertia }` with `mass = density * Math.PI * radius * radius` (`js/bodies.js:5`) and `inertia = 0.5 * mass * radius * radius` (`js/bodies.js:6`).
- `js/bodies.js:24` - `stepRigidBodies(world, dt)` applies gravity (`js/bodies.js:26`) and damping (`js/bodies.js:27`), advances position (`js/bodies.js:29`) and angle by `angularVelocity * dt` (`js/bodies.js:31`), and resolves the floor contact at restitution 0.2 and friction factor 0.6 (`js/bodies.js:32` to `js/bodies.js:37`).
- `js/world.js:74` - `collideBodies(world)` clamps bodies at the side walls and reverses `velocity.x` toward the inside, and clamps the floor. It runs after the body step in every substep at `js/world.js:97`.
- `js/world.js:90` - `stepWorld(world)` runs `integrateParticles`, `stepRigidBodies`, `solveClothConstraints`, `collideParticles`, `collideBodies` per substep, then increments `tick`. `createOpeningState` at `js/world.js:35` makes its three circles with 3 arguments.
- `check.mjs` - builds the opening world twice, steps 600 ticks, and asserts identical particle and body positions (`check.mjs:27` to `check.mjs:36`), floor rest (`check.mjs:37`), rigid fields and disc formulas at the default density (`check.mjs:42` to `check.mjs:52`), and both floor factors on one direct `stepRigidBodies` call (`check.mjs:53` to `check.mjs:63`). The snapshot at `check.mjs:7` maps body `position` only, so `angle` is outside the replay equality. No assertion sets a non-zero `angularVelocity`, passes a non-default `density`, or drives a body into a side wall.
- No `id`, `sleeping`, `bodyOutline`, `wakeBody`, `MATERIALS`, `pullGrab` or `world.grab` symbol exists in `js/` on this branch. `js/render.js` draws each body from its own `position` and `radius`.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/done/B1r-rigid-body-step.md` - the frozen rigid maker, step slot and floor contact this phase proves and must not rebuild.
- `js/bodies.js`, `js/world.js`, `check.mjs` - the verified lines above.
- `docs/requirements.md` items 15, 16, 17 and 22 - angle and angular velocity, mass and inertia from shape and density, integration under gravity and damping, floor and side wall contact.

**Build plan:**
1. `check.mjs`, angle advance - after the existing floor factor block (which ends at `check.mjs:63`, before `console.log("ok")`), add one direct-step block: build a fresh world with `createWorld(SEED, 960, 540)`, take `bodies[0]`, set `angle` to `0.25` and `angularVelocity` to `2`, and set `position` to `{ x: 480, y: 100 }` so no floor or wall contact fires. Call `stepRigidBodies(world, FIXED_DT / SUBSTEPS)` once, importing `stepRigidBodies` as the file already does at `check.mjs:5`. Assert `angle` is within `0.001` of `0.25 + 2 * (FIXED_DT / SUBSTEPS)`. Throw a clear error naming the value otherwise.
2. `check.mjs`, density scaling - in the same added region, call `makeFallingCircle(world, { x: 100, y: 100 }, 10, 2)` on a fresh world, importing `makeFallingCircle` from `./js/bodies.js` beside the existing `stepRigidBodies` import. Assert the returned body carries `density` `2`, `material` `"default"`, `mass` exactly `2 * Math.PI * 100`, and `inertia` exactly `0.5 * mass * 100`. Throw a clear error naming the value otherwise.
3. `check.mjs`, side wall contact - in the same added region, build a fresh world, take `bodies[0]`, set `position` to `{ x: radius + 1, y: 100 }` and `velocity` to `{ x: -300, y: 0 }`, then call `stepWorld(world)` once. Assert `position.x` is at least `radius` and `velocity.x` is positive. Throw a clear error naming the values otherwise. This proves the wall clamp in `collideBodies` (`js/world.js:74`) through the public step, with no new helper.
4. `check.mjs`, replay of angle - extend the snapshot at `check.mjs:7` so each body entry also carries `angle` and `angularVelocity` beside `position`. The existing equality loops stay unchanged, so the 600 tick determinism check now covers angle as well as position.
5. Production code - change nothing in any production file unless steps 1 to 4 fail. If a step fails because the named line differs from the exact text below, restore that exact line and nothing else, then rerun `node check.mjs`:
   - Angle advance fails: in `stepRigidBodies(world, dt)` in `js/bodies.js`, the line after the position advance must read exactly `body.angle += body.angularVelocity * dt;`.
   - Density scaling fails: in `makeFallingCircle` in `js/bodies.js`, the two lines must read exactly `const mass = density * Math.PI * radius * radius;` and `const inertia = 0.5 * mass * radius * radius;`.
   - Side wall contact fails: in `collideBodies(world)` in `js/world.js`, the wall clamp must read exactly, in order: `if (body.position.x - body.radius < 0) { body.position.x = body.radius; body.velocity.x = Math.abs(body.velocity.x); } else if (body.position.x + body.radius > world.width) { body.position.x = world.width - body.radius; body.velocity.x = -Math.abs(body.velocity.x); }`.
   No other production change, signature, field set, settings key or step order change is in scope. If restoring the exact line does not make the assertion pass, stop and report the root cause in the receipt instead of widening the fix.
6. No `docs/` page changes: `docs/requirements.md` items 15, 16, 17 and 22 already state this behaviour, and `docs/bodies.md` belongs to B3.

**Callers / wiring to update:**
- None. `createOpeningState` keeps its three 3-argument `makeFallingCircle` calls (`js/world.js:35` to `js/world.js:37`). `js/main.js`, `js/app.js` and `js/render.js` keep their current calls and reads.

**Config / schema / migrations:**
- None. No settings key is added, and `createWorld` settings stay `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }` (`js/world.js:23`). Retained records: none.

<!-- touched-files:start -->
**Touched files:**
- `check.mjs` - changed: angle advance, non-default density, side wall contact and angle-in-snapshot assertions added in place, zero new test functions
- `js/bodies.js` - conditional only: build step 5 restores the exact angle advance line in `stepRigidBodies` or the exact mass and inertia lines in `makeFallingCircle` if a new assertion fails because the line differs
- `js/world.js` - conditional only: build step 5 restores the exact side wall clamp lines in `collideBodies` if a new assertion fails because the lines differ
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not rebuild the rigid maker, `stepRigidBodies` or the floor contact that B1r froze. Do not add a second maker or a second body step, and do not restore `stepFallingBodies`.
- Do not invent an `id`, `sleeping`, outline, wake, grab or materials seam. None exists on this branch.
- Do not touch particle integration, the constraint pass position, or any settings key in `js/world.js`.
- Do not change the meaning of the existing 3-argument `makeFallingCircle` calls or the `position` and `velocity` fields bodies carry.
- No build step, backend, dependency, external asset or absolute path. All randomness from `js/rng.js`.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` only, adapted in place as in build steps 1 to 4. Zero new test functions (the script has none and this phase uses 0 of the 3 allowed).
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because the phase gate re-proves the opening circles motion (serve under the `toy-physics-serve` lock per `AGENT-INSTRUCTIONS/LOCAL/gates.md`).
- Slow gate (over two minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`, with the angle advance, density scaling, side wall and snapshot assertions passing.
- Take the `toy-physics-serve` lock, then serve the root with `python3 serve.py --port 8912` (the port in `base_url` in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`). Open the page at desktop width and confirm the opening rigid circles fall and rest on the floor, the tick and body counters move, and the console carries no error. At phone width confirm zero console errors and moving counters. Stop only the server process this command started, by its own PID, before releasing the lock. Never stop, kill or restart a listener this session did not start, and never kill by port or process name.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `check.mjs` asserts angle advance under a set `angularVelocity`, mass and inertia at density 2, side wall contact through `stepWorld`, and angle inside the 600 tick replay snapshot, with zero new test functions.
- [ ] No production change, or only a root cause fix at a build step 5 line with the receipt naming it. No new seam, settings key or second body step.
- [ ] Named checks pass and the browser load shows the rigid circles at rest.
- [ ] Safety commit on branch `plan-b` and a verification receipt. A proof only phase may report the unchanged tested head as its receipt revision.
- [ ] On passing evidence: compress this file into `phases/done/B1-rigid-bodies-in-the-step-core.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** every body is a rigid circle from `makeFallingCircle`, integrates with angle in the one body step, contacts the floor and the side walls, and replays identically in position and angle from one seed.
