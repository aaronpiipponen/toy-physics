## Phase B3 - Impulse solver, friction and stacks

**Status:** active.
**Depends on:** `phases/done/B2-spatial-hash-and-sat-contacts.md` (frozen contract, verified at `e635482`), `phases/done/B1-rigid-bodies-in-the-step-core.md`, `phases/done/B1r2-rigid-circle-id.md` and `phases/done/B1r3-snapshot-body-angle.md`.
**Scope:** Wire the B2 narrowphase into the substep through one impulse solver in `js/collision.js`: sequential normal and friction impulses at the contact point in deterministic id-pair order, per-material-pair friction and restitution from a `MATERIALS` table in `js/bodies.js`, positional separation of overlapping pairs, sleeping bodies that skip integration and wake on contact with a moving body, and a grab target that never sleeps and keeps colliding. Create `docs/bodies.md` describing rigid bodies, materials, collision and sleeping as built. No new body kind, maker, outline read, debug toggle, scenario serialization or preset is added.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config migration or security seam. Targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** This phase handles body-to-body contact response only. It does not handle particle-to-body contact, cloth interaction, a second material, debug draw toggles or scenario serialization, because the later plans and the release merge own those seams. Restitution applies only above an approach speed of 1 unit per second, so resting contacts do not jitter; no recovery branch, slop value or sleeping-body island logic is added. An unknown material name raises a clear error from both makers.

**Current state (verified):**
- `js/bodies.js:83` - `stepRigidBodies(world, dt)` applies gravity, damping, position and angle advance (`js/bodies.js:85` to `js/bodies.js:90`) and the floor response (`js/bodies.js:91` to `js/bodies.js:97`, restitution 0.2, friction factor 0.6, rest cutoff `|velocity.y| < 1`). No body carries `sleeping` or a rest timer, and no `wakeBody` or `MATERIALS` symbol exists (`js/bodies.js:4` and `js/bodies.js:26` accept the `material` argument unchecked).
- `js/collision.js:206` - `findContacts(bodies)` returns transient `{ a, b, normal, depth, point }` contacts in ascending id-pair order and has no production caller; `js/world.js:107` to `js/world.js:111` runs `integrateParticles`, `stepRigidBodies`, `solveClothConstraints`, `collideParticles`, `collideBodies` per substep with no solver call.
- `js/world.js:23` - settings are `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }`. `createWorld` at `js/world.js:27` carries `nextId: 1` and no `grab` field on this branch; the settled merged contract (`PLANS/shared/plan-c-coding-done+plan-b-coding-done.md`) gives the merged tree a `pullGrab` that sets a grab target velocity toward the grab point and never places the body, arriving at the release merge. This phase reads `world.grab` only through a null-safe target read and invents no pull machinery.
- `js/vec2.js:2` to `js/vec2.js:24` - pure helpers `add`, `sub`, `scale`, `dot`, `length`, `distance`. No cross or perpendicular helper exists.
- `check.mjs:127` to `check.mjs:199` - the B2 blocks assert the polygon maker, hash scaling and SAT contacts. No assertion resolves a contact, stacks bodies or sleeps a body.
- `docs/bodies.md` does not exist. `docs/requirements.md` items 20 to 26 and 30 (the held-body clause) and 39 state this phase's behavior.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/done/B2-spatial-hash-and-sat-contacts.md` - the frozen `findContacts` shape, ordering and depth rule the solver consumes unchanged.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-b-coding-done.md` - the merged grab semantics: `pullGrab` first in the substep, easing the target velocity toward the point, never setting position. The solver treats the grab target as immovable for impulses and positional correction and never lets it sleep, which is what keeps a held body colliding after the merge.
- `docs/requirements.md` items 20, 21, 23, 24, 25, 26 and the clause of item 30 that a held body keeps colliding.
- `js/bodies.js`, `js/collision.js`, `js/world.js`, `js/vec2.js`, `check.mjs` - the verified lines above.

**Build plan:**

1. `js/bodies.js`, materials and sleeping fields:
   - Add `export const MATERIALS = { default: { friction: 0.4, restitution: 0.2 } };` above `makeFallingCircle`, with the doc comment `/** Friction and restitution values by material name. */`.
   - In both makers, before any mass computation and before the `id` assignment, throw `new Error("unknown material " + material)` when `MATERIALS[material]` is undefined, so a rejected maker consumes no `id`.
   - Add `sleeping: false` and `restTimer: 0` to both body literals (after `material`, before `mass`).
   - Add `export function wakeBody(body)` setting `body.sleeping = false` and `body.restTimer = 0`, with the doc comment `/** Wake a body and clear its rest timer. */`.
