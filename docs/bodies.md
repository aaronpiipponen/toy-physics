# Rigid bodies and collision

This page describes rigid bodies, materials, collision detection, the impulse solver, floor contact and sleeping in the physics playground.

## Body makers

`js/bodies.js` defines `makeFallingCircle(world, position, radius, density = 1, material = "default")` and `makePolygon(world, position, points, density = 1, material = "default")`. Each appends one body to `world.bodies` and returns it with a fresh world id, zero velocity, zero angle, zero angular velocity, `sleeping: false` and `restTime: 0`. The remaining fields are `id`, `kind`, `position`, `velocity`, `angle`, `angularVelocity`, `radius` for a circle or `vertices` for a polygon, `density`, `material`, `mass` and `inertia`.

`makePolygon` copies the local vertices and accepts either winding. A negative signed area reverses the vertex order and makes the signed area positive. The stored vertices are recentered on the polygon centroid in positive winding. The maker throws when the material name is unknown, when fewer than three points arrive, when the signed area is zero, or when the vertex set is not strictly convex.

| Shape | Mass | Inertia |
|---|---|---|
| Circle | `density * Math.PI * radius * radius` | `0.5 * mass * radius * radius` |
| Polygon | `density * area` | `(density / 12) * inertiaSum` |

For a polygon, `area` is half the sum over edges of the cross product of consecutive recentered vertices. `inertiaSum` is the sum over edges of that cross product times `current.x * current.x + current.x * next.x + next.x * next.x + current.y * current.y + current.y * next.y + next.y * next.y`.

## Materials

`MATERIALS` in `js/bodies.js` maps each valid material name to its display color, friction coefficient and restitution. Both body makers throw `unknown material: <name>` for a name outside the table.

| Material | Color | Friction | Restitution |
|---|---|---|---|
| `default` | `#ececf2` | 0.4 | 0.2 |
| `rubber` | `#f0a35e` | 0.8 | 0.6 |
| `ice` | `#7fd4f0` | 0.1 | 0.05 |

Module-scoped `materialContact(materialA, materialB)` combines two materials for a body-pair contact. Friction is the geometric mean `Math.sqrt(a.friction * b.friction)` and restitution is the larger of the two restitution values. An unknown name in either argument throws `unknown material: <name>`.

## Outlines and bounds

`bodyOutline(body)` in `js/bodies.js` returns the world-space collision outline. A circle yields `{ kind: "circle", center, radius }`. A polygon yields `{ kind: "polygon", points }` with its stored vertices rotated by the body angle and translated to the body position. An unknown body kind throws.

`bodyBounds(body)` derives the axis-aligned world-space bounds `{ minX, minY, maxX, maxY }` from `bodyOutline`. The renderer draws each body shape in `js/render.js` from `bodyOutline` and fills it with `MATERIALS[body.material].color`.

## Candidate pairs and contacts

`js/spatialHash.js` exports `CELL_SIZE = 64` and `candidatePairs(bodies, boundsOf, cellSize = CELL_SIZE)`. Each call builds a fresh hash over the axis-aligned bounds in inclusive cell ranges. It returns `[bodyA, bodyB]` pairs with `bodyA.id < bodyB.id`, sorted by body id, without self pairs or duplicates. `stepRigidBodies` in `js/bodies.js` rebuilds the hash on every substep.

`js/sat.js` exports `contactBetween(outlineA, outlineB)`. It returns `null` for separated outlines. For overlapping circle-circle, circle-polygon and polygon-polygon outlines it returns `{ normal, penetration, points }`, with a unit normal from outline A toward outline B, a positive overlap depth and one or two world-space contact points. Inputs are not mutated, and unknown outline kinds throw.

`stepRigidBodies` maps each body outline, tests the candidate pairs with `contactBetween`, and assigns `world.contacts` on every call, including an empty array. Each body-pair contact carries `a`, `b`, `normal`, `penetration`, `points`, `friction` and `restitution` from `materialContact`. The contact list is transient derived state.

## Floor contacts and side walls

The module-scoped function `floorSupportPoint(body)` in `js/bodies.js` returns the world-space support point against the floor. A circle uses its center plus its radius downward. A flat polygon bottom edge uses the average x of its lowest vertices within `FLOOR_SUPPORT_EPSILON = 1e-6`.

