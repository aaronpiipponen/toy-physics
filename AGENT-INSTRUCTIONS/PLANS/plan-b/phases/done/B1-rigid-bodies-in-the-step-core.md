## Phase B1 - Rigid bodies in the step core

**Status:** done.
**Depends on:** none.
**Gate level:** standard.

**Frozen contract:**
- Every entry in `world.bodies` is a rigid body carrying `id`, `kind`, `position`, `velocity`, `angle`, `angularVelocity`, `density`, `material`, `mass`, `inertia` and `sleeping`.
- `makeFallingCircle(world, position, radius, density = 1, material = "default")` in `js/bodies.js` creates a circle body with zero velocity, zero angle and zero angular velocity. Its mass is `density * pi * radius^2` and its inertia is `0.5 * mass * radius^2`. An unknown material throws.
- `stepRigidBodies(world, dt)` in `js/bodies.js` replaces `stepFallingBodies`, and `stepWorld` calls it in the body step position. `stepFallingBodies` no longer exists.
- Rigid body integration applies `world.settings.damping` to linear and angular velocity, `world.settings.gravityY` to vertical velocity, and advances position and angle by `dt`.
- Floor contact uses friction 0.4, restitution 0.2 and a rest speed of 1. A circle reaching the floor is placed one radius above it, bounces with the floor restitution when the reflected speed reaches the rest speed, and otherwise stops vertically. The contact impulse changes linear and angular velocity together.
- `pullGrab` stays before the body step and the body step never sets a grabbed body's position.
- The opening state remains three circle bodies built through `makeFallingCircle`. Bodies do not collide with each other yet.
- `check.mjs` proves circle disc mass and inertia, that every opening circle settles one radius above the floor, seeded determinism over 600 ticks, the grab pull and the recorded events.
