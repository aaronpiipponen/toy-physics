## Phase B1 - Rigid bodies in the step core

**Status:** active.
**Depends on:** `phases/done/B1r-rigid-body-step.md` (frozen contract, landed at `5bb3c2e`), `phases/done/B1r2-rigid-circle-id.md` (frozen contract, landed at `71605f7`) and `phases/done/B1r3-snapshot-body-angle.md` (frozen contract, landed at `a67a714`: the `snapshot(world)` body entries already carry `angle` and `angularVelocity`).
**Scope:** prove the remaining clauses of the B1 exit that the landed checks do not yet assert, against the landed rigid step and maker. Adapt `check.mjs` in place to assert angle integration, a non-default density through `makeFallingCircle`, and side wall contact through `stepWorld`. The angle-in-snapshot clause is already satisfied by B1r3 and is verify-only in step 4. Make no production change unless a new assertion exposes a defect, in which case fix only the named root cause at the lines cited below, with no signature change. This phase adds no new seam and changes no production field.
**Gate level:** standard - bounded simulation behaviour in the DOM-free core, no durable state, config migration or security seam. Targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** The rigid circle maker with its `id`, the one body step, the floor contact and the angle-carrying snapshot already exist and stay as built. This phase handles proof of angle advance, density scaling and side wall contact. It does not handle polygons, the spatial hash, SAT, the impulse solver, sleeping, stacks, materials tables, outlines or grab, because B2 and B3 introduce the ones they need and the shared design assigns plan-c's grab machinery to the release merge.

**Current state (verified):**
- `js/bodies.js:4` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` computes `mass` (`js/bodies.js:5`) and `inertia` (`js/bodies.js:6`), builds the rigid literal (`js/bodies.js:7` to `js/bodies.js:19`) starting with `id: world.nextId` (`js/bodies.js:8`), increments `world.nextId` at `js/bodies.js:20` and pushes at `js/bodies.js:21`. Its only callers are the three opening calls at `js/world.js:36` to `js/world.js:38`, which pass three arguments.
- `js/bodies.js:26` - `stepRigidBodies(world, dt)` applies gravity (`js/bodies.js:28`) and damping (`js/bodies.js:29` to `js/bodies.js:30`), advances position (`js/bodies.js:31` to `js/bodies.js:32`) and angle by `angularVelocity * dt` (`js/bodies.js:33`), and resolves the floor contact at restitution 0.2 and friction factor 0.6 (`js/bodies.js:34` to `js/bodies.js:39`).
- `js/world.js:17` - `createWorld(seed, width, height)` builds the world literal with `nextId: 1` at `js/world.js:27` after `bodies: []` (`js/world.js:26`), then runs `createOpeningState(world)` at `js/world.js:29`.
- `js/world.js:75` - `collideBodies(world)` clamps bodies at the side walls and reverses `velocity.x` toward the inside (`js/world.js:77` to `js/world.js:83`), and clamps the floor (`js/world.js:84` to `js/world.js:86`). It runs after the body step in every substep at `js/world.js:98`.
- `js/world.js:91` - `stepWorld(world)` runs `integrateParticles`, `stepRigidBodies`, `solveClothConstraints`, `collideParticles`, `collideBodies` per substep, then increments `tick`.
- `check.mjs:5` - imports `{ makeFallingCircle, stepRigidBodies }` from `./js/bodies.js`. It builds the opening world twice, steps 600 ticks, and asserts identical particle and body positions (`check.mjs:27` to `check.mjs:36`), floor rest (`check.mjs:37` to `check.mjs:41`), rigid fields and disc formulas at the default density (`check.mjs:42` to `check.mjs:52`), opening-body id sequence and `nextId` consistency (`check.mjs:53` to `check.mjs:65`), a fresh-maker id assignment (`check.mjs:66` to `check.mjs:74`), and both floor factors on one direct `stepRigidBodies` call (`check.mjs:75` to `check.mjs:85`). The snapshot at `check.mjs:7` to `check.mjs:12` maps each body from `{ ...body.position, angle: body.angle, angularVelocity: body.angularVelocity }` (B1r3), so angle is inside the replay equality. No assertion sets a non-zero `angularVelocity`, passes a non-default `density`, or drives a body into a side wall.
- No `sleeping`, `bodyOutline`, `wakeBody`, `MATERIALS`, `pullGrab` or `world.grab` symbol exists in `js/` on this branch. `js/render.js` draws each body from its own `position` and `radius`.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/done/B1r-rigid-body-step.md`, `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/done/B1r2-rigid-circle-id.md` and `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/done/B1r3-snapshot-body-angle.md` - the frozen rigid maker, id assignment, step slot, floor contact and snapshot shape this phase proves and must not rebuild.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-b-coding-done.md` - the merged maker and step order the release merge produces. This phase invents no part of it on this branch.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-D3.md` sections "check.mjs snapshot(world)" and "Resolution phases" - the merged snapshot shape B1r3 landed and the release-merge serializer work this phase must not pull in.
- `js/bodies.js`, `js/world.js`, `check.mjs` - the verified lines above.
- `docs/requirements.md` items 15, 16, 17 and 22 - angle and angular velocity, mass and inertia from shape and density, integration under gravity and damping, floor and side wall contact.

