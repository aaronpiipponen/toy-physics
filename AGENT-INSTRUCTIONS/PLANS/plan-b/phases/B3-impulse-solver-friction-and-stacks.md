## Phase B3 - Impulse solver, friction and stacks

**Status:** active.
**Depends on:** B2 (frozen in `phases/done/B2-spatial-hash-and-sat-contacts.md`).
**Scope:** `id`, `material`, `sleeping` and `sleepTimer` on every body from both makers in `js/bodies.js`, the `MATERIALS` table there, and `wakeBody(body)`. A new impulse solver in `js/solver.js`, `resolveContacts(world)`, resolves `world.contacts` in `id` order with per material pair friction and restitution, positional correction, sleeping bodies treated as immovable after the wake check, and a held body (`world.grab`) kept awake. `stepRigidBodies` skips sleeping bodies and puts a body to sleep after a quiet interval. `js/render.js` fills each body with its material color. `check.mjs` gains solver, stack and sleep, wake, and held body blocks. `docs/bodies.md` is created. No drag tool, camera, scenario or preset enters this phase.
**Gate level:** standard. The change adds bounded simulation behavior in the DOM free core and one render color lookup. It adds no durable state, config key, migration or security seam.
**Simplicity statement:** This phase handles one sequential impulse pass per substep with positional correction, the two named materials, sleep after a quiet interval, and wake on contact with a moving body. It does not handle iteration counts, contact caching, warm starting, body removal, a grab constraint solver, or material validation: an unknown material name is a caller error and reads `undefined` loudly. Sleeping bodies still enter the spatial hash, because a moving body must find them to wake them. No second solver or sleep path is added.

**Current state (verified):**

- `js/bodies.js` line 8: `makeFallingCircle(world, position, radius, density = 1)` and line 28: `makePolygon(world, position, vertices, density = 1)`. Neither sets `id`, `material`, `sleeping` or `sleepTimer`. No `MATERIALS` table and no `wakeBody` exist. Lines 4 and 5 set `FLOOR_FRICTION = 0.4` and `FLOOR_RESTITUTION = 0.2` as literals.
- `js/bodies.js` `stepRigidBodies(world, dt)` at line 65 integrates every body and resolves the floor. The polygon branch at lines 74 to 88 ends in `continue`, so both kinds need the sleep count after their floor handling.
- `js/world.js` line 17 `createWorld` sets `contacts: []` at line 28 and no `nextId` and no `grab`. `stepWorld` at line 115 stores `world.contacts = findContacts(world)` each substep and resolves nothing.
- `js/narrowphase.js` `findContacts(world)` returns `{ a, b, normal, depth, point }` with the normal from `a` to `b` and `depth` above 0. Contacts arrive in candidate pair order, which today is body index order.
- `js/render.js` line 26 sets one fill style `#ececf2` for every body before the loop.
- `js/vec2.js` exports `add`, `sub`, `scale`, `dot`, `length`, `distance` and `rotate`. No cross product helper exists.
- `check.mjs` ends at line 154 with `console.log("ok")`. The opening determinism block runs 600 ticks on two worlds before any solver exists, and the B2 blocks select bodies by reference.
- No `id`, `material`, `sleeping`, `MATERIALS`, `wakeBody`, `solveContacts` or `resolveContacts` symbol exists under `js/`. No `world.grab` field exists. `docs/` holds only `requirements.md`.

**Read first (do not invent):**

