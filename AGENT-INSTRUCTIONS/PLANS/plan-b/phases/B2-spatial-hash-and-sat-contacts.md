## Phase B2 - Spatial hash and SAT contacts

**Status:** active.
**Depends on:** B1 (`phases/done/B1-rigid-bodies-in-the-step-core.md`).
**Scope:** add convex polygon bodies through one polygon maker beside `makeFallingCircle` in `js/bodies.js`, with their outline and world-space bounds in `bodyOutline` and `bodyBounds`; add the spatial hash broadphase in `js/hash.js` and SAT narrowphase in `js/sat.js`; wire contact detection into `stepWorld` so `world.contacts` holds the narrowphase contacts of each substep; draw polygon bodies in `js/render.js`; extend `check.mjs` with polygon mass and inertia, hash scaling and SAT contact assertions. Contacts are reported only: no impulse, friction or restitution between bodies in this phase.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles convex polygon bodies, the spatial hash and SAT contact reporting for circle and polygon pairs. It does not handle the impulse solver, per-material-pair friction or restitution, sleep, stacks, polygon floor contact beyond the existing floor and wall clamps, or debug drawing. It adds no second body maker, no persistent hash structure and no contact cache.

**Current state (verified):**
- `js/bodies.js` - header line 1 names rigid circle bodies. `MATERIALS = { default: { color: "#ececf2" } }`. `FLOOR_FRICTION = 0.4` and `FLOOR_RESTITUTION = 0.2`. `makeFallingCircle(world, position, radius, density = 1, material = "default")` appends `{ id, kind: "circle", position, velocity, angle: 0, angularVelocity: 0, radius, density, material, mass, inertia, sleeping: false }` with `mass = density * Math.PI * radius * radius` and `inertia = 0.5 * mass * radius * radius`; an unknown material throws. `bodyOutline(body)` returns `{ kind: "circle", center, radius }` for a circle and throws on any other kind. `stepRigidBodies(world, dt)` applies `world.settings.gravityY` and `world.settings.damping`, advances position and angle, then clamps circles to the floor with restitution and friction. `collideBodies` in `js/world.js` clamps bodies inside the side walls and above the floor using `body.radius`.
- `js/world.js` - `createWorld(seed, width, height)` builds `{ seed, rng, tick: 0, width, height, nextId, grab, recordedEvents, settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }, particles, constraints, bodies }` and calls `createOpeningState`. `stepWorld(world)` runs two substeps of `integrateParticles`, `pullGrab`, `stepRigidBodies(world, dt)`, `solveClothConstraints`, `collideParticles` and `collideBodies`.
- `js/render.js` - `drawWorld(ctx, world, width, height)` draws each body from `bodyOutline(body)` as a filled arc.
- `js/vec2.js` - pure helpers `add`, `sub`, `scale`, `dot`, `length`, `distance` on plain `{ x, y }` values.
- `js/rng.js` - `createRng(seed)` returns `{ next() }` yielding values in `[0, 1)`.
- `check.mjs` - top-level inline assertions, no test framework. Imports `createWorld`, `stepWorld`, `SEED` from `js/world.js`, `bodyOutline` from `js/bodies.js`, `createRng` from `js/rng.js`, events from `js/events.js`. Checks ids, 600-tick determinism, circle outline, circle mass and inertia, density argument, floor rest, grab pull and recorded events, then prints `ok`.
- There is no `js/hash.js`, no `js/sat.js` and no `world.contacts` field.