**Build plan:**
1. `check.mjs`, angle advance - after the existing floor factor block (which ends at `check.mjs:85`, before `console.log("ok")` at `check.mjs:86`), add one direct-step block. Build a fresh world with `createWorld(SEED, 960, 540)`, take `bodies[0]`, set `angle` to `0.25` and `angularVelocity` to `2`, and set `position` to `{ x: 480, y: 100 }` so no floor or wall contact fires. Call `stepRigidBodies(world, FIXED_DT / SUBSTEPS)` once, using the import the file already carries at `check.mjs:5`. Assert `angle` is within `0.001` of `0.25 + 2 * (FIXED_DT / SUBSTEPS)`. Throw a clear error naming the value otherwise.
2. `check.mjs`, density scaling - in the same added region, build a fresh world with `createWorld(SEED, 960, 540)`, capture its `nextId` before the call, then call `makeFallingCircle(world, { x: 100, y: 100 }, 10, 2)` using the import at `check.mjs:5`. Assert the returned body carries `id` equal to the captured `nextId`, `density` `2`, `material` `"default"`, `mass` exactly `2 * Math.PI * 10 * 10`, and `inertia` exactly `0.5 * mass * 10 * 10` (the returned body's `mass`, in the production evaluation order of `js/bodies.js:5` to `js/bodies.js:6`, mirroring `check.mjs:47` to `check.mjs:52` at the default density). Throw a clear error naming the value otherwise.
3. `check.mjs`, side wall contact - in the same added region, build a fresh world, take `bodies[0]`, set `position` to `{ x: radius + 1, y: 100 }` and `velocity` to `{ x: -300, y: 0 }`, then call `stepWorld(world)` once. Assert `position.x` is at least `radius` and `velocity.x` is positive. Throw a clear error naming the values otherwise. This proves the wall clamp in `collideBodies` (`js/world.js:75`) through the public step, with no new helper.
4. `check.mjs`, replay of angle - verify only, change nothing. Read `snapshot(world)` at `check.mjs:7` to `check.mjs:12` and confirm each body entry reads `{ ...body.position, angle: body.angle, angularVelocity: body.angularVelocity }`, landed by B1r3. The existing equality loops at `check.mjs:27` to `check.mjs:36` stay unchanged, so the 600 tick determinism check covers angle as well as position. If the mapping differs, stop and report the line in the receipt instead of rewriting it in this phase.
5. Production code - change nothing in any production file unless steps 1 to 3 fail. If a step fails because the named line differs from the exact text below, restore that exact line and nothing else, then rerun `node check.mjs`:
   - Angle advance fails: in `stepRigidBodies(world, dt)` in `js/bodies.js`, the line after the position advance must read exactly `body.angle += body.angularVelocity * dt;`.
   - Density scaling fails: in `makeFallingCircle` in `js/bodies.js`, the two lines must read exactly `const mass = density * Math.PI * radius * radius;` and `const inertia = 0.5 * mass * radius * radius;`.
   - Side wall contact fails: in `collideBodies(world)` in `js/world.js`, the wall clamp must read exactly, in order: `if (body.position.x - body.radius < 0) { body.position.x = body.radius; body.velocity.x = Math.abs(body.velocity.x); } else if (body.position.x + body.radius > world.width) { body.position.x = world.width - body.radius; body.velocity.x = -Math.abs(body.velocity.x); }`.
   No other production change, signature, field set (including `id` and the `nextId` increment), settings key or step order change is in scope. If restoring the exact line does not make the assertion pass, stop and report the root cause in the receipt instead of widening the fix.
6. No `docs/` page changes: `docs/requirements.md` items 15, 16, 17 and 22 already state this behaviour, and `docs/bodies.md` belongs to B3.

**Callers / wiring to update:**
- None. `createOpeningState` keeps its three 3-argument `makeFallingCircle` calls (`js/world.js:36` to `js/world.js:38`). `js/main.js`, `js/app.js` and `js/render.js` keep their current calls and reads.
- `check.mjs:22-23` - the only `snapshot` callers (`snapshot(first)` and `snapshot(second)`) keep receiving the B1r3 body entries with no call change.

**Config / schema / migrations:**
- None. No settings key is added, and `createWorld` settings stay `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }` (`js/world.js:23`). Retained records: none.

<!-- touched-files:start -->
- `check.mjs` - changed: angle advance, non-default density and side wall contact assertions added in place, zero new test functions
- `js/bodies.js` - conditional only: build step 5 restores the exact angle advance line in `stepRigidBodies` or the exact mass and inertia lines in `makeFallingCircle` if a new assertion fails because the line differs
- `js/world.js` - conditional only: build step 5 restores the exact side wall clamp lines in `collideBodies` if a new assertion fails because the lines differ
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not rebuild the rigid maker, the `id` assignment, `stepRigidBodies`, the floor contact or the B1r3 snapshot mapping that B1r, B1r2 and B1r3 froze. Do not add a second maker, a second id counter, a second body step or a second snapshot, and do not restore `stepFallingBodies`.
- Do not invent a `sleeping`, outline, wake, grab or materials seam, and do not add `grab`, `recordedEvents` or a `pullGrab` call on this branch. The shared designs assign plan-c's grab machinery and the version 2 serializer extension to the release merge.
- Do not touch particle integration, the constraint pass position, or any settings key in `js/world.js`.
- Do not change the meaning of the existing 3-argument `makeFallingCircle` calls or the `position` and `velocity` fields bodies carry.
- No build step, backend, dependency, external asset or absolute path. Every asset path stays relative. All randomness from `js/rng.js`.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` only, adapted in place as in build steps 1 to 3, with step 4 verify-only. Zero new test functions (the script has none and this phase uses 0 of the 3 allowed). No existing check is deleted or weakened.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/` modules may change under build step 5 and this phase re-proves the opening circles' motion. Serve under the `toy-physics-serve` lock per `AGENT-INSTRUCTIONS/LOCAL/gates.md`. Agent generation: not run, no agent files change.
- Slow gate (over two minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`, with the angle advance, density scaling, side wall and snapshot assertions passing.
- Take the `toy-physics-serve` lock, then serve the root with `python3 serve.py --port <port>` on the port in `base_url` in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`. Open the page at desktop width and confirm the opening rigid circles fall and rest on the floor, the tick and body counters move, and the console carries no error. At phone width confirm zero console errors and moving counters. Stop only the server process this session started, by its own PID, while holding the lock. Never stop, kill or restart a listener this session did not start, and never kill by port or process name.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `check.mjs` asserts angle advance under a set `angularVelocity`, mass and inertia at density 2, and side wall contact through `stepWorld`, with the B1r3 snapshot mapping verified unchanged at step 4, and zero new test functions.
- [ ] No production change, or only a root cause fix at a build step 5 line with the receipt naming it. No new seam, settings key, second counter or second body step.
- [ ] Named checks pass and the browser load shows the rigid circles at rest with zero console errors at desktop and phone widths.
- [ ] Test budget respected (REPO-RULES section 3a); receipt reports functions added and deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and justified affected conditional gates pass. A proof-only phase may report the unchanged tested head as its receipt revision.
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan. (No docs page changes in this phase.)
- [ ] Safety commit on branch `plan-b`, and a revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/B1-rigid-bodies-in-the-step-core.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** every body is a rigid circle from `makeFallingCircle` carrying an `id` from `world.nextId`, integrates with angle in the one body step, contacts the floor and the side walls, and replays identically in position and angle from one seed.
