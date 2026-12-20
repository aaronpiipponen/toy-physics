## Phase B2 - Spatial hash and SAT contacts

**Status:** active.
**Depends on:** B1 (`phases/done/B1-rigid-bodies-in-the-step-core.md`).
**Scope:** add one convex polygon maker `makePolygonBody` and polygon outlines in `bodyOutline`; generalize the body floor contact to the polygon's lowest outline point; add a uniform-grid spatial hash `candidatePairs` in `js/spatial-hash.js` that rebuilds on each call and returns candidate pairs in deterministic body-id order; add a SAT narrowphase `contactBetween` in `js/narrowphase.js` for circle-circle, circle-polygon and polygon-polygon pairs; call the hash and narrowphase from `stepRigidBodies` and store the contacts on transient `world.contacts` each substep; extend `check.mjs`.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase adds the polygon shape, the broadphase hash, SAT contact generation and a contact array rebuilt every substep. It does not resolve contacts, apply impulses, use material-pair friction or restitution, sleep, or edit the shared step-core files `js/world.js` and `js/vec2.js`; the impulse solver and stacks belong to B3. The existing circle side-wall clamp in `js/world.js` `collideBodies` stays unchanged and circle-only; polygon side-wall contact is carried into B3's boundary/contact resolution. Polygon convexity is assumed from the caller and is not validated beyond requiring at least three vertices. No second body maker, no second body step, no second outline transform and no timing assertion are added.

**Current state (verified):**
- `js/bodies.js` - `MATERIALS` is `{ default: { color: "#ececf2" } }`. `makeFallingCircle(world, position, radius, density = 1, material = "default")` appends a rigid circle `{ id, kind: "circle", position, velocity, angle, angularVelocity, radius, density, material, mass, inertia, sleeping }` using `world.nextId++`; mass is `density * π * radius²`, inertia `0.5 * mass * radius²`, and an unknown material throws. `bodyOutline(body)` returns `{ kind: "circle", center, radius }` and throws for any other kind. `resolveFloorContact(world, body)` is private and uses `body.radius` for the floor clamp and the friction/restitution impulse at `FLOOR_FRICTION = 0.4`, `FLOOR_RESTITUTION = 0.2`, `REST_SPEED = 1`. `stepRigidBodies(world, dt)` integrates every body under `world.settings.gravityY` and `world.settings.damping`, advances position and angle, then calls `resolveFloorContact`.
- `js/world.js` - `stepWorld(world)` runs two substeps of `integrateParticles`, `pullGrab`, `stepRigidBodies(world, dt)`, `solveClothConstraints`, `collideParticles` and `collideBodies`, then increments `tick`. `collideBodies` clamps bodies inside the side walls using `body.radius` and has a floor clamp. There is no `world.contacts` field.
- `js/render.js` - `drawWorld` draws every body from `bodyOutline` as a circle (`outline.center.x`, `outline.center.y`, `outline.radius`); the opening state holds three circle bodies only.
- `js/vec2.js` - `add`, `sub`, `scale`, `dot`, `length`, `distance` on plain `{x, y}` values; no cross-product helper exists.
- `check.mjs` - one script, importing `createRng`, `createWorld`, `stepWorld`, `SEED`, `bodyOutline`, `makeFallingCircle`, `recordEvent`, `applyEvent`; it checks ids, 600-tick determinism, the circle outline, disc mass and inertia, a dropped circle settling one radius above the floor, the grab pull and the pin/unpin events.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` gives the fast gate and the browser-load conditional gate on port 8912 under `toy-physics-serve`; `js/world.js` and `js/vec2.js` are shared with the cloth plan.

**Read first (do not invent):**
- `docs/requirements.md` items 15 to 22, 28 and 58 - rigid bodies, shapes, mass and inertia, spatial hash, SAT narrowphase, floor and walls, debug outline data and scaling.
- `js/bodies.js` - exact B1 body fields, `bodyOutline`, `resolveFloorContact` and `stepRigidBodies` signatures above.
- `js/world.js`, `js/render.js`, `js/vec2.js`, `js/rng.js` and `check.mjs` - the step order, callers, existing helpers and the check script extended below.
- `phases/done/B1-rigid-bodies-in-the-step-core.md` - the frozen rigid-circle contract this phase extends.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` - gates, shared-file rule and invariants.

