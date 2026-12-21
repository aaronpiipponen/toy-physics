# Rigid bodies and collision

Rigid circle and convex polygon bodies move under gravity, collide with one another and the world bounds, and sleep at rest.

## Bodies and outlines

Every rigid body carries a position, velocity, angle, angular velocity, material, density, mass, inertia, sleeping state and rest timer. A circle body carries a radius. A polygon body carries its convex corners in order as offsets from the body position, which is the center of rotation, and needs at least three corners. Density defaults to 1 and material defaults to `default`.

Each body reports its collision outline in world space as a circle with center and radius, or as a polygon whose stored corners are rotated by the body angle around the body position. Axis-aligned bounds give the minimum and maximum coordinate on each axis. An unknown body or outline kind raises an error.

A circle's mass is density times the disc area and its inertia is one half times mass times radius squared. A polygon's mass is density times its area and its inertia is density times the polygon second moment about the body position. An unknown material name raises an error, including an inherited property name such as `toString`.

## Materials

| Material | Color | Friction | Restitution |
| --- | --- | --- | --- |
| `default` | `#ececf2` | 0.4 | 0.2 |
| `wood` | `#b08968` | 0.5 | 0.1 |
| `stone` | `#8d99ae` | 0.8 | 0 |
| `rubber` | `#e5383b` | 0.9 | 0.8 |

Two contacting bodies combine friction as the geometric mean of their friction coefficients and restitution as the greater of their restitution coefficients. Floor and wall contacts pair the body material with `default`.

## Contact detection

Each substep rebuilds a spatial hash of body outline bounds and tests each candidate pair with a separating axis test. Circle pairs report a contact when the distance between centers is less than the sum of their radii. Polygon pairs test the edge normals of both polygons. A circle-polygon pair tests the polygon edge normals and the axis from the circle center to the nearest polygon corner.

Overlapping shapes produce a contact, and separated shapes produce none. A contact carries a unit normal from the first shape toward the second, oriented between the shape centers with a polygon center taken as the average of its corners, and a positive overlap depth in world pixels. Two coincident circle centers use the normal `{ x: 1, y: 0 }`. The depth is the smallest separation along the winning axis, so a shape contained in another reports the distance that separates their projections. Each contact names the two bodies, the normal and the depth. The contact list follows the sorted candidate pair order, which derives from body ids.

## Contact points and clipping

A circle contact carries one contact point. A flat face contact supports the overlapping portion of the two faces, including floor and wall faces, so a body resting off-center on another face is supported across the shared area. A face contact carries one or two points across the overlapping region.

A polygon face that matches the contact normal serves as a reference face, and the most opposed face of the other polygon serves as the incident face. The shared tangent span of the two faces gives one midpoint or two midpoints at the span ends. A pair without a matching polygon reference face uses one midpoint between the two support points opposite the normal. A floor, top, left wall or right wall contact uses the wall face as the reference face and clips a polygon face against it, keeping the face points that penetrate the surface. A circle, a corner or a polygon with no penetrating face point uses one support point opposite the normal.

## Impulse resolution

Contacts resolve in body-id order, followed by each awake body's floor, top, left wall and right wall contacts in that order. Each contact point receives a normal impulse and a friction impulse over 16 velocity iterations. The normal impulse pushes the bodies apart and is never negative. Friction opposes relative tangential motion and clamps to the friction coefficient times the accumulated normal impulse. Restitution applies when the approach speed multiplied by the restitution coefficient reaches 1 world pixel per second, and restitution is zero below that cutoff. The restitution target is fixed from the pre-solve approach speed so every velocity iteration solves toward the same target.

An impulse applied at a contact point away from the body position changes the body angle and angular velocity. A contact at the body center changes linear velocity only.

After the velocity iterations, each contact separates its bodies once along its normal by the full overlap depth, split by inverse mass. Position correction changes positions only. Floor and wall surfaces are immovable, so they receive no impulse and the body takes the full position correction.

Floor and wall contacts come from each awake body's outline bounds. A body extending past the floor receives an upward normal, one past the top receives a downward normal, one past the left wall receives a rightward normal, and one past the right wall receives a leftward normal. Each contact depth is the overlap past that bound. After the solver, every body position shifts by its outline bounds to lie inside the world bounds without changing velocity.

## Sleeping and waking

A body counts as moving when its linear speed exceeds 8 world pixels per second or its absolute angular velocity exceeds 0.5 radians per second. While the body is below both thresholds, its rest timer accumulates by the substep duration. When the rest timer reaches 0.5 seconds, the body sleeps, its velocity and angular velocity become zero, and it skips integration. A moving body resets its rest timer to zero.

A contact between two sleeping bodies is ignored. A contact between a sleeping body and a body that is not moving treats the sleeping body as immovable support. A contact between a sleeping body and a moving body wakes the sleeping body. A sleeping body receives no floor or wall contacts.

A sleeping body wakes when a moving body contacts it, when a grab targets it, or when an explicit wake action runs. An **Erase** action wakes every body in the world. Waking clears the sleeping state and resets the rest timer to zero.

A grabbed body wakes on every substep, resets its rest timer, and does not sleep while the grab holds. Pulling changes the body velocity toward the velocity that closes the gap to the grab point. The body position is never set to the pointer, so the grabbed body is a live body and collides with other bodies during the grab. Its contacts resolve through the same impulse solver as other contacts.
