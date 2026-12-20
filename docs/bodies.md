# Rigid bodies and collision

Rigid circle and convex polygon bodies move under gravity, collide with one another and the floor and side walls, and sleep at rest.

## Bodies and outlines

Every rigid body carries a position, velocity, angle, angular velocity, material, mass, inertia, sleeping flag and rest timer. Circles use a radius, and polygons use convex vertices stored as offsets from the body position, which is the center of rotation.

Mass and inertia derive from the body shape and density. A circle takes density times the disc area for mass and half the mass times the radius squared for inertia. A polygon takes density times the polygon area for mass and density times the polygon second moment about its position for inertia.

`bodyOutline` returns a body's collision outline in world space. A circle outline carries `kind: "circle"`, center and radius. A polygon outline carries `kind: "polygon"` and its local vertices rotated by the body angle around the body position. `outlineBounds` returns the axis-aligned bounds of an outline as `minX`, `maxX`, `minY` and `maxY`, and throws for an unknown outline kind.

## Materials

`MATERIALS` maps a material name to its display color, friction coefficient and restitution coefficient. A body maker throws for a material name outside the table.

| Material | Color | Friction | Restitution |
|---|---|---|---|
| `default` | `#ececf2` | 0.4 | 0.2 |
| `wood` | `#b08968` | 0.5 | 0.1 |
| `stone` | `#8d99ae` | 0.8 | 0 |
| `rubber` | `#e5383b` | 0.9 | 0.8 |

Two contacting bodies combine their material coefficients. Friction is the geometric mean `Math.sqrt(ma.friction * mb.friction)` of the two friction coefficients. Restitution is the greater of the two restitution coefficients. Floor and wall contacts pair the body's material with `default`.

## Collision

Each fixed tick runs two substeps. In each substep the spatial hash reports candidate body pairs, the separating axis test reports contacts, the impulse solver resolves contacts, and finally the body clamp shifts positions back inside the world bounds. Body contacts resolve in `world.contacts` order, which derives from sorted body ids. Floor and wall contacts follow body order, with floor, left wall and right wall order per body.

Each contact gets a contact point from the outlines. The solver runs four velocity iterations over the contacts, applying a normal impulse and a friction impulse in each iteration. Restitution applies when the approach speed times restitution reaches 1 unit per second, and restitution becomes zero below that cutoff. After the velocity iterations the solver separates each contact once by its overlap depth along the normal without changing rotation.

An impulse at a contact point away from the body position changes the body angular velocity by the cross product of the offset and the impulse divided by the inertia. A contact away from the center therefore changes the body angle and angular velocity.

Floor and wall contacts come from each awake body's outline bounds. A body whose bounds extend past the floor receives an upward normal, one past the left wall receives a rightward normal, and one past the right wall receives a leftward normal. A floor or wall contact treats the surface as immovable. After the solver, `collideBodies` clamps every body by shifting its position from `outlineBounds(bodyOutline(body))` without writing velocity.

## Sleeping

A body counts as moving when its linear speed exceeds 8 units per second or the absolute value of its angular velocity exceeds 0.5 radians per second. A body below both thresholds accumulates rest time. When the rest timer reaches 0.5 seconds, the body sleeps, its velocity and angular velocity become zero, and it skips integration.

A contact between a sleeping body and a body that is not moving treats the sleeping body as immovable support, and a contact between two sleeping bodies is ignored. A sleeping body gets no floor or wall contacts. A sleeping body wakes when a moving body contacts it, a grab targets it, or `wakeBody` is called. `wakeBody` clears the sleeping flag and resets the rest timer to zero. A grabbed body wakes each substep, does not sleep, and collides with other bodies while the grab holds.