**Build plan:**
1. `js/bodies.js`, `makePolygonBody(world, position, vertices, density = 1, material = "default")` - add the one polygon maker beside `makeFallingCircle`. `vertices` is an array of local-space `{x, y}` points in boundary order around the origin, which is the body's center of mass; the polygon is convex and the caller supplies it, with no convexity check and a thrown error when fewer than three vertices or an unknown material is given. The maker copies the vertices and appends `{ id: world.nextId++, kind: "polygon", position: { x: position.x, y: position.y }, velocity: { x: 0, y: 0 }, angle: 0, angularVelocity: 0, vertices, density, material, mass, inertia, sleeping: false }` to `world.bodies` and returns it. Mass is `density * area`, with signed `cross_i = v_i.x * v_{i+1}.y - v_{i+1}.x * v_i.y` and `area = |Σ cross_i| / 2`; inertia about the origin is `density * |Σ cross_i * (|v_i|² + v_i·v_{i+1} + |v_{i+1}|²)| / 12` over boundary edges (wrapping last to first).
2. `js/bodies.js`, `bodyOutline(body)` - add the `"polygon"` case returning `{ kind: "polygon", points }` in world space: each local vertex rotated by `body.angle` with `(x * cos(angle) - y * sin(angle), x * sin(angle) + y * cos(angle))` and translated by `body.position`, as fresh `{x, y}` points. The circle case and the throw on an unknown kind stay as they are.
3. `js/bodies.js`, `resolveFloorContact(world, body)` - generalize floor contact through `bodyOutline`: the floor contact point is the circle's bottom point `(center.x, center.y + radius)` for a circle, and for a polygon the lowest world point (the vertex with the largest `y`, or the midpoint of two adjacent vertices tied for the largest `y`). When that point lies below `world.height`, shift `body.position.y` up by the penetration and apply the B1 floor impulse at that contact point: normal restitution 0.2, Coulomb friction 0.4 bounded by the normal impulse, bounce only when the outgoing contact speed passes `REST_SPEED = 1`, and the impulse changes both center velocity and angular velocity through the contact offset from `body.position`.
4. `js/spatial-hash.js` - create the broadphase module, starting with a comment line saying it holds the uniform-grid spatial hash. Export `candidatePairs(bodies, cellSize)`: for each body compute its world-space AABB from `bodyOutline` (circle `center ± radius`; polygon min/max of `points`), insert the body into every grid cell its AABB covers in a fresh map keyed by integer cell coordinates, then emit each pair sharing at least one cell once as `{ a, b }` with `a.id < b.id`, sorted by `a.id` then `b.id`. Every cell map is local to the call, so each call rebuilds the hash; no pair repeats and no body pairs with itself. The module imports `bodyOutline` from `./bodies.js` and uses no global cell state.
5. `js/narrowphase.js` - create the SAT narrowphase module, starting with a comment line saying it holds SAT contact generation. Export `contactBetween(a, b)`, which receives two body objects (not outline objects), calls `bodyOutline(a)` and `bodyOutline(b)` internally, and returns `null` or `{ a, b, normal, depth, point }` where `a` and `b` are those same body objects:
   - circle-circle tests the centers' line axis with overlap `a.radius + b.radius - center distance`;
   - polygon-polygon tests the edge normals of both polygons;
   - circle-polygon tests the polygon edge normals and the axis from the circle center to the polygon's nearest vertex.
   `normal` is a unit vector pointing from `a` to `b`, `depth` is the smallest positive overlap along the tested axes, and `point` is the world-space midpoint between the support point of `a` along `+normal` and the support point of `b` along `-normal` (a circle's support point along a direction `d` is `center + d * radius`; a polygon's is its vertex maximizing the dot product with `d`). Return `null` when any axis has no positive overlap. Import `bodyOutline` from `./bodies.js` and reuse `js/vec2.js` helpers; do not edit `js/vec2.js`.
