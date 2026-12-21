# Rigid bodies and collision

This page describes rigid circles and convex polygons, their materials, collision contacts, the impulse solver and sleeping in the simulation.

## Body shapes and fields

Two body makers add rigid bodies to `world.bodies`. `makeFallingCircle(world, position, radius, density = 1, material = "default")` adds one circle, and `makePolygon(world, position, vertices, density = 1, material = "default")` adds one convex polygon.

Every body carries `id` from `world.nextId`, `kind`, `position`, `velocity`, `angle`, `angularVelocity`, `material`, `mass`, `inertia`, `sleeping` and `restTime`. Both makers start with zero velocity, zero angular velocity and zero angle. A circle stores `radius` and `density`. A polygon stores `density` and `vertices` as the caller's local offsets around the body centroid in clockwise canvas order. The maker copies each given vertex into its own `{ x, y }` object, so callers supply convex vertices centered on the body centroid and ordered clockwise in canvas space.

For a circle, mass is density times disc area and inertia is half of mass times radius squared. For a polygon, mass is density times the signed polygon area, and inertia is `(density / 12)` times the sum over edges of `cross * (x_i² + x_i * x_next + x_next² + y_i² + y_i * y_next + y_next²)`, where `cross` is the 2D cross product of consecutive vertices and the last edge wraps to the first. Counterclockwise vertices produce negative mass and inertia. An unknown material name throws from either maker.

`bodyOutline(body)` returns the world-space collision outline as `{ kind: "circle", center, radius }` or `{ kind: "polygon", points }`, and throws on an unknown body kind. `bodyBounds(body)` returns the axis-aligned world-space bounds as `{ minX, maxX, minY, maxY }`.

`stepRigidBodies` scales an awake body's velocity and angular velocity by `settings.damping`, adds `settings.gravityY * dt` to its vertical velocity, advances its position and angle, and resolves floor contact with friction `0.4` and restitution `0.2`. When `bodyBounds(body).maxY` exceeds `world.height`, the body moves up by the excess, a downward vertical velocity reverses and scales by restitution `0.2` and becomes zero when its resulting vertical speed is below `1` world unit per second, and horizontal and angular velocity each scale by `1 - 0.4`. The side walls in `collideBodies` clamp a body by its bounds and set its horizontal velocity away from the wall, to `Math.abs(body.velocity.x)` at the left wall and `-Math.abs(body.velocity.x)` at the right wall.

## Materials and contact values

`MATERIALS` is the material table keyed by name. Each entry carries `color`, `friction` and `restitution`.

| Material | Color | Friction | Restitution |
|---|---|---|---|
| `default` | `#ececf2` | 0.4 | 0.2 |
| `rubber` | `#e05a5a` | 0.9 | 0.6 |
| `ice` | `#5ac8e0` | 0.1 | 0.05 |

The three colors differ from each other and from the page background `#232434`. `js/render.js` draws each body with its material's color.

`materialPair(materialA, materialB)` returns `{ friction, restitution }` for a contact between two materials. Friction is the geometric mean `Math.sqrt(a.friction * b.friction)` and restitution is the maximum `Math.max(a.restitution, b.restitution)`. Names are looked up as own entries in `MATERIALS`, and an absent name throws `unknown material: <name>`.

## Broadphase and contacts

The spatial hash in `js/hash.js` uses a cell size of `64` world units (`HASH_CELL_SIZE`). `findCandidatePairs(bodies, cellSize = HASH_CELL_SIZE)` rebuilds the grid from the given bodies on each call and returns every distinct pair `{ a, b }` sharing at least one cell. Each pair has `a.id < b.id`, and the list is ordered by `a.id` then `b.id`. A pair is a candidate when both bodies' bounds span at least one shared cell.

`satContact(a, b)` in `js/sat.js` returns a contact when the two bodies overlap and `null` otherwise. A contact holds `{ a, b, normal, penetration, points }` with `a.id < b.id`, `normal` a unit vector from `a` toward `b`, non-negative `penetration` depth along `normal`, and one or two world-space `{ x, y }` contact points. Circle-circle returns the midpoint of the overlap segment along the center line, circle-polygon returns the closest point on the polygon boundary, and polygon-polygon returns one or two points clipped from the incident edge.

