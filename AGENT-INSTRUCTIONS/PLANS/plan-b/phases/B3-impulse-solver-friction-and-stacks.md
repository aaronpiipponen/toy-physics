## Phase B3 - Impulse solver, friction and stacks

**Status:** active.
**Depends on:** B2 (`phases/done/B2-spatial-hash-and-sat-contacts.md`).
**Scope:** add material friction and restitution and a pair lookup in `js/bodies.js`; add sleeping state, `wakeBody` rest-timer reset, `updateBodySleep` and sleeping-body integration skip in `js/bodies.js`; add `js/solver.js` with the deterministic contact-order impulse solver, per-material-pair friction and restitution, off-center normal and friction impulses that change angle and angular velocity, positional correction and moving-contact wake; call the solver and sleep update in `stepWorld`; extend `check.mjs` inline assertions; create `docs/bodies.md`.
**Gate level:** standard - bounded rigid-body behavior in the DOM-free core with no durable state, config key or security seam; targeted headless assertions, the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles per-material contact response, rotation from off-center contacts, sleeping, stack resting and the grabbed body's collision. It adds no material tuning UI, no contact cache, no solver iteration setting, no wake-on-support-removal logic beyond contact with a moving body, no sleeping persistence, and no new body maker or shape validator. An unknown material name throws from the makers and from `materialPair`.

**Current state (verified):**
- `js/bodies.js` - header line 1 names rigid bodies (circles and polygons), their materials, bounds and floor contact. `MATERIALS = { default: { color: "#ececf2" } }`. `FLOOR_FRICTION = 0.4` and `FLOOR_RESTITUTION = 0.2` are private constants. `makeFallingCircle(world, position, radius, density = 1, material = "default")` and `makePolygon(world, position, vertices, density = 1, material = "default")` append bodies `{ id, kind, position, velocity, angle, angularVelocity, radius or vertices, density, material, mass, inertia, sleeping: false }`; there is no rest timer. Both throw on a material not in `MATERIALS`. `bodyOutline`, `bodyBounds` and `wakeBody(body)` (sets `sleeping = false`) are exported. `stepRigidBodies(world, dt)` applies gravity, damping and integration to every body with no sleeping skip, then clamps the floor with `bodyBounds(body).maxY` and applies floor restitution and friction.
- `js/world.js` - `createWorld(seed, width, height)` returns `{ seed, rng, tick, width, height, nextId, grab, recordedEvents, settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }, particles, constraints, bodies, contacts: [] }`. `pullGrab(world)` calls `wakeBody(target)` and eases a body's velocity toward the grab point without setting its position. `stepWorld(world)` runs two substeps of `integrateParticles`, `pullGrab`, `stepRigidBodies(world, dt)`, `detectBodyContacts(world)`, `solveClothConstraints`, `collideParticles`, `collideBodies`. `detectBodyContacts` fills `world.contacts` from `findCandidatePairs` and `satContact`. `collideBodies` clamps side walls with x-velocity reflection and clamps the floor.
- `js/hash.js` - `HASH_CELL_SIZE = 64` and `findCandidatePairs(bodies, cellSize = HASH_CELL_SIZE)` return ordered candidate pairs. `js/sat.js` - `satContact(a, b)` returns a contact `{ a, b, normal, penetration, points }` with ordered ids, unit normal from `a` toward `b`, and one or two world-space contact points. There is no `js/solver.js`.
- `js/vec2.js` - pure helpers `add`, `sub`, `scale`, `dot`, `length`, `distance`; it is not edited by this phase.
- `check.mjs` - top-level inline assertions in one file, no test framework. Imports `bodyBounds`, `bodyOutline`, `makeFallingCircle`, `makePolygon` from `js/bodies.js`, `findCandidatePairs` from `js/hash.js`, `satContact` from `js/sat.js`; existing assertions cover ids, 600-tick determinism, circle and polygon outline, mass and inertia, density, floor rest, grab wake and pull, recorded events, SAT contacts, `world.contacts` and hash scaling, then prints `ok`.
- `js/render.js` - reads `MATERIALS[body.material].color` for every body; no change needed.
- Docs exist only as `docs/requirements.md`; `docs/bodies.md` does not exist. The workspace has no documentation checker (`AGENT-INSTRUCTIONS/LOCAL/docs-tools.md`).