6. `js/bodies.js`, `stepRigidBodies(world, dt)` - after the integrate-and-floor-contact loop over all bodies, rebuild contacts for the substep: `candidatePairs(world.bodies, HASH_CELL_SIZE)` with `const HASH_CELL_SIZE = 64;` (world units) passed to the hash, map each pair `{ a, b }` through `contactBetween(a, b)`, keep non-null contacts in pair order and assign the fresh array to `world.contacts`. `world.contacts` is transient derived state overwritten on every substep for the B3 solver and checks; it is never saved. The existing `stepWorld` call site and substep order stay unchanged, and `js/world.js` is not edited.
7. `check.mjs` - extend the one script with the assertions listed under Tests.
8. Comments - update the module headers and doc comments that B2 makes stale: the `js/bodies.js` module header names rigid circle and polygon bodies; the `bodyOutline` doc comment covers circle and polygon outlines; the `resolveFloorContact` doc comment describes floor contact through the body outline rather than clamping the center one radius above the floor; the `stepRigidBodies` doc comment names the rebuilt `world.contacts`; the inline comment in `resolveFloorContact` about the contact point offset matches the contact point from `bodyOutline`; the `check.mjs` header lists the extended checks. Permanent comments never name a plan or a phase.
9. `docs/` - no page is created, updated or deleted in B2. `docs/bodies.md` is written by B3 after contact resolution and sleeping land; `README.md` already presents a rigid-body playground and needs no change.

**Callers / wiring to update:**
- `js/world.js` `stepWorld` - keeps calling `stepRigidBodies(world, dt)` in the same substep slot; no edit. `collideBodies` and the step order are unchanged.
- `js/render.js` `drawWorld` - no edit: the opening state still holds only circles and draws from the circle outline. Polygon drawing is not added in B2.
- `js/bodies.js` `stepRigidBodies` - new calls to `candidatePairs` and `contactBetween`, assigning `world.contacts`. `makeFallingCircle` and `stepRigidBodies` signatures are unchanged.
- `check.mjs` - imports the new maker, outline modules and functions; existing assertions keep passing unchanged.

**Config / schema / migrations:**
- No config keys, settings or migrations. `HASH_CELL_SIZE = 64` is a module constant in `js/bodies.js`.
- `world.contacts` is a transient derived contact array rebuilt every `stepRigidBodies` call; its consumer is the B3 impulse solver and this phase's step assertions. It is never saved or copied, and no other retained record is added.

