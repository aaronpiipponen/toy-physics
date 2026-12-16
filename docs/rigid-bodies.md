# Rigid bodies

Rigid circles and convex polygons integrate and collide as one body kind.

## Bodies and shape

`js/bodies.js` provides `makeFallingCircle(world, position, radius, density, material)` and the one
polygon maker `makePolygon(world, position, radius, sides, density, material)`. Every body carries a
unique `id`, position, velocity, `angle`, `angularVelocity`, density, material, mass, inertia and a
`sleeping` flag. Mass and inertia are computed from the shape and density; `recomputeBodyMass` runs
the calculation again after a shape change.

`bodyOutline(body)` returns `{ kind: "circle", center, radius }` or `{ kind: "polygon", vertices }`
in world space. The renderer and debug draw read the outline.

## Materials

`MATERIALS` maps a material name to its display color, friction and restitution. Material pairs
combine friction as the geometric mean and restitution as the average through `materialPair`.
Floor and wall contacts use `FLOOR_FRICTION` (0.4) and `FLOOR_RESTITUTION` (0.2).

## Collision

Each substep integrates awake bodies under `settings.gravityY` and `settings.damping`, then rebuilds
the spatial hash through `buildSpatialHash`. `candidatePairs` returns unique pairs sorted by body id.
`js/collision.js` supplies SAT contacts for polygon pairs, circle contacts for circle pairs and
circle-polygon contacts. Contacts are resolved in deterministic id order by an impulse solver with
friction, restitution and positional correction. Bodies also collide with the floor and side walls.

An off-center impulse changes a body's angular velocity and angle. A grabbed body is woken before
integration, receives velocity toward the pointer and keeps colliding while held.

## Sleeping

A body whose linear and angular speed stay below `SLEEP_SPEED` and `SLEEP_ANGULAR_SPEED` for
`SLEEP_SUBSTEPS` substeps sleeps and stops integrating. An awake body moving faster than `WAKE_SPEED`
wakes a sleeping body on contact through `wakeBody`. The grabbed body never sleeps.

## See also

- [Simulation](/docs/simulation.md)
- [Interaction](/docs/interaction.md)
- [Scenarios](/docs/scenarios.md)
- [Requirements](/docs/requirements.md)