**Read first (do not invent):**
- `docs/requirements.md` items 20, 21, 22, 23, 24, 25, 26, 28, 30 (the clause that a grabbed body keeps colliding) and 67.
- `js/bodies.js`, `js/world.js`, `js/hash.js`, `js/sat.js`, `js/vec2.js`, `js/render.js` and `check.mjs` - the symbols above.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/done/B2-spatial-hash-and-sat-contacts.md` - the contact contract this phase consumes.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/autonomous-decisions.md` item 1 - body-side `js/world.js` edits are allowed in this serial run.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` and `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

**Build plan:**
1. `js/bodies.js`, `MATERIALS` and `materialPair`:
   - Replace `MATERIALS` with:
     ```js
     export const MATERIALS = {
       default: { color: "#ececf2", friction: 0.4, restitution: 0.2 },
       rubber: { color: "#e05a5a", friction: 0.9, restitution: 0.6 },
       ice: { color: "#5ac8e0", friction: 0.1, restitution: 0.05 },
     };
     ```
     The three colors are distinct from each other and from the page background `#232434`. Update its doc comment to state that each entry carries a display color, friction and restitution.
   - Export `materialPair(materialA, materialB)`: look up both names in `MATERIALS` as own entries with `Object.hasOwn(MATERIALS, name)` and throw `unknown material: <name>` for an absent entry. Return `{ friction: Math.sqrt(a.friction * b.friction), restitution: Math.max(a.restitution, b.restitution) }`. Document the lookup and the combination in its doc comment.
   - Keep `FLOOR_FRICTION = 0.4` and `FLOOR_RESTITUTION = 0.2` for body-floor contact in `stepRigidBodies`.
   - Update the header line to include sleeping: `// Rigid bodies (circles and polygons), their materials, bounds, floor contact and sleeping for the world.`
2. `js/bodies.js`, sleeping:
   - Import `length` from `./vec2.js`.
   - Export constants with doc comments naming units: `SLEEP_LINEAR_SPEED = 2` (world units per second), `SLEEP_ANGULAR_SPEED = 0.05` (radians per second), `SLEEP_TIME = 0.5` (seconds).
   - Add `restTime: 0` to the body objects created by `makeFallingCircle` and `makePolygon`.
   - `wakeBody(body)` sets `body.sleeping = false` and `body.restTime = 0`.
   - Export `updateBodySleep(world, dt)`: for each body in `world.bodies`, if `world.grab !== null && world.grab.target === body`, set `body.sleeping = false` and `body.restTime = 0` and continue. If `body.sleeping` is true, continue. When `length(body.velocity) <= SLEEP_LINEAR_SPEED && Math.abs(body.angularVelocity) <= SLEEP_ANGULAR_SPEED`, add `dt` to `body.restTime`; once `body.restTime >= SLEEP_TIME`, set `body.sleeping = true`, `body.velocity.x = 0`, `body.velocity.y = 0` and `body.angularVelocity = 0`. Otherwise set `body.restTime = 0`.
   - In `stepRigidBodies(world, dt)`, skip each body with `if (body.sleeping) continue;` before gravity and integration.