- `docs/requirements.md` items 20, 21, 23, 24, 25, 26, 30 (the held body clause), 39 and 58 for the solver, material pair values, off center impulse, stacks, sleeping, identity order, held collisions, material color and near linear step cost.
- `js/bodies.js` lines 1 to 109 for both makers, the floor constants, and the floor friction impulse the solver mirrors.
- `js/world.js` lines 17 to 41 and 109 to 121 for the world literal the opening state fills and the substep order the solver call joins.
- `js/narrowphase.js` lines 34 to 50 and 52 to 119 for the support point and the contact shape the solver consumes.
- `js/render.js` lines 26 to 38 for the body loop and fill the material color replaces.
- `js/vec2.js` lines 1 to 31 for the pure helper style.
- `check.mjs` lines 69 to 154 for the square vertices and the by reference assertion style the new blocks follow.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` for the fast gate and the browser load gate.
- `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` section 2 for the hard invariants.

**Build plan:**

1. `js/bodies.js`, `MATERIALS` table and floor constants. Replace lines 4 and 5 with an exported table before the makers: `export const MATERIALS = { default: { friction: 0.4, restitution: 0.2, color: "#ececf2" }, rubber: { friction: 0.9, restitution: 0.6, color: "#c96a4a" } };` Then set `const FLOOR_FRICTION = MATERIALS.default.friction;` and `const FLOOR_RESTITUTION = MATERIALS.default.restitution;`. The opening scene renders and bounces exactly as in B1 and B2.
2. `js/bodies.js`, both makers. Change signatures to `makeFallingCircle(world, position, radius, density = 1, material = "default")` and `makePolygon(world, position, vertices, density = 1, material = "default")`. At the top of each maker add `const id = world.nextId;` then `world.nextId += 1;`. In each body literal add `id,` after `kind`, and `material,`, `sleeping: false,` and `sleepTimer: 0,` after `density,`. The makers validate nothing: an unknown material name is a caller error.
3. `js/bodies.js`, `wakeBody(body)`. Append after `bodyOutline`. Set `body.sleeping = false;` and `body.sleepTimer = 0;` and return nothing. This is the one wake path for the solver and the sleep count.
4. `js/bodies.js`, imports and sleep constants. Change line 2 to import `length` from `./vec2.js` alongside `add`, `dot` and `rotate`. Add module constants `SLEEP_SPEED = 5`, `SLEEP_ANGULAR_SPEED = 0.1` and `SLEEP_DELAY = 0.5`, none exported.
5. `js/bodies.js`, `stepRigidBodies`. At the top of the loop, before gravity, add: when `body.sleeping` is true, call `wakeBody(body)` if `world.grab === body` and then `continue` while still sleeping; a held sleeping body wakes and integrates. Remove the polygon branch `continue` at line 87 so both kinds fall through. After the floor handling for both kinds, add the sleep count: when `world.grab === body`, call `wakeBody(body)` and reset nothing else. Otherwise, when `length(body.velocity) < SLEEP_SPEED` and `Math.abs(body.angularVelocity) < SLEEP_ANGULAR_SPEED`, add `dt` to `body.sleepTimer` and set `body.sleeping = true` with `body.velocity.x = 0`, `body.velocity.y = 0` and `body.angularVelocity = 0` when `body.sleepTimer >= SLEEP_DELAY`. In every other case set `body.sleepTimer = 0`. Circle floor behavior, values and order stay as in B1.
6. New `js/solver.js`, `resolveContacts(world)`. Header comment in the one sentence style of the other modules. Imports: `wakeBody` and `MATERIALS` from `./bodies.js`, and `add`, `dot`, `length`, `scale`, `sub` from `./vec2.js`. Module constants, none exported: `SLOP = 0.01`, `CORRECTION = 0.8`, `REST_SPEED = 20`, `WAKE_SPEED = 10`.
   Local helpers in the file: `cross(a, b)` returns `a.x * b.y - a.y * b.x`; `pointVelocity(body, radius)` returns `{ x: body.velocity.x - radius.y * body.angularVelocity, y: body.velocity.y + radius.x * body.angularVelocity }`; `inverseMass(body)` returns `body.sleeping ? 0 : 1 / body.mass`; `inverseInertia(body)` returns `body.sleeping ? 0 : 1 / body.inertia`; `applyImpulse(body, impulse, radius)` does nothing when the body sleeps, else adds `impulse * inverseMass(body)` to velocity with `add` and `scale`, and adds `inverseInertia(body) * cross(radius, impulse)` to `angularVelocity`.
   `resolveContacts(world)` first sorts `world.contacts` in place by `a.id`, then `b.id`. For each contact in that order:
   - Wake check: when `world.grab` is one of the pair, call `wakeBody` on that body. When `a.sleeping` and `b` is not sleeping and `length(b.velocity) > WAKE_SPEED`, call `wakeBody(a)`. Symmetrically for `b` against `a`.
   - Skip the contact when both bodies sleep.
   - Radii: `radiusA = sub(contact.point, a.position)` and `radiusB = sub(contact.point, b.position)`. Normal `n = contact.normal`, tangent `t = { x: -n.y, y: n.x }`.
   - Relative point velocity `relative = sub(pointVelocity(b, radiusB), pointVelocity(a, radiusA))` and `velocityAlongNormal = dot(relative, n)`. Material pair: `friction = Math.sqrt(MATERIALS[a.material].friction * MATERIALS[b.material].friction)` and `restitution = Math.max(MATERIALS[a.material].restitution, MATERIALS[b.material].restitution)`, with `restitution` replaced by 0 when `Math.abs(velocityAlongNormal) <= REST_SPEED`.
   - Effective mass: `effectiveMass = inverseMass(a) + inverseMass(b) + inverseInertia(a) * cross(radiusA, n) ** 2 + inverseInertia(b) * cross(radiusB, n) ** 2`. When `velocityAlongNormal < 0` and `effectiveMass > 0`, set `normalImpulse = -(1 + restitution) * velocityAlongNormal / effectiveMass`, apply `scale(n, -normalImpulse)` to `a` at `radiusA` and `scale(n, normalImpulse)` to `b` at `radiusB` through `applyImpulse`, then recompute `relative` and its tangent component `velocityAlongTangent = dot(relative, t)` and `tangentEffectiveMass` with `t` in place of `n`. When `tangentEffectiveMass > 0`, set `tangentImpulse = -velocityAlongTangent / tangentEffectiveMass` and clamp it to plus or minus `friction * normalImpulse`, then apply `scale(t, -tangentImpulse)` to `a` and `scale(t, tangentImpulse)` to `b`.
   - Positional correction: `totalInverseMass = inverseMass(a) + inverseMass(b)`. When it is above 0 and `contact.depth > SLOP`, set `correction = scale(n, (contact.depth - SLOP) * CORRECTION / totalInverseMass)`, subtract `scale(correction, inverseMass(a))` from `a.position` and add `scale(correction, inverseMass(b))` to `b.position`. No position write touches angle.
   The function writes velocities, angular velocities, positions and `sleeping` through `wakeBody` only. It builds no contact, store or record.
7. `js/world.js`, `nextId` and `grab` fields and the solver call. In the `createWorld` literal add `nextId: 1,` after `contacts: [],` and `grab: null,` after it. Add `import { resolveContacts } from "./solver.js";` after the narrowphase import. In `stepWorld`, after `world.contacts = findContacts(world);` at line 115, add `resolveContacts(world);`. No other substep order changes. `world.grab` holds one body reference or `null`; the interaction plan sets it during a drag and clears it after.
8. `js/render.js`, material fill. Import `MATERIALS` from `./bodies.js` (the import added in B2). Remove the single `ctx.fillStyle` assignment before the body loop. Inside the loop, after `ctx.beginPath();`, set `ctx.fillStyle = MATERIALS[body.material].color;`. The reference element is the existing filled circle body beside it, with the default material color `#ececf2` preserving the opening look.
9. `check.mjs`, imports. Add `import { resolveContacts } from "./js/solver.js";` after the narrowphase import.
10. `check.mjs`, solver block after the hash growth block. Create a world with `createWorld(SEED, 960, 540)` and clear its bodies with `world.bodies.length = 0`. Make square A with `makePolygon` at `{x: 400, y: 200}` and square B at `{x: 412, y: 208}`, both with the step 12 seven line vertices from B2 (`squareVertices`, half side 10). The overlap is 8 on `x` and 12 on `y`, so SAT chooses the `x` axis as the minimum overlap. Set `squareB.velocity.x = -60`. Set `world.contacts = findContacts(world)` and call `resolveContacts(world)` once. Assert `squareA.angularVelocity < -1e-9` and `squareB.angularVelocity > 1e-9`: the normal impulse at the off center midpoint support point spins both squares in opposite senses (item 23). Then a material pair sub block: in a fresh cleared world make `movingCircle`, a circle of radius 15 at `{x: 400, y: 200}` with velocity `{x: 100, y: 0}`, and `targetCircle`, a circle of radius 15 at `{x: 425, y: 200}` with zero velocity, both default material. Resolve one contact the same way and assert the separation speed `targetCircle.velocity.x - movingCircle.velocity.x` after the call is below 40. Repeat in a fresh cleared world with both circles made with material `"rubber"` (fifth argument) and assert the same separation speed after the call is above 40. The pair values come from the table, so the two materials separate at different speeds: 20 for the default pair and 60 for the rubber pair at the stated approach speed of 100.
11. `check.mjs`, stack and sleep block after step 10. Create a world `createWorld(SEED, 960, 540)`, clear its bodies. Define `stackVertices` with half side 20: `[{x: -20, y: -20}, {x: 20, y: -20}, {x: 20, y: 20}, {x: -20, y: 20}]`. Make three squares at `x = 480` with centers `y = 520` (resting on the floor), `y = 482` and `y = 444`, each overlapping the one below by 2. Run 600 ticks of `stepWorld`. Assert each square sits within 5 of its starting `x` and `y`, `Math.abs(angle)` is below 0.2, and `sleeping` is true for all three. Wake assertion: make a circle `makeFallingCircle(world, {x: 480, y: 380}, 15)` in the same world, set its `velocity.y = 300`, run 30 ticks, and assert the top square `sleeping` is false. The fast circle reaches the sleeping stack and wakes it well inside the 0.5 second sleep delay.
12. `check.mjs`, held body block after step 11. Create a world `createWorld(SEED, 960, 540)`, clear its bodies. Make a target circle at `{x: 520, y: 520}` radius 20 and a held circle at `{x: 440, y: 520}` radius 20. Set `world.grab = held`. Track `maxDepth = 0`. For 180 ticks: set `held.velocity = { x: 150, y: held.velocity.y }`, call `stepWorld(world)`, then find the contact between held and target in `findContacts(world)` by body reference and fold its `depth` (0 when absent) into `maxDepth`. Assert `maxDepth <= 2` and `held.sleeping === false` after the loop. The held body keeps colliding like any other body, never sleeps, and never overlaps the target past the 2 unit tolerance while pulled into it (item 30 clause).
13. `docs/bodies.md`, created. One H1 in sentence case naming the subject. First paragraph: one sentence of at most 30 words stating what the page covers, with no links and no formatting. Then sections with the exact built facts: rigid circles and convex polygons with angle, angular velocity, mass and inertia from shape and density; the two makers and the `default` and `rubber` materials in a table with friction, restitution and color per material, and the pair rules of step 6; the spatial hash, SAT contacts, and the impulse solver in `id` order with positional correction; floor and wall contact; sleeping after the quiet interval in step 5, wake on contact with a moving body, and the held body that never sleeps and keeps colliding. Prose follows the documentation style guide: present tense, no plan or phase names, no dashes as punctuation, digits for values with units. No other `docs/` page and no `README.md` edit in this phase: `docs/requirements.md` items 20 to 26 and 39 already state this behavior in general terms.