2. `js/bodies.js`, `stepRigidBodies` - at the top of the per-body loop: when `world.grab && world.grab.target === body`, set `body.sleeping = false` and `body.restTimer = 0`; then `if (body.sleeping) continue;`. Gravity, damping, advance and the floor block stay byte-identical for awake bodies.
3. `js/collision.js`, `solveContacts` - add `export function solveContacts(world, dt)`:
   - Read `const grabTarget = world.grab ? world.grab.target : null;` once. Define local helpers: `invMass(body)` returns `0` when `body.sleeping || body === grabTarget`, else `1 / body.mass`; `invInertia(body)` likewise with `1 / body.inertia`; `cross(a, b)` returns `a.x * b.y - a.y * b.x`; `pointVelocity(body, r)` returns `{ x: body.velocity.x - body.angularVelocity * r.y, y: body.velocity.y + body.angularVelocity * r.x }`.
   - Pair values per contact: `friction = (MATERIALS[a.material].friction + MATERIALS[b.material].friction) / 2` and `restitution = Math.max(MATERIALS[a.material].restitution, MATERIALS[b.material].restitution)`. Import `MATERIALS` and `wakeBody` from `./bodies.js` beside the existing `bodyOutline` import at `js/collision.js:2`.
   - Run four passes. Each pass calls `findContacts(world.bodies)` fresh (positions changed by the previous pass) and resolves each contact in the returned order:
     - Wake rule: when exactly one of `a`, `b` is sleeping and `length(other.velocity) > 20`, call `wakeBody` on the sleeping body. When both are sleeping, skip the contact.
     - Positional correction: with `totalInv = invMass(a) + invMass(b)`, when `totalInv > 0` and `depth > 0`, move `a.position` by `scale(normal, -depth * invMass(a) / totalInv)` and `b.position` by `scale(normal, depth * invMass(b) / totalInv)`. Full depth is corrected in the pass that reports it; there is no slop or percent value.
     - Impulse: `rA = sub(point, a.position)`, `rB = sub(point, b.position)`, relative point velocity `rel = sub(pointVelocity(b, rB), pointVelocity(a, rA))`, `vn = dot(rel, normal)`. When `vn >= 0` or `totalInv` plus the angular terms is `0`, apply no impulse. Otherwise `denomN = invMass(a) + invMass(b) + cross(rA, normal) ** 2 * invInertia(a) + cross(rB, normal) ** 2 * invInertia(b)`, `e = -vn > 1 ? restitution : 0`, `jn = -(1 + e) * vn / denomN`. Apply `a.velocity -= normal * jn * invMass(a)` component-wise, `a.angularVelocity -= cross(rA, normal * jn) * invInertia(a)`, and the mirrored additions for `b` with `rB`.
     - Friction: recompute `rel` after the normal impulse, `tangent = { x: -normal.y, y: normal.x }`, `vt = dot(rel, tangent)`, `denomT` with `cross(r, tangent)` in place of `cross(r, normal)`. When `denomT > 0`, `jt = -vt / denomT` clamped to `[-friction * jn, friction * jn]`, applied with the same sign pattern along `tangent`.
   - Sleep update after the passes, per body in `world.bodies` order: when `body === grabTarget`, set `sleeping = false` and `restTimer = 0` and continue. When `length(body.velocity) < 5` and `Math.abs(body.angularVelocity) < 0.1`, add `dt` to `body.restTimer` and set `sleeping = true` when `restTimer >= 0.5`; otherwise set `restTimer = 0`. A body already sleeping keeps accumulating only while it remains under both thresholds and stays sleeping.