3. `js/solver.js` - create the impulse solver module; header sentence naming the impulse contact solver. Import `materialPair`, `SLEEP_ANGULAR_SPEED`, `SLEEP_LINEAR_SPEED` and `wakeBody` from `./bodies.js`, and use existing helpers from `./vec2.js` (`add`, `sub`, `scale`, `dot`, `length`) for vector work. Define private module constants `RESTITUTION_SPEED_THRESHOLD = 1` (world units per second) and `POSITION_CORRECTION = 0.8`, and a private `cross(vectorA, vectorB)` returning `vectorA.x * vectorB.y - vectorA.y * vectorB.x`. Export `CONTACT_SLOP = 0.05` (world units) and `solveContacts(world)`. Export each carries a doc comment per the style guide:
   - Sort `world.contacts` in place by `a.id`, then `b.id`, so resolution order derives from body ids.
   - For each contact, first handle sleep: if both bodies are sleeping, skip the contact. If exactly one is sleeping and the other is awake with `length(awake.velocity) > SLEEP_LINEAR_SPEED` or `Math.abs(awake.angularVelocity) > SLEEP_ANGULAR_SPEED`, call `wakeBody(sleeping)`.
   - Compute `invMass = body.sleeping ? 0 : 1 / body.mass` and `invInertia = body.sleeping ? 0 : 1 / body.inertia` for each body after the wake step. Sleeping bodies act as static. Look up `materialPair(a.material, b.material)`.
   - For each point in `contact.points` order, with `rA = point - a.position` and `rB = point - b.position`, compute the velocity at the point on each body as `{ x: body.velocity.x - body.angularVelocity * r.y, y: body.velocity.y + body.angularVelocity * r.x }` and `vRel = vB - vA`. Only when `vn = dot(vRel, normal) < 0` does the point receive impulses: set restitution to `0` if `vn > -RESTITUTION_SPEED_THRESHOLD` and to the pair restitution otherwise; compute `denom = invMassA + invMassB + invInertiaA * cross(rA, normal)^2 + invInertiaB * cross(rB, normal)^2`, `j = -(1 + restitution) * vn / denom`, and apply impulse `J = normal * j` with `a.velocity -= J * invMassA`, `a.angularVelocity -= cross(rA, J) * invInertiaA`, `b.velocity += J * invMassB`, `b.angularVelocity += cross(rB, J) * invInertiaB`. Then, still at that point, recompute the point relative velocity, set `tangent = { x: -normal.y, y: normal.x }`, `vt = dot(vRel, tangent)`, compute the tangent denominator the same way with `tangent`, `jt = -vt / denomTangent`, clamp `jt` to `-material.friction * j` through `material.friction * j`, and apply `Jt = tangent * jt` with the same velocity and angular updates. When `vn >= 0`, apply neither normal nor friction impulse at that point.
   - After the contact's points, apply positional correction once to every contact not skipped as both sleeping: `correction = Math.max(penetration - CONTACT_SLOP, 0) * POSITION_CORRECTION`; move `a.position -= normal * correction * invMassA / (invMassA + invMassB)` and `b.position += normal * correction * invMassB / (invMassA + invMassB)`. At least one body of a non-skipped contact is awake, so the inverse-mass sum is positive. Positional correction changes no velocity.
4. `js/world.js`, wiring:
   - Import `solveContacts` from `./solver.js`. Add `updateBodySleep` to the existing `js/bodies.js` import list.
   - In `stepWorld`, call `solveContacts(world)` directly after `detectBodyContacts(world)` and call `updateBodySleep(world, dt)` directly after `collideBodies(world)`, in each substep. Keep every other substep call in its current order.
   - Do not edit `createOpeningState`, `integrateParticles`, `pullGrab`, `collideParticles`, the cloth constraint pass or `collideBodies`.
5. `js/render.js` - no change.
6. `check.mjs` - update the header comment to name materials, impulses, sleeping and stacks. Import `materialPair` from `js/bodies.js`. Keep every existing assertion and append inline assertions, with no new test functions. Every new world in these assertions is created with `createWorld(SEED, 960, 540)`:
   - `materialPair("default", "default")` gives friction `0.4` and restitution `0.2`; `materialPair("rubber", "rubber")` gives `0.9` and `0.6`; `materialPair("ice", "rubber")` gives `Math.sqrt(0.1 * 0.9)` and `0.6`; `materialPair("ice", "unknown")` throws.
   - Bounce difference: create `defaultBounceWorld` and `rubberBounceWorld` with `createWorld(SEED, 960, 540)`. In each, add a radius-10 circle at `{ x: 700, y: 200 }` with `velocity = { x: 60, y: 0 }` and a radius-10 circle at `{ x: 713, y: 200 }` with `velocity = { x: -60, y: 0 }`; for the rubber world pass `"rubber"` as the fifth argument to `makeFallingCircle` for both circles, and leave the default world on the default material. Run one `stepWorld` tick on each and assert that each pair has positive separating relative x speed (second circle's `velocity.x` minus first circle's `velocity.x`) and that the rubber pair's separating relative x speed is the larger one.
   - Off-center rotation: create a world, a 20-unit square at `{ x: 700, y: 300 }` using the existing `squareVertices`, and a radius-10 circle at `{ x: 684, y: 305 }` with `velocity.x = 120`; after one `stepWorld` tick the square has `Math.abs(square.angularVelocity) > 1e-6`, and after a second tick `Math.abs(square.angle) > 1e-9`.
   - Stack settle, sleep and hold: create a world and place two 20-unit squares at `{ x: 700, y: 530 }` (bottom) and `{ x: 700, y: 510 }` (top) using `squareVertices`. Run 300 `stepWorld` ticks, assert both are sleeping, record both positions, run 60 more ticks, and assert both positions are unchanged and both remain sleeping.
   - Sleeping skip and wake: create a world, place a radius-10 circle at `{ x: 700, y: 300 }`, set `sleeping = true`, run one `stepWorld` tick, and assert its position is still exactly `{ x: 700, y: 300 }` and it is still sleeping. Then create a second world, place a radius-10 circle at `{ x: 700, y: 530 }` with `sleeping = true`, place a radius-10 circle at `{ x: 685, y: 530 }` with `velocity.x = 120`, run one `stepWorld` tick, and assert the sleeping circle is awake (`sleeping === false`) and has `velocity.x > 0`.
   - Held grab collision: create a world and two radius-15 circles at `{ x: 600, y: 525 }` (`held`) and `{ x: 650, y: 525 }` (`block`), set `world.grab = { target: held, point: { x: 720, y: 525 } }`, run 180 `stepWorld` ticks, and on every tick assert `held.sleeping === false` and, whenever `satContact(held, block)` is not `null`, `penetration <= 0.5`. Assert the pair contacted at least once during the run.