**Callers / wiring to update:**

- `js/world.js` `createWorld` literal - `nextId: 1` and `grab: null` added at step 7 before `createOpeningState` runs, so the opening circles receive ids 1, 2 and 3 in maker order.
- `js/world.js` `stepWorld` line 115 - `resolveContacts(world)` call added at step 7. `stepRigidBodies` and `findContacts` signatures are unchanged.
- `js/world.js` `createOpeningState` lines 37 to 39 - the three `makeFallingCircle` calls keep three arguments; `density` and `material` take their defaults and each maker assigns the next `id`.
- `js/bodies.js` makers - every caller in the tree passes at most a density today (`js/world.js` opening state, `check.mjs` blocks), so the new trailing `material` argument breaks no call. `makePolygon` callers in `check.mjs` pass density positionally and are unaffected.
- `js/render.js` `drawWorld` - import grows by `MATERIALS`; the one fill assignment moves inside the body loop at step 8.
- `js/main.js` and `js/app.js` - no edit. Neither reads contacts, materials, sleeping or `world.grab` in this phase.
- `js/narrowphase.js` and `js/spatial-hash.js` - no edit. Sleeping bodies remain hash members so the wake check can reach them.

**Config / schema / migrations:**

- None. No config key, schema, migration or generated file adds in this phase. `MATERIALS` is a module table in `js/bodies.js`, not a setting.
- Retained records: body fields `id`, `material`, `sleeping` and `sleepTimer` live on the in memory body. `id` is read by the solver sort and no other consumer. `material` is read by the solver pair lookup and by `render.js` for the fill color. `sleeping` and `sleepTimer` are read by `stepRigidBodies` and the solver inverse mass helpers. `world.grab` holds the held body reference read by `stepRigidBodies` and the solver wake check. No second store, serialized copy or receipt is added.