`world.contacts` holds the non-null contacts of the last substep in candidate-pair order. Contact detection writes no body velocity or position.

## Impulse solver

`solveContacts(world)` in `js/solver.js` sorts `world.contacts` in place by `a.id` then `b.id`. Contact points keep their order from the narrowphase. The solver makes two impulse passes over the sorted contacts in each substep and then applies positional correction.

A contact of two sleeping bodies is skipped. When exactly one body is sleeping and the other is awake with linear speed above `2` world units per second or absolute angular speed above `0.05` radians per second, the solver wakes the sleeping body. After this wake step, a sleeping body has zero inverse mass and zero inverse inertia and acts as static, while an awake body uses `1 / mass` and `1 / inertia`.

For each contact, the material pair supplies friction and restitution. At each contact point, the solver computes the offset from each body center to the point and the velocity of the point on each body as `{ x: velocity.x - angularVelocity * r.y, y: velocity.y + angularVelocity * r.x }`. Relative point velocity is the difference `vB - vA`, and `vn` is its dot product with the contact normal.

When `vn < 0`, the point receives a normal impulse `j = -(1 + restitution) * vn / denom` with `denom = invMassA + invMassB + invInertiaA * cross(rA, normal)² + invInertiaB * cross(rB, normal)²`, where `cross(a, b)` is `a.x * b.y - a.y * b.x`. Restitution is zero when `vn > -1`, which is a closing speed below `1` world unit per second, and comes from the material pair otherwise. The impulse `normal * j` changes each body's linear velocity by the impulse times inverse mass and its angular velocity by the cross product of its point offset and the impulse times inverse inertia, with opposite signs for the two bodies.

The solver then recomputes relative point velocity and computes `vt = dot(vRel, tangent)` along `tangent = { x: -normal.y, y: normal.x }`, then applies a friction impulse with `jt = -vt / tangentDenom`, clamped from `-(friction * j)` to `friction * j`. `tangentDenom` uses the same inverse mass and inverse inertia terms with the tangent, and the friction impulse `tangent * jt` changes each body's velocity with the same inverse mass and inverse inertia terms as the normal impulse. A point with `vn >= 0` receives no normal or friction impulse.

After the impulse passes, each contact not skipped as both sleeping receives one positional correction that changes no velocity. The solver computes `correction = Math.max(penetration - 0.05, 0) * 0.8` and moves body `a` by `-normal * correction * invMassA / (invMassA + invMassB)` and body `b` by `normal * correction * invMassB / (invMassA + invMassB)`, leaving a sleeping body unmoved.

## Sleeping

Sleep constants live in `js/bodies.js`. `SLEEP_LINEAR_SPEED` is `2` world units per second, `SLEEP_ANGULAR_SPEED` is `0.05` radians per second, and `SLEEP_TIME` is `0.5` seconds.

`updateBodySleep(world, dt)` runs each substep. The grab target (`world.grab.target` when a grab exists) is always awake and has its `restTime` cleared. A sleeping body is skipped. An awake body whose velocity length is at most `SLEEP_LINEAR_SPEED` and whose absolute angular velocity is at most `SLEEP_ANGULAR_SPEED` adds `dt` to `restTime`. When `restTime` reaches `SLEEP_TIME`, the body becomes sleeping and its velocity and angular velocity are set to zero. A body above either threshold has `restTime` reset to zero.

`stepRigidBodies` skips sleeping bodies, so they receive no gravity, damping, integration or floor contact. The solver treats sleeping bodies as static, and a contact between two sleeping bodies is not resolved. `wakeBody(body)` sets `sleeping` to false and resets `restTime` to zero. The solver calls `wakeBody` when an awake body moves above either sleep threshold against a sleeping body, and `pullGrab` calls `wakeBody` on the grabbed body.

## Substep order

`stepWorld` advances one fixed tick through two substeps. Each substep runs the following calls in order:

1. `integrateParticles`
2. `pullGrab`
3. `stepRigidBodies`
4. `detectBodyContacts`
5. `solveContacts`
6. `solveClothConstraints`
7. `collideParticles`
8. `collideBodies`
9. `updateBodySleep`

Contact detection fills `world.contacts` from the candidate pairs and SAT results. The impulse solver resolves those contacts, and the sleep update runs after wall and floor position clamps. The step order is the same in both substeps, and `world.tick` advances once per tick.