7. `docs/bodies.md` - create the page; no other `docs/` page changes. The page has one H1 `# Rigid bodies and collision`, a one-sentence opening paragraph of at most 30 words stating what the page covers, and H2 sections describing the built behavior in present tense:
   - body shapes and fields for circles and polygons, mass and inertia, `bodyOutline` and `bodyBounds`, floor and wall contact values;
   - the `MATERIALS` table with color, friction and restitution for `default`, `rubber` and `ice`, the `materialPair` geometric-mean friction and maximum restitution combination, and the throw on an unknown material;
   - the spatial hash cell size, candidate-pair ordering, SAT contact fields and `world.contacts`;
   - the impulse solver's id ordering, normal and friction impulse with angular terms from contact offset, restitution speed threshold `1`, friction clamp and positional correction slop `0.05` and fraction `0.8`, plus the substep order;
   - sleeping thresholds `2` world units per second, `0.05` radians per second and `0.5` seconds, the integration skip, static treatment while asleep, waking on contact with a moving body and the never-sleeping grab target.
   Follow `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`: present tense, no plan or phase names, no before or after wording, no semicolons, no em dashes or spaced hyphens, code fences language-tagged if used, no links to files that do not exist. No other `docs/` page is touched because `docs/requirements.md` already states this behavior and `README.md` names the playground rather than its solver.

**Callers / wiring to update:**
- `js/bodies.js` `MATERIALS` - every body maker validates against it and `js/render.js` reads its `color` entry; keep `default` color `#ececf2`.
- `js/bodies.js` `makeFallingCircle`, `makePolygon` - add `restTime: 0`; signatures stay unchanged.
- `js/bodies.js` `stepRigidBodies` - skip sleeping bodies; floor contact unchanged.
- `js/bodies.js` `wakeBody` - reset `restTime`; signature stays `wakeBody(body)`.
- `js/world.js` `stepWorld` - add `solveContacts(world)` after `detectBodyContacts` and `updateBodySleep(world, dt)` after `collideBodies` in each substep; `pullGrab` already calls `wakeBody` on the grabbed body.
- `js/solver.js` - imports `materialPair`, `SLEEP_LINEAR_SPEED`, `SLEEP_ANGULAR_SPEED` and `wakeBody` from `js/bodies.js` and the existing vector helpers from `js/vec2.js`; exports `CONTACT_SLOP` and `solveContacts(world)`, called only from `stepWorld`.
- `check.mjs` - imports and inline assertions above; existing assertions stay.
- `docs/bodies.md` - new page; no code imports it.