**Touched files:**

<!-- touched-files:start -->
- `js/bodies.js` - changed: `MATERIALS` table behind the floor constants, `material` argument and `id`, `material`, `sleeping`, `sleepTimer` on both makers, `wakeBody`, sleeping skip and sleep count in `stepRigidBodies`.
- `js/solver.js` - created: `resolveContacts(world)` with `id` ordered sequential impulses, material pair friction and restitution, positional correction and the wake check.
- `js/world.js` - changed: `nextId` and `grab` on the world, `resolveContacts(world)` call per substep after `findContacts`.
- `js/render.js` - changed: per body fill from `MATERIALS[body.material].color`.
- `check.mjs` - changed: solver import, off center and material pair assertions, stack sleep and wake assertions, held body overlap assertions.
- `docs/bodies.md` - created: rigid bodies, materials, collision, sleeping and the held body as built.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**

- `js/world.js` and `js/vec2.js` are shared step core files. This phase edits `js/world.js` for the `nextId` and `grab` fields and the solver call only, and does not edit `js/vec2.js`. No coordinator resolution gates these edits in this serial run.
- `makeFallingCircle` stays the one circle maker and `makePolygon` the one polygon maker. No second maker, solver, sleep path or wake path is added; `wakeBody` is the one wake function.
- Contacts resolve in the deterministic `id` order of step 6. No contact order derives from hash map iteration, timing or array position after the sort.
- A sleeping body skips integration in `stepRigidBodies` and has inverse mass zero in the solver. The held body named by `world.grab` never sleeps and collides with its real mass.
- No `Math.random`, no timing assertion, and no new randomness source enters the core. All state stays seeded and replayable at a fixed tick.
- No build step, backend, dependency, external asset or absolute asset path. `js/solver.js` is DOM free and imports by relative path, so `check.mjs` imports it in Node.
- Permanent comments and `docs/bodies.md` prose name no plan and no phase.