4. `js/world.js`, `stepWorld` - import `solveContacts` from `./collision.js` and call `solveContacts(world, dt)` immediately after `stepRigidBodies(world, dt)` in each substep (`js/world.js:108`). Substep order otherwise unchanged; `collideBodies` wall and floor clamps keep running after the solver.
5. `check.mjs` - add four blocks before `console.log("ok")`, extending the imports: `wakeBody` is not imported (the solver owns waking); add `solveContacts` to the `./js/collision.js` import:
   - Circle impulse: fresh world; `a = makeFallingCircle(world, { x: 100, y: 100 }, 10)`, `b = makeFallingCircle(world, { x: 115, y: 100 }, 10)`; set `a.velocity = { x: 0, y: 0 }` and `b.velocity = { x: -120, y: 50 }` (approach speed 120 along the normal, tangential speed 50). Call `solveContacts(world, FIXED_DT / SUBSTEPS)` once. Assert `b.velocity.x - a.velocity.x` is within 1 of `24` (restitution 0.2 of the 120 approach speed, equal masses, head-on centers), `a.velocity.x` is within 1 of `-72`, and the tangential relative velocity `b.velocity.y - a.velocity.y` has magnitude below 50 (friction 0.4 against the normal impulse reduces it). Assert the pair no longer overlaps: every contact `findContacts([a, b])` reports has `depth` within 0.001 of 0 or the list is empty after correction; assert `findContacts([a, b])` reports no contact with `depth > 0.001`.
   - Off-center impulse: fresh world; square points `[{x:-10,y:-10},{x:10,y:-10},{x:10,y:10},{x:-10,y:10}]`; `lower = makePolygon(world, { x: 100, y: 100 }, squarePoints)`, `upper = makePolygon(world, { x: 100, y: 115 }, squarePoints)` with `upper.velocity = { x: 0, y: 120 }`. Call `solveContacts(world, FIXED_DT / SUBSTEPS)` once. The contact point sits on the shared edge line x from 90 to 110 with the support rule picking the first extreme point, so the impulse acts off both centers: assert `Math.abs(lower.angularVelocity) > 0.01 || Math.abs(upper.angularVelocity) > 0.01`, and assert `upper.velocity.y` decreased from 120.
   - Stack and sleep: fresh world (960 by 540); `lower = makePolygon(world, { x: 200, y: 530 }, squarePoints)`, `upper = makePolygon(world, { x: 200, y: 508 }, squarePoints)`. Run `stepWorld(world)` for 1200 ticks. Assert `lower.position.y` within 3 of 530 and `upper.position.y` within 3 of 510, `length(lower.velocity) < 5` and `length(upper.velocity) < 5` (import `length` from `./js/vec2.js`), and `upper.sleeping === true`. Capture both `position.y` values, run 120 more ticks, and assert both are exactly unchanged.
   - Held body: fresh world; `held = makePolygon(world, { x: 100, y: 100 }, squarePoints)`, `other = makePolygon(world, { x: 200, y: 100 }, squarePoints)`; set `world.grab = { target: held, point: { x: 400, y: 100 } }`. For 240 ticks: set `held.velocity` toward the grab point each tick at speed 150 (`{ x: 150, y: 0 }` while `held.position.x < 400`, computed from the point minus position normalized times 150), then `stepWorld(world)`; after each tick assert `held.sleeping === false` and no contact from `findContacts([held, other])` has `depth > 0.01`. After the loop assert `held.position.x > 170` (the held body reached and pushed past the other square's original span) and `other.position.x > 200`.
   - Throw a clear error naming the value on any mismatch.
6. `docs/bodies.md` (created) - one developer page per `docs/` conventions: first paragraph one sentence stating the page covers rigid bodies, materials, collision and sleeping. Sections: rigid bodies (circles and convex polygons, angle, mass and inertia from shape and density, fixed-tick integration under gravity and damping, floor restitution 0.2 and friction factor 0.6 in the body step); materials (the `MATERIALS` table in `js/bodies.js`, the single `default` entry with friction 0.4 and restitution 0.2, pair friction as the mean of the two entries and pair restitution as the maximum, unknown names raising an error from both makers); collision (per-step spatial hash rebuilt each call, SAT contacts in ascending id-pair order, four sequential impulse passes with positional separation, friction clamped to the pair friction times the normal impulse, restitution only above 1 unit per second of approach speed, off-center impulses changing angular velocity); sleeping (speed under 5 units per second and angular speed under 0.1 radians per second for 0.5 seconds, sleeping bodies skip integration, a moving contact over 20 units per second wakes one, the grab target never sleeps). Values carry units. No plan or phase name appears. No other `docs/` page changes: `docs/requirements.md` items 20 to 26, 30 and 39 already state this behavior.

**Callers / wiring to update:**
- `js/world.js:4` - existing `./bodies.js` import unchanged; add the `./collision.js` import for `solveContacts` and the one substep call in step 4. `createOpeningState` keeps its three 3-argument `makeFallingCircle` calls; no caller passes a non-default material.
- `js/collision.js:2` - extend the `./bodies.js` import with `MATERIALS` and `wakeBody`. `candidatePairs` and `findContacts` keep their signatures and behavior byte-identical.
- `js/render.js` and `js/main.js` unchanged: sleeping bodies draw from the same `bodyOutline` read, and the HUD reads counters only. `wakeBody` has no caller outside `js/collision.js` in this phase.
- No serializer exists on this branch, so the new `sleeping` and `restTimer` fields and the material validation reach saved scenarios only at the release merge under the shared design with plan-d; this phase adds no serialization.

**Config / schema / migrations:**
- None. No settings key is added and `createWorld` settings stay `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }` (`js/world.js:23`). Solver constants (four passes, wake speed 20 units per second, sleep thresholds) are code constants in `js/collision.js`, not settings. Retained records: none. Contacts stay transient return values; `sleeping` and `restTimer` live on the body and are consumed by `stepRigidBodies` and `solveContacts` only.

**Touched files:**
<!-- touched-files:start -->
- `js/bodies.js` - changed: `MATERIALS` table with material validation in both makers, `sleeping` and `restTimer` fields, `wakeBody` added, `stepRigidBodies` skips sleeping bodies and wakes the grab target
- `js/collision.js` - changed: `solveContacts` added with sequential impulses, friction, positional correction and the sleep update; `MATERIALS` and `wakeBody` imports
- `js/world.js` - changed: `solveContacts(world, dt)` call after `stepRigidBodies` per substep and its import
- `check.mjs` - changed: circle impulse, off-center impulse, stack and sleep, and held-body blocks added in place, zero new test functions
- `docs/bodies.md` - created: rigid bodies, materials, collision and sleeping as built
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not rebuild `makeFallingCircle`, `makePolygon`, `bodyOutline`, `candidatePairs` or `findContacts`; the solver consumes the B2 contact shape and order unchanged.
- Do not change the floor restitution 0.2, friction factor 0.6 or rest cutoff in `stepRigidBodies` frozen by B1, and do not move the solver call anywhere but immediately after `stepRigidBodies` in the substep.
- Do not store contacts on the world, add a settings key, or add a second material. Pair values come from the one `default` entry through the stated mean and maximum rules.
- Do not invent pull machinery for `world.grab`: the solver only reads the target, treats it as immovable for impulses and correction, and never sleeps it. The pull itself arrives with the merged step order.
- Sleeping is body-local state only: no island graph, no wake propagation beyond the stated moving-contact rule, and no `sleeping` field on particles or constraints.
- No build step, backend, dependency, external asset or absolute path. Every asset path stays relative. All randomness from `js/rng.js`; this phase adds no random call.
- Permanent comments and `docs/bodies.md` never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` only, four blocks added in place as in step 5, zero new test functions (the script has none and this phase uses 0 of the 3 allowed). No existing check is deleted or weakened; the 600 tick twin-world equality must still pass with sleeping bodies in the opening scene.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/world.js` and `js/bodies.js` change and the opening circles now sleep at rest in the step loop. Serve under the `toy-physics-serve` lock per `AGENT-INSTRUCTIONS/LOCAL/gates.md`. Agent generation: not run, no agent files change.
- Slow gate (over two minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`, with the impulse, off-center, stack and held-body blocks passing beside every earlier block.
- Take the `toy-physics-serve` lock, then serve the root with `python3 serve.py --port <port>` on the port in `base_url` in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`. Open the page at desktop width and confirm the opening rigid circles render and rest on the floor exactly as before, the tick and body counters move, and the console carries no error. At phone width confirm zero console errors and moving counters. Stop only the server process this session started, by its own PID, while holding the lock. Never stop, kill or restart a listener this session did not start, and never kill by port or process name.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `MATERIALS` holds the one `default` entry (friction 0.4, restitution 0.2); both makers throw on an unknown material before consuming an `id`; every body carries `sleeping: false` and `restTimer: 0`; `wakeBody` clears both.
- [ ] `solveContacts` runs four fresh-contact passes after `stepRigidBodies` per substep in ascending id-pair order, applies position correction, normal impulse with pair restitution over 1 unit per second of approach, and friction clamped to pair friction times the normal impulse, and changes angular velocity on off-center impulses.
- [ ] Stacked squares settle at the floor and on each other and sleep; sleeping bodies skip integration and wake on contact with a body moving over 20 units per second; the grab target never sleeps and a held body pushed into another never overlaps past 0.01 units of depth.
- [ ] The opening scene still passes the 600 tick twin-world equality and rests byte-identically; substep order beyond the one inserted solver call is unchanged.
- [ ] Named checks pass and the browser load shows the opening circles at rest with zero console errors at desktop and phone widths.
- [ ] Test budget respected (REPO-RULES section 3a); receipt reports functions added and deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and justified affected conditional gates pass. A proof-only phase may report the unchanged tested head as its receipt revision.
- [ ] `docs/bodies.md` is created and accurate; no other named `docs/` page is stale or wrong, and none refers to a plan.
- [ ] Safety commit on branch `plan-b`, and a revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/B3-impulse-solver-friction-and-stacks.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** contacts resolve by impulse in deterministic id order with per-material-pair friction and restitution, off-center impulses turn bodies, stacks settle and sleep, a held body keeps colliding without sleeping, and `docs/bodies.md` describes the built behavior while the opening circles integrate, rest and draw exactly as before.