**Config / schema / migrations:**
- None. No world settings or config keys are added. `restTime` is transient per-body runtime state consumed only by `updateBodySleep`; `sleeping` already exists; `world.contacts` already exists. No retained records.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/bodies.js` - changed: `MATERIALS` with friction, restitution and colors; `materialPair`; sleep constants, `restTime`, `wakeBody`, `updateBodySleep`, sleeping skip in `stepRigidBodies`; module header.
- `js/solver.js` - created: impulse solver with normal and friction impulses, angular terms, positional correction and moving-contact wake.
- `js/world.js` - changed: `solveContacts` and `updateBodySleep` calls in `stepWorld` and their imports.
- `check.mjs` - changed: material-pair, bounce, off-center rotation, stack sleep and hold, sleep skip and wake, and held-grab collision inline assertions.
- `docs/bodies.md` - created: rigid body, material, contact, solver and sleeping behavior.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- `js/world.js` changes are body-side only: the imports, the `solveContacts(world)` call directly after `detectBodyContacts(world)`, and the `updateBodySleep(world, dt)` call directly after `collideBodies(world)`. Do not change particle integration, `pullGrab`, the cloth constraint pass, `collideParticles`, `detectBodyContacts` or the existing order of any other call. `js/vec2.js` is not edited.
- No build step, backend, dependency, external asset or absolute path. All randomness stays in `js/rng.js`; no `Math.random` in the core.
- Contacts resolve in an order derived from body identity, `a.id` then `b.id`; contact points keep their SAT order. No iteration over unordered sets or maps decides impulse order.
- `MATERIALS` is the one material table; each entry carries a display color, friction and restitution. Colors are distinct from each other, from `default` `#ececf2` and from the page background `#232434`. An unknown material throws in the makers and in `materialPair`; no fallback material.
- One body maker per shape kind and `bodyOutline` remains the one outline source. No contact cache, solver setting, material editor, legacy format or speculative recovery branch is added.
- Sleeping bodies skip integration and act static in the solver until woken by `wakeBody`, by `pullGrab`, or by contact with an awake body moving above the sleep thresholds. The grab target never sleeps. Sleeping does not persist in a saved scenario.
- Permanent comments and `docs/bodies.md` never name a plan, phase, ticket or history; every comment and doc statement describes present code only. No docs page other than `docs/bodies.md` changes.
- Test budget: inline assertions only, zero new test functions; existing check.mjs assertions stay.

**Tests:**
- New/changed/deleted: `check.mjs` inline assertions only; zero new test functions, no deleted assertions. Adds material pair values and throw, material-pair bounce difference, off-center impulse rotation (angular velocity and angle), two-square stack settle, sleep and hold, sleeping integration skip and moving-contact wake, and held-body collision penetration bound with the grab target awake.
- Test budget (REPO-RULES §3a): 0 new test functions (maximum 3, not a quota).
- Fast gate: `node check.mjs`, `node --check` per `js/` file including `js/solver.js`, `python3 -m py_compile serve.py`, `git diff --check`, plus a changed-file reread of `docs/bodies.md`.
- Conditional gates: browser load, because `js/bodies.js` and `js/world.js` change. Serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` (8911) under the `toy-physics-serve` lock with the PID of the started server captured; open the page at desktop 1280x800 and phone 390x844 widths, confirm the tick advances, counters move, the three opening circles fall and rest on the floor, and the console and page have zero errors; stop only the server started in this session and release the lock. No documentation checker exists (`AGENT-INSTRUCTIONS/LOCAL/docs-tools.md`).
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- 1. Run `node check.mjs` and confirm it prints `ok` with exit code 0.
- 2. Run the browser load gate above and confirm the counters advance, the opening circles rest on the floor, and zero console and page errors appear at both widths.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `MATERIALS` has `default`, `rubber` and `ice` with distinct colors, friction and restitution; `materialPair` returns the geometric-mean friction and maximum restitution and throws on an unknown material.
- [ ] `solveContacts` resolves `world.contacts` in `a.id` then `b.id` order with normal and friction impulses, angular velocity and angle changes from off-center contacts, and positional correction; sleeping bodies skip integration and act static.
- [ ] A stack settles, sleeps and holds its positions; a sleeping body wakes on contact with a moving body; the grab target never sleeps and a held body collides without overlapping past penetration `0.5`.
- [ ] `stepWorld` calls `solveContacts` directly after `detectBodyContacts` and `updateBodySleep` directly after `collideBodies`, with every other call in its existing order.
- [ ] Named assertions pass and the browser load shows the opening circles at rest with zero errors at desktop and phone widths.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and justified affected browser-load gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; no slow gates.
- [ ] `docs/bodies.md` is created, accurate to the built code, follows the documentation style guide, and no other `docs/` page is stale or wrong; none refers to a plan.
- [ ] Safety commit on branch `plan-b` with a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/B3-impulse-solver-friction-and-stacks.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: B3 is the last planned implementation phase. The next row is the closing survey `SV`, which has no phase document and is not detailed. Leave the `SV` and `UT` rows as they are and report the implementation phases complete to the orchestrator.

**Exit:** rigid-body contacts resolve by impulse in body-id order with per-material-pair friction and restitution, off-center contacts rotate bodies, stacks settle and sleep, sleeping bodies wake on contact with a moving body, a grabbed body keeps colliding, and `docs/bodies.md` describes the built behavior.
