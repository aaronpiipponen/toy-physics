## Phase B2 - Spatial hash and SAT contacts

**Gate level:** standard.
**Status:** done.

**Contract:**
- `makePolygon(world, position, vertices, density = 1, material = "default")` in `js/bodies.js` appends and returns one rigid convex polygon `{ id, kind: "polygon", position, velocity, angle, angularVelocity, vertices, density, material, mass, inertia, sleeping }` with zero velocity and zero angle and copied local vertices around their centroid in clockwise canvas order. `mass = density * 0.5 * Σ cross_i` and `inertia = (density / 12) * Σ cross_i * (x_i² + x_i*x_next + x_next² + y_i² + y_i*y_next + y_next²)` over edges wrapping from the last vertex to the first. An unknown material throws. There is no convexity or winding validation.
- `bodyOutline(body)` in `js/bodies.js` returns `{ kind: "polygon", points }` in world space for a polygon and `{ kind: "circle", center, radius }` for a circle, and throws on an unknown kind. `bodyBounds(body)` returns the world-space axis-aligned `{ minX, maxX, minY, maxY }` of that outline.
- `stepRigidBodies` clamps the floor with `bodyBounds(body).maxY`, keeping circle behavior identical. `collideBodies` in `js/world.js` clamps the side walls and the floor with `bodyBounds(body)`.
- `js/hash.js` exports `HASH_CELL_SIZE = 64` and `findCandidatePairs(bodies, cellSize = HASH_CELL_SIZE)`. It rebuilds the hash from the given bodies on every call and returns every distinct pair `{ a, b }` sharing at least one cell, with `a.id < b.id`, ordered by `a.id` then `b.id`. The broadphase does no distance or shape test.
- `js/sat.js` exports `satContact(a, b)`. It returns `null` when the two bodies do not overlap, otherwise `{ a, b, normal, penetration, points }` with `a.id < b.id`, `normal` the unit vector from `a` toward `b`, `penetration` the overlap depth along `normal`, and `points` one or two world-space `{ x, y }` contact points. Circle-circle returns the midpoint of the overlap segment along the center line, circle-polygon the closest point on the polygon boundary, and polygon-polygon one or two clipped incident-edge points.
- `createWorld` in `js/world.js` includes `contacts: []`. `detectBodyContacts(world)` clears it and fills it with the non-null `satContact` results for `findCandidatePairs(world.bodies)`. `stepWorld` calls `detectBodyContacts` directly after `stepRigidBodies` and before the cloth constraint pass, with every other call in its existing order. Contact detection changes no body velocity or position.
- `js/render.js` draws polygon bodies as closed paths through `bodyOutline` points filled with `MATERIALS[body.material].color` and keeps the circle arc path.

**Invariants later phases depend on:**
- Every contact carries ordered `a` and `b` with `a.id < b.id`, a unit `normal` from `a` toward `b`, a non-negative `penetration`, and one or two world-space contact `points`.
- `world.contacts` is rebuilt each substep in candidate-pair order and holds only narrowphase reporting; B2 changes no body motion from a contact.
- Polygon `vertices` are local offsets around the body centroid in clockwise canvas axes, and every world-space shape query goes through `bodyOutline` and `bodyBounds`.
- `MATERIALS` still holds only `default` with color `#ececf2`; `makeFallingCircle` and `makePolygon` are the only body makers.
- Floor contact at friction `0.4` and restitution `0.2` and wall reflection keep their B1 behavior.