The module-scoped function `floorContact(world, body)` builds a floor contact when the support reaches the floor and returns `null` otherwise. The contact has `a: body`, `b: null`, normal `{ x: 0, y: 1 }` pointing from the body toward the floor, `penetration: support.y - world.height`, `points: [support]`, `friction: FLOOR_FRICTION = 0.4`, `restitution: FLOOR_RESTITUTION = 0.2` and `restSpeed: REST_SPEED = 1`. It leaves the body position and velocity as they are. `stepRigidBodies` calls it for each awake body after integration and collects the results in a local floor-contact array that lives for one call. Floor and side walls are not material pairs.

The module-scoped function `resolveSideWalls(world, body)` clamps a body inside the world side walls from `bodyBounds` and reflects its horizontal velocity at the left or right wall.

## Contact solver

`solveContacts(world, floorContacts)` in `js/solver.js` resolves the floor contacts in body id order followed by the contacts in `world.contacts` in id-pair order. It reads each contact and its points in array order. The solver stores no state on bodies or the world and leaves `world.contacts` entries untouched.

Each contact runs through `SOLVER_ITERATIONS = 10` sequential impulse iterations. For one contact, the normal impulses for its one or two points are computed from one shared velocity snapshot and then applied together. After that, the tangent impulses for the same points are computed together and applied together. A contact with a sleeping or static partner on both sides is skipped, and a sleeping body has zero inverse mass and inverse inertia.

`b` in a floor contact is the static floor partner `null`, with zero velocity, inverse mass and inverse inertia. A body contact restitutes when its signed relative normal velocity `vn` is below `-RESTITUTION_SPEED` with `RESTITUTION_SPEED = 1` world units per second, which is a closing normal speed above 1 world unit per second. The bounce target is `-restitution * vn`, and otherwise zero. A floor contact computes the closing speed toward the floor, takes `restitution * closing`, and uses that value as the bounce target when it reaches `restSpeed`, and zero otherwise. Friction is clamped to the contact friction coefficient times the accumulated normal impulse.

The position pass corrects body-contact overlap beyond `PENETRATION_SLOP = 0.05` world units, split by inverse mass between the two bodies. A floor contact corrects its full penetration and moves the body away from the floor. A sleeping body has zero inverse mass and does not move in this pass.

## Sleeping

Every body carries a transient `restTime` in seconds initialized to zero by both makers. `SLEEP_LINEAR_SPEED = 1` world unit per second, `SLEEP_ANGULAR_SPEED = 0.1` radians per second and `SLEEP_TIME = 0.5` seconds are module-scoped constants in `js/bodies.js`. A body is supported when it has a floor contact or a body contact in the substep.

`stepRigidBodies` integrates only non-sleeping bodies. Sleeping bodies skip integration, floor and wall contact. A sleeping body has zero `velocity.x`, `velocity.y` and `angularVelocity`. After the contact solve, `updateSleep(world, dt, supported)` accumulates `dt` in `restTime` for an awake supported body whose linear speed is at most `SLEEP_LINEAR_SPEED` and whose angular speed magnitude is at most `SLEEP_ANGULAR_SPEED`. When `restTime` reaches `SLEEP_TIME`, the body sets `sleeping = true` and zeroes its linear and angular velocity. Otherwise its `restTime` resets to zero.

Before the solve, `stepRigidBodies` checks each body contact in array order. A sleeping body in contact with an awake body is woken through `wakeBody` when the awake body moves faster than `SLEEP_LINEAR_SPEED + Math.abs(world.settings.gravityY) * dt` or spins faster than `SLEEP_ANGULAR_SPEED`. The module-scoped function `isMoving(body, wakeSpeed)` tests the body's linear speed against `wakeSpeed` and its angular speed magnitude against `SLEEP_ANGULAR_SPEED`. `wakeBody(body)` sets `sleeping = false` and resets `restTime` to zero. The grabbed target from `world.grab.target` is set awake with `restTime = 0` on each `updateSleep` call and never sleeps while held.

## Headless checks

`check.mjs` is a Node script that steps the simulation headlessly and throws on a failed assertion. It covers unique and deterministic ids, circle mass and inertia, floor settle, the grab wake and pull, recorded pin and unpin events, polygon mass, inertia, rotated outline and wall and floor bounds, spatial hash candidate pair counts and id order for 64 and 256 bodies, and circle-circle, circle-polygon in both orders and polygon-polygon SAT contacts.

The material, solver, stack and held-body checks cover material colors distinct from each other and from `#232434`, an off-center impulse that changes a polygon's angle and angular velocity and slows an incoming circle, identical twin worlds over 60 ticks, rubber and ice separation speed, three stacked squares that settle, rest on the floor and sleep, a falling circle that wakes a sleeping stack box, and a grabbed circle that collides with another circle over 400 ticks while staying awake with overlap at most `CONTACT_TOLERANCE = 0.5`.