**Read first (do not invent):**
- `docs/requirements.md` items 15, 16, 17, 18, 19, 22 and 58.
- `js/bodies.js`, `js/world.js`, `js/render.js`, `js/vec2.js`, `js/rng.js` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/done/B1-rigid-bodies-in-the-step-core.md` - the body contract B2 builds on.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/autonomous-decisions.md` - item 1 allows the body-side `js/world.js` edits in this serial run, including the B2 contact detection call and body wall clamp.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` and `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`.

**Build plan:**
1. `js/bodies.js` - update header line 1 to name rigid bodies (circles, polygons), their materials, bounds and floor contact. Add `makePolygon(world, position, vertices, density = 1, material = "default")`: copy `vertices` as `{ x, y }` local offsets, throw on an unknown material as `makeFallingCircle` does, append the body to `world.bodies` and return it. The body is `{ id: world.nextId++, kind: "polygon", position: { x: position.x, y: position.y }, velocity: { x: 0, y: 0 }, angle: 0, angularVelocity: 0, vertices: copied, density, material, mass, inertia, sleeping: false }`. `vertices` are convex and clockwise in canvas axes (x right, y down), with their centroid at `{ x: 0, y: 0 }`. Compute `mass = density * area` and `inertia = (density / 12) * Σ cross_i * (x_i² + x_i*x_{i+1} + x_{i+1}² + y_i² + y_i*y_{i+1} + y_{i+1}²)` where `cross_i = x_i*y_{i+1} - x_{i+1}*y_i`, edges wrap from the last vertex to the first, and `area = 0.5 * Σ cross_i` (positive for clockwise vertices in canvas axes). Do not validate convexity or winding.
2. `js/bodies.js` - extend `bodyOutline(body)` with `body.kind === "polygon"` returning `{ kind: "polygon", points }`, where each point is world space: `{ x: body.position.x + cos(angle)*v.x - sin(angle)*v.y, y: body.position.y + sin(angle)*v.x + cos(angle)*v.y }` for local vertex `v`. Export `bodyBounds(body)`: return the world-space axis-aligned bounds `{ minX, maxX, minY, maxY }` of `bodyOutline(body)` (a circle's center ± radius, a polygon's min/max point coordinates). Update `stepRigidBodies` to clamp the floor using `bodyBounds(body).maxY` instead of `body.position.y + body.radius`: when `maxY > world.height`, set `body.position.y -= maxY - world.height` so the lowest point sits at `world.height`, then apply the existing restitution and friction constants. Circle behavior stays numerically identical.
3. `js/hash.js` - new module, header sentence naming the spatial hash broadphase. Export `HASH_CELL_SIZE = 64`, the cell edge length in world units. Export `findCandidatePairs(bodies, cellSize = HASH_CELL_SIZE)`: compute each body's `bodyBounds` (import from `js/bodies.js`), floor the bounds to integer cell coordinates, and return every distinct pair `{ a, b }` of bodies that share at least one hash cell, with `a.id < b.id`, ordered by `a.id` then `b.id`. Rebuild the hash on every call from the given bodies; no persistent hash is stored. The broadphase does no distance or shape test.
4. `js/sat.js` - new module, header sentence naming SAT narrowphase contacts. Export `satContact(a, b)`: return `null` when the two bodies do not overlap, otherwise return `{ a, b, normal, penetration, points }`. The returned `a` and `b` are ordered with `a.id < b.id` (swap the arguments and flip the normal when they arrive reversed). `normal` is the unit vector from `a` toward `b` in world space, `penetration` is the positive overlap depth along `normal`, and `points` is an array of one or two world-space `{ x, y }` contact points for the later impulse solver. Build world shapes from `bodyOutline` (import from `js/bodies.js`). Use polygon axes normal to every edge of both polygons for polygon pairs and the closest point on the polygon boundary to the circle center for circle-polygon pairs; pick the axis of least penetration. Contact point conventions: for circle-circle the single point is the midpoint of the overlap segment along the center line, `a.position + normal * (a.radius - penetration / 2)` with `a` holding the circle; for circle-polygon the single point is the closest point on the polygon boundary to the circle center; for polygon-polygon take the incident edge of the body whose axis was not the minimum, clip it against the reference edge of the other body, and return the one or two clipped points on the incident edge. For circle-circle, overlap when center distance is at most the sum of radii, with normal along the centers from `a` to `b` and `penetration = sum of radii - distance`. For polygon-polygon, orient the least-penetration axis from `a` to `b`; for circle-polygon, the normal is the unit vector from the polygon toward the circle center when the center is outside the polygon (use the least-penetration face normal when the center is inside), flipped as needed to point from `a` to `b`.
5. `js/world.js` - import `bodyBounds` from `js/bodies.js`, `findCandidatePairs` from `js/hash.js` and `satContact` from `js/sat.js`. Add `contacts: []` to the object `createWorld` returns and note in its doc comment that `contacts` holds the narrowphase contacts of the latest substep. Add a private `detectBodyContacts(world)` helper that sets `world.contacts = []` and appends `satContact(pair.a, pair.b)` for every pair from `findCandidatePairs(world.bodies)` when it is not `null`. Call `detectBodyContacts(world)` in `stepWorld` directly after `stepRigidBodies(world, dt)` and before `solveClothConstraints`, keeping every other substep call in its current order. Rewrite `collideBodies(world)` to get each body's `bodyBounds`: clamp `minX`/`maxX` by shifting `body.position.x` and reflecting `body.velocity.x` as now, and clamp `maxY` by shifting `body.position.y`, so polygons stay inside the walls and above the floor.
6. `js/render.js` - draw `outline.kind === "polygon"` bodies as a closed polygon path through `outline.points` filled with `MATERIALS[body.material].color`; keep the circle arc path. Update the `drawWorld` doc comment to name bodies instead of falling circles.
7. `check.mjs` - update the header comment to name polygons, the hash and SAT contacts. Import `makePolygon`, `bodyBounds` from `js/bodies.js`, `findCandidatePairs` from `js/hash.js` and `satContact` from `js/sat.js`. Append inline assertions (no new test functions):
   - a square polygon from `makePolygon` has mass `density * 400`, inertia `mass * 800 / 12` for a 20-unit square at density 1, `bodyOutline` returns `kind: "polygon"` with 4 points, and `bodyBounds` spans the rotated square at a set angle;
   - a 20-unit square and a 10-unit circle overlapping 5 units give a contact with the expected normal and penetration, two overlapping 20-unit squares give a contact with penetration 10 and normal `(1, 0)` when the left square has the lower id, a separated pair returns `null`, and circle-circle contacts report penetration 5 with the expected normal;
   - `stepWorld` on a world with two overlapping squares fills `world.contacts` with their contact;
   - two worlds with `createWorld(SEED, 4000, 4000)` and a seeded grid spread (`createRng(SEED)`, 25 and 100 circles with radius 10 placed at spacing 24 from `{ x: 100, y: 400 }` with ±6 seeded jitter) give candidate pair lists that are ordered by `a.id`, then `b.id`, without duplicates, with `a.id < b.id`, and whose counts satisfy `count(100) > 0`, `count(100) <= 8 * count(25)` and `count(100) < (100 * 99) / 4`.
8. Docs: no `docs/` page changes in this phase. `docs/bodies.md` is created by B3.

**Callers / wiring to update:**
- `js/world.js` `createWorld` - add the `contacts` field and document it.
- `js/world.js` `stepWorld` - call `detectBodyContacts(world)` after `stepRigidBodies` in each substep.
- `js/world.js` `collideBodies` - use `bodyBounds(body)` instead of `body.radius` for walls and floor.
- `js/render.js` `drawWorld` - draw polygon outlines from `bodyOutline` and update its doc comment from falling circles to bodies.
- `js/bodies.js` `stepRigidBodies` - use `bodyBounds(body).maxY` for the floor contact.
- `check.mjs` - top-level assertions above; existing assertions stay.

**Config / schema / migrations:**
- None. `HASH_CELL_SIZE = 64` is a module constant, not a world setting. `world.contacts` is transient step output, cleared each substep, and is not part of a saved scenario.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/bodies.js` - changed: polygon maker, polygon outline, `bodyBounds`, polygon floor and wall extent, module header.
- `js/hash.js` - created: spatial hash broadphase and `HASH_CELL_SIZE`.
- `js/sat.js` - created: SAT narrowphase for circle, polygon and mixed pairs.
- `js/world.js` - changed: `contacts` field, contact detection call in `stepWorld`, `bodyBounds` wall and floor clamp.
- `js/render.js` - changed: polygon outline drawing and the `drawWorld` doc comment.
- `check.mjs` - changed: polygon mass, inertia, outline and bounds; hash scaling; SAT contacts; `world.contacts` assertions.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- `js/world.js` changes are body-side only: the `contacts` field, the `detectBodyContacts` call after `stepRigidBodies`, and `collideBodies` bounds. Do not change particle integration, `pullGrab`, the cloth constraint pass, `collideParticles` or the substep order otherwise. `js/vec2.js` is not touched.
- No build step, backend, dependency, external asset or absolute path.
- All randomness from `js/rng.js`; no `Math.random` in the core.
- Contacts are only detected and reported: this phase adds no impulse, collision response, per-material friction or restitution, sleeping or contact cache. Contact detection never changes a body's velocity or position.
- Polygon bodies are convex only; `vertices` are local offsets centered on their centroid. There is no polygon validator or recentering.
- One body maker per shape kind: `makeFallingCircle` and `makePolygon` are the only body makers; `bodyOutline` is the one outline source.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` inline assertions only; zero new test functions, no deleted tests. The existing determinism, circle, floor-rest, grab and event assertions stay. Adds polygon mass/inertia/outline/bounds, hash candidate-pair scaling and ordering, SAT circle-circle, circle-polygon and polygon-polygon contacts, a separated `null`, and `world.contacts` after `stepWorld`.
- Test budget (REPO-RULES §3a): 0 new test functions (maximum 3, not a quota).
- Fast gate: `node check.mjs`, `node --check` per `js/` file including `js/hash.js` and `js/sat.js`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/render.js`, `js/world.js` and `js/bodies.js` change. Serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` (8911) under the `toy-physics-serve` lock with the PID of the started server captured, open the page at desktop 1280x800 and phone 390x844 widths, confirm the tick advances, the three opening circles stand at rest on the floor, and the console and page have zero errors; stop only the server started in this session and release the lock.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- 1. Run `node check.mjs` and confirm it prints `ok` with exit code 0.
- 2. Run the browser load gate above and confirm the counters advance, the opening circles rest on the floor, and zero console and page errors appear at both widths.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `makePolygon` returns a rigid polygon with mass and inertia from its area and density; `bodyOutline` returns world-space polygon points and `bodyBounds` returns its world bounds.
- [ ] `findCandidatePairs` rebuilds the hash per call and returns ordered, unique candidate pairs; `satContact` returns contacts for circle-circle, circle-polygon and polygon-polygon pairs and `null` when separated.
- [ ] `stepWorld` stores each substep's contacts on `world.contacts` and leaves the substep order otherwise unchanged; no body velocity or position is changed by contact detection.
- [ ] Named checks pass and the browser load shows the opening circles at rest with zero errors at desktop and phone widths.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and justified affected conditional gates from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; no slow gates.
- [ ] Docs: no `docs/` page is stale or wrong; none refers to a plan.
- [ ] Safety commit on branch `plan-b` with a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/B2-spatial-hash-and-sat-contacts.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** convex polygon and circle bodies report ordered spatial-hash candidate pairs and SAT contacts through `world.contacts` each substep, and the opening circles replay and rest as before.
