## Phase B1 - Rigid bodies in the step core (done)

**Frozen contract:**

- `makeFallingCircle(world, position, radius, density = 1, material = "default")` in `js/bodies.js` is the one circle maker. Every body carries `id` from `world.nextId`, `kind: "circle"`, `position`, `velocity`, `angle`, `angularVelocity`, `radius`, `density`, `material`, `mass` and `inertia`, with `mass = density * Math.PI * radius * radius` and `inertia = 0.5 * mass * radius * radius` at any density, including a non-default density through the same signature.
- `stepRigidBodies(world, dt)` in `js/bodies.js` is the one body step. It applies gravity and damping, advances position and angle by `angularVelocity * dt`, and resolves floor contact at restitution 0.2 and friction factor 0.6. Side wall contact in `collideBodies(world)` in `js/world.js` clamps each body inside the world and reverses `velocity.x` toward the inside. `stepFallingBodies` does not exist.
- `snapshot(world)` in `check.mjs` maps bodies from `{ ...body.position, angle: body.angle, angularVelocity: body.angularVelocity }`, so the 600 tick twin-world equality covers angle beside position.
- Verified at `1bda355`: `node check.mjs` prints `ok` with angle advance, density 2 mass and inertia, and side wall contact assertions, zero new test functions, no production change, and the browser load shows the rigid circles at rest at desktop and phone widths with zero console errors.
