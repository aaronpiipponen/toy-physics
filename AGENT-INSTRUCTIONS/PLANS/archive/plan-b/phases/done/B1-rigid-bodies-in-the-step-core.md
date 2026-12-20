## Phase B1 - Rigid bodies in the step core

**Gate level:** standard.
**Status:** done.

**Contract:**
- `makeFallingCircle(world, position, radius, density = 1, material = "default")` in `js/bodies.js` appends and returns one rigid circle `{ id, kind: "circle", position, velocity, angle, angularVelocity, radius, density, material, mass, inertia, sleeping }` with zero velocity and zero angle. `mass = density * Math.PI * radius * radius` and `inertia = 0.5 * mass * radius * radius`. An unknown material throws.
- `stepRigidBodies(world, dt)` in `js/bodies.js` is the one body step. It applies `settings.gravityY` and `settings.damping` to body velocity and angular velocity, advances position and angle, and resolves floor contact at friction `0.4` and restitution `0.2`. `stepFallingBodies` does not exist.
- `stepWorld` in `js/world.js` calls `stepRigidBodies` in its place, after `pullGrab` and before the cloth constraint pass, in both substeps. `pullGrab` still wakes and pulls a grabbed body without setting its position.
- `bodyOutline` returns `{ kind: "circle", center, radius }` for a circle.
- `js/render.js` still draws every body from `bodyOutline`.

**Invariants later phases depend on:**
- Every body keeps `position` and `velocity` objects, a `material` name in `MATERIALS`, and a unique `id` from `world.nextId`.
- `check.mjs` checks disc mass and inertia, the density argument, floor rest one radius above the floor, determinism over 600 ticks, the grab pull and the recorded events.
