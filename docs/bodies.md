# Rigid bodies

This page describes rigid bodies, materials, collision and sleeping in the playground.

## Rigid bodies

A rigid body is one circle or one convex polygon. Each body carries a position in the world, a velocity, an angle, an angular velocity, a mass and a moment of inertia.

Mass and inertia come from the shape and the density. A circle of radius `r` and density `d` has mass `d * π * r²` and inertia `0.5 * mass * r²`. A polygon has mass `d * abs(area)` and inertia from the polygon inertia sum divided by `12`, scaled by the density. The makers are `makeFallingCircle` for circles and `makePolygon` for polygons in `js/bodies.js`. Polygon points are local coordinates centered on the origin, and the body position and angle act about that origin.

Bodies integrate in fixed ticks under gravity and damping from the world settings. The body step advances position by velocity and advances angle by angular velocity, both scaled by the step duration.

The floor contact in the body step produces a bounce. A body that moves downward into the floor gets its vertical velocity multiplied by `-0.2`, so the floor restitution value is `0.2`. Its horizontal velocity is multiplied by `0.6`, so the floor friction factor is `0.6`. A vertical velocity with magnitude under `1 unit per second` is set to `0` after the bounce.

## Materials

The `MATERIALS` table in `js/bodies.js` holds friction and restitution values by material name. The table holds one entry named `default`, with friction `0.4` and restitution `0.2`.

A pair of contacting bodies derives its values from the two material entries. Pair friction is the mean of the two friction values. Pair restitution is the maximum of the two restitution values.

Both makers throw an error with the text `unknown material` and the name when the table holds no own entry for a given material name. Inherited names such as `toString` have no own entry and throw. The check runs before a body receives an `id`, so a failed maker call consumes no `id`.

## Collision

Each call to `findContacts` and `candidatePairs` in `js/collision.js` rebuilds a spatial hash from current outlines. Candidate pairs share a hash cell and are sorted in ascending order of body `id`. The separating axis test reports one contact per candidate pair whose projections overlap on every tested axis, with depth `0` included for touching pairs. The reported depth is the escape penetration on the winning axis, the smaller relative translation along that axis that separates the projections. A polygon face that attains the extreme projection contributes the midpoint of its points to the contact point.

The solver `solveContacts` runs after the body step in each substep. It runs four passes, and each pass calls `findContacts` again. Contacts resolve in the returned order, which is ascending order of the body `id` pair.

Each pass applies a positional correction first. Each of the four passes recomputes contacts and applies a positional correction by the full depth reported in that pass, split in proportion to inverse mass.

The impulse pass then applies a normal impulse at the contact point when the relative velocity along the normal is approaching. Restitution applies through the pair restitution value when the approach speed along the normal exceeds `1 unit per second`. At lower approach speeds the restitution term is `0`, so resting contacts produce no bounce.

Friction applies in the same pass as a normal impulse. The tangential impulse is clamped to the range from `-friction * jn` to `friction * jn`, where `jn` is the normal impulse magnitude and the friction value is the pair friction.

An impulse at a contact point away from a body center changes the angular velocity of that body. A normal impulse at a contact point on the line of centers produces no angular change. A friction impulse at that point can change angular velocity, because the tangent impulse has a lever arm about each center.

## Sleeping

A body accumulates a rest timer while its speed is under `5 units per second` and its angular speed is under `0.1 radians per second`. The body sleeps when the timer reaches `0.5 seconds`. A sleeping body skips integration in the body step.

A contact wakes a sleeping body when exactly one body in the pair sleeps and the other body moves faster than `20 units per second`. A pair of sleeping bodies produces no motion or impulse. The function `wakeBody` in `js/bodies.js` clears the sleeping state and the rest timer.

The grab target counts as immovable for impulses and positional correction. The solver sets the grab target awake with a zero rest timer in each step, so a held body interacts with contacts and moves other bodies.

## Saved body shape

Body entries in a saved scenario share the fields `id`, `kind`, `position`, `velocity`, `angle`, `angularVelocity`, `density`, `material`, `mass` and `inertia`. The `id` field holds an integer.

A circle entry additionally carries `radius` as a finite number and carries no `points` field. A polygon entry additionally carries `points` and carries no `radius` field.

`points` holds the body local points in maker order, copied by value with `{ ...point }` per point. Point order is outline and contact significant, and a restored polygon holds copies that alias no field of the saved data object.

Validation is per kind. A circle entry requires a finite `radius`. A polygon entry requires `points` to be an array of at least three finite points. Any other `kind` value is invalid at load, matching the unknown kind error of `bodyOutline` in `js/bodies.js`.

A load restores each body with exactly the maker literal for its kind, with the saved field values in place of the maker defaults. A circle restores with the literal of `makeFallingCircle`. A polygon restores with the literal of `makePolygon`.

Each entry writes `sleeping` as a boolean and `restTimer` as a finite number of at least `0`. A load restores both values verbatim. A restored sleeping body skips integration in the body step until a contact or a grab wakes it. The restored rest timer carries the progress toward sleeping. Particle `previous` persistence gives a body the same exact continuation treatment on this point.

## Resizing and erasing

Resizing sets the world width and height and then clamps every body by the extents of its `bodyOutline(body)`. Circle extents are `center ± radius`. Polygon extents are the minimum and maximum of the outline points on each axis.

The clamp shifts `body.position` so the extents sit inside the resized world. When a body is wider or taller than the resized world on an axis, the midpoint of the extents on that axis sits at the midpoint of the world on that axis. A velocity component is zeroed when a clamp pushes the body against that wall.

A resize shift is positional only and wakes no sleeping body. The floor contact in the body step and the wall and floor clamps in `collideBodies` in `js/world.js` wake no sleeping body.

Erasing a body removes the body. Erase removes every constraint that references an erased particle and clears a grab on the erased item. Beside the removal, erase calls `wakeBody` on every remaining body. `wakeBody` clears the sleeping state and the rest timer.

A sleeping body resting on the erased body has no contact to wake it, because the erased body is gone. Calling `wakeBody` on every remaining body lets such a body fall. Adding a body needs no wake rule because the added body starts awake.
