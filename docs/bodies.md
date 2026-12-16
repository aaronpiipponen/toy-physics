# Rigid bodies and collision

This page describes rigid circles and convex polygons, materials, contacts, sleeping, and the held body in the playground.

## Bodies and makers

`makeFallingCircle(world, position, radius, density = 1, material = "default")` appends a rigid circle with zero velocity and returns it. Circle mass equals density times π times radius squared. Circle inertia equals one half of mass times radius squared. A circle carries `boundingRadius` equal to its radius.

`makePolygon(world, position, vertices, density = 1, material = "default")` appends a rigid convex polygon with zero velocity and returns it. Vertex order and convexity are caller promises. Vertices are local coordinates around the centroid, in one consistent winding, and the maker copies them. Polygon mass equals density times polygon area. Polygon inertia equals density times the absolute per edge inertia sum divided by 12. Polygon `boundingRadius` equals the largest vertex distance from the position.

Every body carries `kind`, `id`, `position`, `velocity`, `angle`, `angularVelocity`, `density`, `material`, `mass`, and `inertia`. A circle also carries `radius`, and a polygon also carries `vertices`. Each maker assigns `id` from `world.nextId` and increments `world.nextId`. Every body starts with `sleeping: false` and `sleepTimer: 0`.

`bodyOutline(body)` returns `null` for a circle. `bodyOutline(body)` returns one world space point per local vertex for a polygon, rotated by `body.angle` and translated by `body.position`.

## Materials

`MATERIALS` in `js/bodies.js` holds one entry per material name. Each entry carries `friction`, `restitution`, and `color`.

| Material | Friction | Restitution | Color |
| --- | --- | --- | --- |
| `default` | 0.4 | 0.2 | `#ececf2` |
| `rubber` | 0.9 | 0.6 | `#c96a4a` |

The renderer fills each body with `MATERIALS[body.material].color`. `MATERIALS[body.material]` is `undefined` for an unknown material name. Reading `color` in the renderer or `friction` or `restitution` in the solver then throws a `TypeError`. The makers validate no material name.

For a contact, pair friction equals the square root of the product of the two material friction values. Pair restitution equals the larger of the two material restitution values. Pair restitution equals 0 when the speed along the contact normal is at most 20 units per second.

The floor contact reads the `default` entry, with friction 0.4 and restitution 0.2. A circle on the floor receives a friction impulse at the floor contact point, clamped by friction times the normal impulse. A polygon on the floor receives a normal impulse and a friction impulse at the contact point. The contact point is the lowest outline point, or the midpoint of the lowest edge for a flat edge landing. The friction impulse is clamped to friction times the normal impulse. Both floor values come from the `default` material for every body.

A floor bounce with velocity magnitude below 1 unit per second ends at zero vertical velocity. `collideBodies` in `js/world.js` clamps an awake body inside the walls by its outline extents or its radius and fully reflects horizontal velocity on wall contact. A sleeping body receives no wall clamp.

## Contacts and the impulse solver

Each substep rebuilds a spatial hash with 64 unit cells from body positions and bounding radii. Candidate pairs come from shared cells. `findContacts(world)` runs SAT over candidate pairs for circle and circle, polygon and polygon, and polygon and circle pairs. A contact carries `a`, `b`, `normal`, `depth`, and `point`. The normal points from `a` to `b`. Depth equals the smallest axis overlap above 0. Point equals the midpoint of the two facing support points.

`resolveContacts(world)` in `js/solver.js` sorts `world.contacts` by `a.id` and then `b.id`. The solver applies a normal impulse at the contact point when the point velocity along the normal is approaching. The solver applies a tangent friction impulse on approaching contacts at the contact point, inside the same approaching branch as the normal impulse and clamped to plus or minus pair friction times the normal impulse. An impulse at a radius from a body center changes `angularVelocity` through the cross product of the radius and the impulse times inverse inertia. Positional correction moves each body along the normal by an amount proportional to depth above a slop of 0.01 units, split by inverse mass with factor 0.8. Positional correction writes no angle.

Sleeping bodies have inverse mass 0 and inverse inertia 0 in the solver. A pair of two sleeping bodies is skipped before the SAT test and reports no contact. A pair with one sleeping body reports a contact.

## Sleeping and the held body

After floor handling, `stepRigidBodies(world, dt)` counts a quiet interval for an awake body that is not held. The count grows when speed is below 10 units per second and absolute angular velocity is below 0.1 radians per second. The count resets to 0 in every other case. At a count of 0.5 seconds, the body sets `sleeping` to `true` and zeroes velocity and angular velocity. A sleeping body skips integration in `stepRigidBodies`.

`wakeBody(body)` sets `sleeping` to `false` and `sleepTimer` to 0. The solver wakes a sleeping body when the other body in the contact has speed above 20 units per second.

`world.grab` is `null` or a `{ target, point }` record, where `target` is the grabbed body or particle and `point` is the pointer position in world units. The pull in `js/world.js` wakes a grabbed body and eases its velocity toward `point`. Its position receives no direct assignment from the pull. A held body wakes in `stepRigidBodies` and in the solver wake check. A held body never sleeps. A held body collides with its real mass and inverse inertia, like any awake body.