**Touched files:**
<!-- touched-files:start -->
- `js/bodies.js` - changed: `makePolygonBody`, polygon `bodyOutline`, generalized floor contact, step stores rebuilt `world.contacts` from the hash and SAT, updated headers, doc comments and floor contact comment
- `js/spatial-hash.js` - created: uniform-grid `candidatePairs` broadphase rebuilt each call
- `js/narrowphase.js` - created: SAT `contactBetween` for circle and polygon pairs
- `check.mjs` - changed: polygon shape and floor assertions, candidate pair growth, SAT contacts and rebuilt contacts, updated header
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- `js/world.js` and `js/vec2.js` are shared step-core files and are not edited in B2; the body step and its contacts stay in `js/bodies.js` and the new modules, and the `stepWorld` substep order is unchanged.
- Do not add an impulse solver, contact resolution, material-pair friction or restitution, sleeping, polygon side-wall clamping or a second body step in B2; contacts are computed and exposed on `world.contacts` only.
- Keep one circle maker and one polygon maker in `js/bodies.js`, one `bodyOutline` transform used by the hash and narrowphase, and one floor contact path; do not duplicate outline rotation or contact generation.
- No build step, backend, dependency, external asset or absolute path. All randomness comes from `js/rng.js`; no `Math.random` in the core.
- `check.mjs` stays one script with no new test functions and no timing assertion; do not add a slow gate.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` - no new test functions (the script stays one check script, 0 added and 0 deleted); extend its assertions:
  - `makePolygonBody` with a centered 24×16 rectangle (local vertices `(-12,-8)`, `(12,-8)`, `(12,8)`, `(-12,8)`, density 2) gives `kind: "polygon"`, zero angle and angular velocity, mass `density * area` and inertia `density * (width³ * height + width * height³) / 12` within `1e-9`; `bodyOutline` returns four world-space points matching the rotated and translated vertices (including a rotated body).
  - A dropped polygon in a fresh world settles with its lowest outline point at `world.height` within `1e-6` after 600 ticks and has no `NaN` position.
  - `candidatePairs(bodies, 64)` over a seeded spread built with `createRng(SEED)` (200 circle bodies in a 960×540 world and 400 in a 1920×540 world, radius 6, margin 12) returns distinct pairs with `a.id < b.id` sorted by `(a.id, b.id)`, a non-zero pair count, and `pairs(400) <= 2.5 * pairs(200)` (linear growth, not all-pairs); a nearby pair is present and a far pair is absent.
  - `contactBetween(bodyA, bodyB)` receives body objects, returns the same bodies as its `a` and `b`, and returns a positive-depth contact with unit `normal`, finite `point` and `depth` equal to `rA + rB - centerDistance` for overlapping circles, returns contacts for an overlapping circle-polygon pair and an overlapping polygon-polygon pair, and returns `null` for separated pairs of each kind.
  - A world with two overlapping circles yields one contact in `world.contacts` after `stepWorld`; moving one body far apart and stepping again yields an empty `world.contacts`, proving the hash and SAT contacts rebuild every substep.
- Fast gate: `node check.mjs` prints `ok`; `node --check` once per `js/` file (all `js/*.js`); `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load, because `js/` modules changed; required. Serve the root on port 8912 under the `toy-physics-serve` lock, confirm the counters advance, zero console and page errors, and the opening circles rest on the floor at desktop width and phone width.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root on port 8912 under the `toy-physics-serve` lock, open the page at desktop width and phone width, confirm the tick counter advances with bodies 3 and particles 60, zero console and page errors, and the rigid circles rest on the floor with screenshots at both widths.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `makePolygonBody` returns the stated rigid polygon with mass and inertia from its shape and density, and `bodyOutline` returns circle and polygon outlines in world space.
- [ ] `candidatePairs(bodies, cellSize)` rebuilds the spatial hash each call, returns distinct pairs `a.id < b.id` sorted by id, and grows linearly for the seeded spread.
- [ ] `contactBetween(a, b)` takes two body objects and returns SAT contacts for circle-circle, circle-polygon and polygon-polygon pairs and `null` when separated.
- [ ] `stepRigidBodies` rebuilds `world.contacts` every substep in deterministic pair order, and floor contact resolves for circle and polygon outlines at friction 0.4 and restitution 0.2.
- [ ] Named check assertions pass and the browser load shows the rigid circles at rest with zero console errors.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 functions added and 0 deleted.
- [ ] Fast phase gate and the browser-load conditional gate pass; no slow gate.
- [ ] `js/world.js` and `js/vec2.js` are unchanged; changed module headers, doc comments and inline comments (including the floor contact offset comment) describe polygon bodies, outline floor contact, rebuilt contacts and the extended checks, and no docs page is stale or wrong (none changes in B2).
- [ ] Safety commit on branch `plan-b` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/B2-spatial-hash-and-sat-contacts.md` (frozen contract only) and flip the `full-plan.md` row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote B3 and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it.

**Exit:** candidate pairs come from the rebuilt spatial hash in body-id order and grow linearly for a seeded spread, contacts come from SAT for circle and polygon pairs, the one body step rebuilds `world.contacts` each substep, and every body integrates and rests on the floor through its outline.
