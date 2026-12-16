## Phase B1 - Rigid bodies in the step core

**Status:** active.
**Depends on:** none.
**Scope:** `makeFallingCircle(world, position, radius, density = 1)` in `js/bodies.js` returns a rigid circle with `angle`, `angularVelocity`, `density`, `mass` and `inertia`. `stepRigidBodies(world, dt)` in `js/bodies.js` replaces `stepFallingBodies(world, dt)` in the one call inside `stepWorld` in `js/world.js`. The step integrates position and angle under gravity and damping from world settings and resolves the floor contact with friction 0.4 and restitution 0.2. `check.mjs` gains assertions for the rigid fields, the mass and inertia formulas, floor friction and floor settle. No `docs/` page changes in this phase.
**Gate level:** standard. The change touches bounded simulation behavior in the DOM free core. It adds no durable state, config key, migration or security seam.
**Simplicity statement:** This phase handles rigid circles, their mass and inertia, and the floor contact. It does not handle polygons, the spatial hash, SAT, the impulse solver, stacks or sleeping. No second body maker and no second body step are added. `stepFallingBodies` is deleted in this phase.

**Fields this phase creates and fields later phases create:**

| Field | Phase that creates the field | Reason |
|---|---|---|
| `density` | B1 | Requirement 16 derives mass and inertia from density. B1 computes both values, so the maker receives density and stores the value. |
| `angle`, `angularVelocity`, `mass`, `inertia` | B1 | Requirement 15 carries angle and angular velocity on each body. Requirement 16 derives mass and inertia from shape and density. The B1 scope names all four fields. |
| `id` | B3 | No B1 reader uses body identity. B1 has no body to body contact and no contact ordering. Requirement 26 and the B3 scope order solver contacts by body `id`, and B3 is the phase that adds that ordering. Deterministic iteration in B1 and B2 follows array order in `world.bodies`. |
| `material` | B3 | No B1 reader uses a material. The B1 floor contact uses the fixed values 0.4 and 0.2 from the B1 scope. Requirement 21 reads friction and restitution from a material pair, and the B3 scope owns per material pair values. |
| `sleeping` | B3 | No B1 reader uses sleeping. Requirement 25 and the B3 scope own sleeping and waking. B1 adds no `sleeping` field, no `wakeBody` function and no sleep logic. |

The seams section and the starting state section of `full-plan.md` carry corrections matching the table. Those sections described `id`, `density`, `material`, `sleeping`, `bodyOutline`, `wakeBody`, `MATERIALS` and `world.grab` as starting tree seams. None of those names exists in the tree at this phase. The corrections record the split in the table and name the phases that create each field.

**Current state (verified):**

- `js/bodies.js` has 22 lines. `makeFallingCircle(world, position, radius)` at line 4 returns `{ kind: "circle", position: {x, y} copy, velocity: {x: 0, y: 0}, radius }` and pushes the body to `world.bodies`. `stepFallingBodies(world, dt)` at line 11 adds `settings.gravityY * dt` to `velocity.y`, advances position by velocity times `dt`, clamps `position.y` to `world.height - radius` on floor contact, reflects `velocity.y` with factor 0.5 and zeroes `velocity.y` when its absolute value is below 1. No `id`, `density`, `material`, `sleeping`, `angle`, `angularVelocity`, `mass`, `inertia`, `bodyOutline`, `wakeBody` or `MATERIALS` exists in the file.
- `js/world.js` holds `createWorld(seed, width, height)`, `createOpeningState(world)` and `stepWorld(world)`. `createWorld` sets `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }` and empty `particles`, `constraints` and `bodies` arrays. `createOpeningState` calls `makeFallingCircle` three times with three arguments each, at lines 35 to 37. `stepWorld` runs two substeps of `integrateParticles`, `stepFallingBodies(world, dt)`, `solveClothConstraints`, `collideParticles` and `collideBodies`, then increments `world.tick`. No `pullGrab`, no `world.grab` and no `world.nextId` exists in the file.
- `js/world.js` `collideBodies(world)` at line 74 clamps each body inside the side walls and reflects `velocity.x` with an absolute value flip. On floor contact the function sets `position.y` to `world.height - radius` and reads or writes no velocity. The function stays unchanged in this phase.
- `js/render.js` `drawWorld(ctx, world, width, height)` draws each body with `ctx.arc(body.position.x, body.position.y, body.radius, 0, Math.PI * 2)` at line 29 and fills it. The function reads no outline helper and no angle. This phase leaves `js/render.js` unchanged.
- `js/main.js` calls `stepWorld(world)` from the frame loop and `drawWorld` each frame. `js/app.js` reads `world.bodies.length` for the counter. Neither file changes in this phase.
- `check.mjs` is a determinism only script. It builds the opening world twice from `SEED`, steps each world 600 ticks, compares particle and body positions between the two worlds, and prints `ok`. The script asserts no mass, no inertia, no grab behavior and no event behavior.
- No `events` module exists under `js/`. No file under `js/` reads `bodyOutline`, `wakeBody`, `sleeping`, `density`, `material` or `id` on a body.