**Tests:**

- Changed: `check.mjs`. The determinism, maker, floor, polygon and SAT blocks stay in place; the 600 tick opening determinism block now runs the solver on the resting opening circles and must still replay identically. Step 10 asserts opposite angular velocities from one off center impulse and different separation speeds for the default and rubber pairs. Step 11 asserts a three square stack settles within 5 units, sleeps, and wakes when a fast circle reaches it. Step 12 asserts a held circle pulled into a target never overlaps past depth 2 and never sleeps. The script adds zero new test functions. Assertions run as top level statements in the one script, within the REPO-RULES section 3a budget.
- Fast gate: `node check.mjs`, `node --check` on each file under `js/`, `python3 -m py_compile serve.py` and `git diff --check`.
- Conditional gate: browser load, because `js/world.js`, `js/render.js` and a new `js/` module change. Serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock, open the page at desktop width and at phone width, confirm the counters move, confirm zero console errors and view a screenshot at each width. The opening scene holds only default material circles, so the screens show the unchanged `#ececf2` circles coming to rest on the floor.
- Slow gate: none.

**Acceptance test:**

- Executor: agent.
- Run `node check.mjs` and confirm the script prints `ok` with no thrown error.
- Serve the root and open the page. Confirm the tick counter advances, the body counter reads 3, the circles fall and rest on the floor, and the console holds zero errors. Repeat the load check at phone width.

**Completion checklist (gate):**

- [ ] Gate level standard requirements pass, with the fast gate green and the browser load gate green.
- [ ] Both makers assign `id` from `world.nextId`, carry the `material` argument, and start awake with `sleepTimer` 0. `MATERIALS` holds `default` at friction 0.4, restitution 0.2 and color `#ececf2`, and `rubber` at friction 0.9, restitution 0.6 and a distinct color, and the floor constants read the `default` entry.
- [ ] `resolveContacts(world)` resolves `world.contacts` sorted by `a.id` then `b.id`, applies normal and clamped friction impulses at the contact point from the material pair, applies positional correction, and writes no new store or record.
- [ ] An off center impulse changes angle through `angularVelocity` on both bodies in opposite senses, and the default and rubber pairs separate at different speeds in `check.mjs`.
- [ ] A three square stack settles within 5 units of its start and sleeps, sleeping bodies skip integration, and a fast circle reaching the stack wakes the top square.
- [ ] The held body never sleeps, and `check.mjs` shows its overlap with the target at or below depth 2 over 180 pulled ticks.
- [ ] `js/render.js` fills each body with `MATERIALS[body.material].color`, and the opening circles render in `#ececf2` as before.
- [ ] `docs/bodies.md` exists and describes the built makers, materials table, hash, SAT, solver, floor and walls, sleeping and the held body, with no `docs/` page stale or wrong.
- [ ] `node check.mjs` prints `ok`. The receipt reports test functions added 0 and deleted 0.
- [ ] Browser load shows the opening circles at rest on the floor at desktop width and at phone width with zero console errors.
- [ ] Safety commit on branch `plan-b` with a revision bound verification receipt.
- [ ] On passing evidence the advancer compresses this file into `phases/done/<id>-<title>.md` as a frozen contract and flips the `full-plan.md` row for B3 to `done`.

**Exit:** contacts resolve by sequential impulse in `id` order with per material pair friction and restitution, off center impulses spin bodies, a stack settles and sleeps and wakes on a moving contact, a held body keeps colliding without sleeping, bodies render in their material color, and the opening scene replays identically from one seed.
