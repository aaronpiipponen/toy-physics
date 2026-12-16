## Phase B2 - Spatial hash and SAT contacts (done)

**Status:** done.
**Gate level:** standard.

**Frozen contract:**

- `makePolygon(world, position, vertices, density = 1)` in `js/bodies.js` appends and returns a rigid convex polygon: copied `vertices` around the centroid, `mass = density * |crossSum| * 0.5`, `inertia = density * |inertiaSum| / 12` with the per edge sums of step 3 in the B2 detail, and `boundingRadius` the largest vertex distance from the position. Circles from `makeFallingCircle` carry `boundingRadius: radius`. Vertex order and convexity are caller promises with no validation.
- `bodyOutline(body)` in `js/bodies.js` returns `null` for a circle and one fresh world space point per local vertex for a polygon, using `rotate` from `js/vec2.js` and `add` on the body position.
- `candidatePairs(world)` in `js/spatial-hash.js` rebuilds a 64 unit cell hash from current positions and `boundingRadius` each call, returns each index pair once as `[bodyA, bodyB]` sorted by first then second index, and mutates no body. Pair count grows linearly for the seeded clustered spread in `check.mjs` (50 pairs at 100 bodies, 100 at 200).
- `findContacts(world)` in `js/narrowphase.js` runs SAT over `candidatePairs(world)` for circle and circle, polygon and polygon, and polygon and circle pairs in either order. It returns `{ a, b, normal, depth, point }` in candidate pair order, with `normal` from `a` to `b`, `depth` the smallest axis overlap above 0, and `point` the midpoint of the two facing support points. It writes no body field and resolves no impulse.
- `stepWorld` in `js/world.js` stores `world.contacts = findContacts(world)` after `stepRigidBodies` in each substep. `collideBodies` resolves side walls and the floor by outline extents for polygons and by radius for circles, with the same circle values as before. `stepRigidBodies` resolves the polygon floor by the largest outline `y` at restitution 0.2 and rest threshold 1, with no friction impulse. `js/render.js` draws polygons from `bodyOutline` with the existing `#ececf2` fill and circles unchanged.
- No solver, `id`, `material`, `sleeping`, `MATERIALS` or `wakeBody` name exists in `js/` after B2. `check.mjs` proves polygon mass, inertia, bounding radius, outline rotation, SAT depth and normal for overlapping squares, circles and a square and circle pair, no contact for separated squares, and the hash pair growth counts.

**Exit state:** convex polygon bodies exist beside circles with shape derived mass and inertia, a rebuilt spatial hash reports candidate pairs that grow linearly for a seeded spread, SAT reports contacts for polygon and circle pairs each substep, and the opening scene replays identically from one seed.
