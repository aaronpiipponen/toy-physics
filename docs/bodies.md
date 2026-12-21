# Rigid bodies and collision

Rigid circle and convex polygon bodies move under gravity, collide with one another and the world bounds, and sleep at rest.

## Bodies and outlines

Every rigid body carries a position, velocity, angle, angular velocity, material, mass, inertia, sleeping state and rest timer. Circles use a radius, and polygons use convex ordered vertices stored as offsets from the body position, which is the center of rotation. A polygon needs at least three corners in convex order.

Mass and inertia come from the body shape and its density. A circle's mass follows from the disc area, and its inertia follows from the mass and radius. A polygon's mass follows from the polygon area, and its inertia from the polygon second moment about the body position.

Each body reports its collision shape in world space as either a circle with center and radius or a polygon with its stored vertices rotated by the body angle around its position. Axis-aligned bounds give the minimum and maximum coordinate on each axis. Another shape kind raises an error.

## Materials

Each body names one of the four materials below, with its display color, friction coefficient and restitution coefficient.

| Material | Color | Friction | Restitution |
|---|---|---|---|
| `default` | `#ececf2` | 0.4 | 0.2 |
| `wood` | `#b08968` | 0.5 | 0.1 |
| `stone` | `#8d99ae` | 0.8 | 0 |
| `rubber` | `#e5383b` | 0.9 | 0.8 |

A material name outside the table raises an error, including inherited property names. Two contacting bodies combine friction as the geometric mean of their friction coefficients and restitution as the greater of their restitution coefficients. Floor and wall contacts pair the body's material with `default`.

## Collision

Each fixed tick runs two substeps. Each substep reports candidate body pairs through the spatial hash, detects contacts with the separating axis test, resolves contacts with the impulse solver, and finishes with the bounds clamp. Body contacts resolve in ascending body-id order, and each body's floor, top, left-wall and right-wall contacts follow floor, top, left wall and right wall order.

Overlapping shapes produce a contact, and separated shapes produce none. A contact carries a unit normal from the first shape toward the second, oriented between their centers with a polygon center taken as the average of its corner points, and a positive overlap depth in world pixels. The depth is the smallest separation along the winning axis, so a shape contained in another reports the distance that separates their projections. Circle pairs, polygon pairs and circle-polygon pairs produce contacts.

A flat face contact supports the overlapping portion of the two faces, including floor and wall faces, so a body resting off-center on another face is supported across the shared area. Circle contacts have one point, and face contacts have one or two points across the overlapping region. Contacts receive normal and friction impulses, with friction resisting sliding up to the friction coefficient of the material pair. Restitution applies when the approach speed multiplied by the restitution coefficient reaches 1 world pixel per second, and restitution is zero below that cutoff. After contact resolution, each contact separates the bodies once along its normal by its overlap depth without changing rotation. Floor and wall surfaces are immovable.

An impulse applied at a contact point away from the body position changes the body angle and angular velocity.

Floor and wall contacts come from each awake body's outline bounds. A body extending past the floor receives an upward normal, one past the top receives a downward normal, one past the left wall receives a rightward normal, and one past the right wall receives a leftward normal. After the solver, every body's position is shifted by its outline bounds to stay inside the world bounds without changing velocity.

## Sleeping

A body counts as moving when linear speed exceeds 8 world pixels per second or absolute angular velocity exceeds 0.5 radians per second. Below both thresholds rest time accumulates, and when the rest timer reaches 0.5 seconds the body sleeps, its velocity and angular velocity become zero, and it skips integration.

A contact between a sleeping body and a body that is not moving treats the sleeping body as immovable support, and a contact between two sleeping bodies is ignored. A sleeping body receives no floor or wall contacts. A sleeping body wakes when a moving body contacts it, when a grab targets it, or when it is explicitly woken. Waking clears the sleeping state and resets the rest timer to zero. A grabbed body wakes each substep even when it was sleeping, does not sleep, and collides with other bodies while the grab holds.