**Read first (do not invent):**

- `docs/requirements.md` items 15, 16, 17 and 22 for angle, angular velocity, mass, inertia, gravity, damping and floor and wall contact.
- `js/bodies.js` lines 1 to 22 for the maker copy of position, the gravity application and the floor clamp with restitution 0.5 and rest threshold 1.
- `js/world.js` lines 4, 16 to 39, 73 to 100 for the import, the settings values, the three opening calls and the substep order.
- `js/render.js` lines 26 to 31 for the direct body drawing in this phase.
- `check.mjs` lines 1 to 37 for the determinism script shape.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` for the fast gate and the browser load gate.
- `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` section 2 for the hard invariants.

**Build plan:**

1. `js/bodies.js`, `makeFallingCircle`. Change the signature from `makeFallingCircle(world, position, radius)` to `makeFallingCircle(world, position, radius, density = 1)`. Compute `mass = density * Math.PI * radius * radius` and `inertia = 0.5 * mass * radius * radius`. Return and append `{ kind: "circle", position: {x: position.x, y: position.y}, velocity: {x: 0, y: 0}, angle: 0, angularVelocity: 0, radius, density, mass, inertia }`. Field order in the object literal follows the sentence order. The maker adds no `id`, no `material` and no `sleeping` field. The maker performs no density validation. Callers pass a positive density or accept the default 1.
2. `js/bodies.js`, file header and constants. Change the header comment to one sentence naming rigid circle bodies in the world. Add two module constants above the maker: `const FLOOR_FRICTION = 0.4;` and `const FLOOR_RESTITUTION = 0.2;`. The constants stay module private with no export.
3. `js/bodies.js`, `stepRigidBodies(world, dt)`. Delete `stepFallingBodies` and add `stepRigidBodies` with the exact behavior in this step. For each body in `world.bodies`, in array order:
   - Add gravity: `body.velocity.y += world.settings.gravityY * dt`.
   - Apply damping: `body.velocity.x *= world.settings.damping`, `body.velocity.y *= world.settings.damping` and `body.angularVelocity *= world.settings.damping`.
   - Advance position and angle: `body.position.x += body.velocity.x * dt`, `body.position.y += body.velocity.y * dt` and `body.angle += body.angularVelocity * dt`. No angle normalization step runs.
   - Resolve the floor contact when `body.position.y + body.radius > world.height`. Set `body.position.y = world.height - body.radius`. Let `normalVelocity` hold `body.velocity.y` before the normal impulse. When `normalVelocity > 0`, set `body.velocity.y = -FLOOR_RESTITUTION * normalVelocity` and set `normalImpulse = (1 + FLOOR_RESTITUTION) * normalVelocity * body.mass`. When `normalVelocity <= 0`, set `normalImpulse = 0` and write no `velocity.y` value.
   - Apply floor friction in the same contact branch. Let `slipVelocity = body.velocity.x - body.angularVelocity * body.radius`. Compute `desiredImpulse = -slipVelocity / (1 / body.mass + body.radius * body.radius / body.inertia)`. Clamp the impulse magnitude to `FLOOR_FRICTION * normalImpulse`: when `desiredImpulse > FLOOR_FRICTION * normalImpulse` use the positive limit value, and when `desiredImpulse < -FLOOR_FRICTION * normalImpulse` use the negative limit value. Apply `body.velocity.x += frictionImpulse / body.mass` and `body.angularVelocity += -body.radius * frictionImpulse / body.inertia`.
   - Apply the rest threshold after the normal impulse and before the friction impulse when the absolute value of `body.velocity.y` is below 1: set `body.velocity.y = 0`. The threshold value 1 carries over from the starting floor bounce in `js/bodies.js` line 19.
   - The function writes no side wall contact. `collideBodies` in `js/world.js` owns the side walls in this phase.
4. `js/world.js`, import and call. Change line 4 to import `stepRigidBodies` in place of `stepFallingBodies` from `./bodies.js`. Change line 94 to call `stepRigidBodies(world, dt)` in the same substep position between `integrateParticles` and `solveClothConstraints`. No other line in `js/world.js` changes. `collideBodies` keeps the floor position clamp at lines 83 to 85. The clamp writes the same `position.y` value that the floor contact in step 3 writes, and the clamp reads and writes no velocity.
5. `check.mjs`, rigid fields and formulas. Import `makeFallingCircle` from `./js/bodies.js` in place of the side effect import on line 5. After the determinism loop and its assertions, add one maker block: create a world with `createWorld(SEED, 960, 540)`, call `makeFallingCircle(world, {x: 100, y: 100}, 20, 2)` and assert `density` equals 2, `mass` equals `2 * Math.PI * 400`, `inertia` equals `0.5 * mass * 400` and `angle` and `angularVelocity` equal 0. Compute the expected values in the script from the formulas. Assert with a tolerance of `1e-9` relative to each expected value.
6. `check.mjs`, floor friction and settle. In the same script and after step 5, add one floor block: create a world with `createWorld(SEED, 960, 540)`, call `makeFallingCircle(world, {x: 200, y: 520}, 20)` so the circle bottom starts at the floor height 540, set `body.velocity.x = 60` and `body.angularVelocity = 0`, so the contact point slip `body.velocity.x - body.angularVelocity * body.radius` starts at 60. Step the world 10 ticks with `stepWorld`. Assert the slip magnitude is below 30 and `body.angularVelocity` is above 0. Floor friction moves slip into spin: the friction impulse lowers `velocity.x`, raises `angularVelocity` and cuts the slip within the first ticks, while damping over 20 substeps cuts a friction free slip from 60 only to about 49 and leaves `angularVelocity` at 0. Then step the world 590 further ticks, 600 ticks in total. Assert `body.position.y` equals `540 - 20` within `1e-9` and `body.velocity.y` equals 0 at the final tick. The block proves floor friction and a resting floor position. The existing determinism assertions in `check.mjs` stay unchanged and keep passing.
7. `docs/requirements.md` and `README.md`. No edit in this phase. Requirement items 15, 16, 17 and 22 describe the behavior in step 3 in general terms and need no wording change for a floor only contact. `docs/bodies.md` belongs to B3 in `full-plan.md` and no page is created here.

**Callers / wiring to update:**

- `js/world.js` line 4 - import `stepRigidBodies` in place of `stepFallingBodies`.
- `js/world.js` line 94 - call `stepRigidBodies(world, dt)` in place of `stepFallingBodies(world, dt)`.
- `js/world.js` lines 35 to 37 - the three opening calls keep three arguments and receive the default density 1. No edit to those lines.
- `check.mjs` line 5 - import `makeFallingCircle` by name from `./js/bodies.js`.
- `js/render.js`, `js/main.js` and `js/app.js` - no edit. Each file reads `position`, `radius` or `world.bodies.length` and the rigid fields change none of those reads.

**Config / schema / migrations:**

- None. No config key, schema, migration or generated file adds in this phase.
- Retained records: none. The new body fields `angle`, `angularVelocity`, `density`, `mass` and `inertia` live on the in memory body object in `world.bodies`. The step in B1 reads `mass` and `inertia` for the floor friction impulse and reads `density` through no step code past the maker formulas. No field gains a second store, a serialized copy or a receipt.

**Touched files:**

<!-- touched-files:start -->
- `js/bodies.js` - changed: rigid circle fields from `makeFallingCircle` with a density argument, `stepRigidBodies` with gravity, damping, angle advance and the floor contact at friction 0.4 and restitution 0.2, `stepFallingBodies` deleted.
- `js/world.js` - changed: the import on line 4 and the body step call on line 94.
- `check.mjs` - changed: named import of `makeFallingCircle`, rigid field and formula assertions, floor friction and settle assertions.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**

- `js/world.js` changes in this phase cover the import and the body step call only. `full-plan.md` assigns the body step edit inside `stepWorld` to B1. No coordinator resolution gates this edit in this serial run. `js/vec2.js` stays untouched.
- Bodies keep `position` and `velocity` fields with the starting names and plain `{x, y}` values.
- `makeFallingCircle` stays the one circle maker. No second circle maker and no polygon maker enter `js/bodies.js` in this phase.
- No `id`, `material` or `sleeping` field, no `MATERIALS` table, no `bodyOutline` function and no `wakeBody` function enters the tree in this phase. B3 creates those names at the solver phase.
- No build step, backend, dependency, external asset or absolute asset path.
- All randomness comes from `js/rng.js` through the seeded generator in `createWorld`. No `Math.random` call enters the core.
- Permanent comments and `docs/` prose name no plan and no phase.

**Tests:**

- Changed: `check.mjs`. The determinism assertions stay in place. The maker block in build step 5 asserts density, mass, inertia, angle and angular velocity. The floor block in build step 6 asserts a slip magnitude below 30 and a positive angular velocity after 10 ticks, then a resting center one radius above the floor and a zero vertical velocity after 600 ticks. The script adds zero new test functions. Assertions run as top level statements in the one script, within the REPO-RULES section 3a budget.
- Fast gate: `node check.mjs`, `node --check` on each file under `js/`, `python3 -m py_compile serve.py` and `git diff --check`.
- Conditional gate: browser load, because the body step in `js/world.js` and the step code in `js/bodies.js` change. Serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock, open the page at desktop width and at phone width, confirm the counters move, confirm zero console errors and view a screenshot at each width.
- Slow gate: none.

**Acceptance test:**

- Executor: agent.
- Run `node check.mjs` and confirm the script prints `ok` with no thrown error.
- Serve the root and open the page. Confirm the tick counter advances, the body counter reads 3, the opening circles fall and rest on the floor with each circle center one radius above the floor line, and the console holds zero errors. Repeat the load check at phone width.

**Completion checklist (gate):**

- [ ] Gate level standard requirements pass, with the fast gate green and the browser load gate green.
- [ ] `makeFallingCircle(world, position, radius, density = 1)` returns angle 0, angular velocity 0, the passed density, mass from density times pi times radius squared and inertia from one half times mass times radius squared.
- [ ] `stepRigidBodies` applies gravity and damping from `world.settings`, advances angle and resolves the floor contact with friction 0.4 and restitution 0.2. `stepFallingBodies` no longer exists and no caller references the deleted name.
- [ ] No `id`, `material`, `sleeping`, `MATERIALS`, `bodyOutline` or `wakeBody` name exists under `js/` after the change.
- [ ] `node check.mjs` prints `ok`. The receipt reports test functions added 0 and deleted 0.
- [ ] Browser load shows the opening circles at rest on the floor at desktop width and at phone width with zero console errors.
- [ ] Safety commit on branch `plan-b` with a revision bound verification receipt.
- [ ] On passing evidence the advancer compresses this file into `phases/done/<id>-<title>.md` as a frozen contract and flips the `full-plan.md` row for B1 to `done`.

**Exit:** Every body is a rigid circle from `makeFallingCircle`, integrates in the one body step under gravity and damping, carries angle and angular velocity, rests one radius above the floor with floor friction applied, and replays identically from one seed.
