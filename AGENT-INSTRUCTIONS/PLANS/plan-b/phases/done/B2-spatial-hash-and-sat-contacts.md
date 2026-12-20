## Phase B2 - Spatial hash and SAT contacts

**Status:** done.
**Depends on:** B1 frozen contract.
**Gate level:** standard.

**Frozen contract:**
- `js/bodies.js` owns `makePolygon(world, position, points, density = 1, material = "default")` beside `makeFallingCircle`. Points are local vertices in either winding. Invalid material, fewer than three points, zero area or a non-convex vertex set throw. Stored vertices have positive winding and are recentered on the polygon centroid. Mass comes from polygon area and density, and inertia from the polygon density-weighted formula.
- `bodyOutline` returns `{ kind: "circle", center, radius }` or `{ kind: "polygon", points }` in world space, with polygon points rotated by the body angle. An unknown body kind throws. `bodyBounds(body)` derives `{ minX, minY, maxX, maxY }` from `bodyOutline`.
- `js/spatialHash.js` exports `CELL_SIZE` and `candidatePairs(bodies, boundsOf, cellSize = CELL_SIZE)`. Each call builds a fresh hash. Cell ranges are inclusive over body bounds. Entries are `[bodyA, bodyB]` with `bodyA.id < bodyB.id`, sorted by ids, without self pairs or duplicates. An empty body list returns an empty array.
- `js/sat.js` exports `contactBetween(outlineA, outlineB)`. It returns `null` for separated outlines and `{ normal, penetration, points }` for overlapping circle-circle, circle-polygon and polygon-polygon outlines, without mutating inputs. Normal is a unit vector from outline A toward outline B, penetration is positive and points holds one or two world-space contact points. Unknown outline kinds throw.
- `stepRigidBodies` rebuilds the hash and assigns `world.contacts` on every call, each entry `{ a, b, normal, penetration, points }` in candidate pair order. `world.contacts` is transient derived state and is not created by `createWorld`.
- Floor contact uses a body's lowest world-space support point; a flat polygon bottom edge contacts at the midpoint of its lowest vertices. Floor friction, restitution and rest speed are the B1 values. Side-wall contact clamps every body by `bodyBounds` and reflects horizontal velocity. `js/world.js` and `js/vec2.js` are unchanged, and `collideBodies` in `js/world.js` stays in place.
- `js/render.js` draws polygon outlines from `outline.points` and circles as before, using the body material color.
- `check.mjs` covers polygon body mass, inertia, rotated outline and floor and wall bounds; candidate pair counts for a seeded spread of 64 and 256 bodies; and circle-circle, circle-polygon in both orders and polygon-polygon SAT contacts. No test function is added.
