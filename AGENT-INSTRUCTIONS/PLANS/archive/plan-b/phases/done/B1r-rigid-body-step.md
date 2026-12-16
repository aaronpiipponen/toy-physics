## Phase B1r - Rigid body step (done)

**Frozen contract:**

- `stepWorld(world)` in `js/world.js` runs two substeps of `FIXED_DT / SUBSTEPS`, then increments `tick`. The body step sits at slot 2, between `integrateParticles(world, dt)` and `solveClothConstraints(world, world.settings.constraintIterations)`, followed by `collideParticles(world)` and `collideBodies(world)`.
- `makeFallingCircle(world, position, radius, density = 1, material = "default")` in `js/bodies.js` is the one circle maker. It appends and returns `{ kind: "circle", position, velocity, angle: 0, angularVelocity: 0, radius, density, material, mass, inertia }` with `mass = density * Math.PI * radius * radius` and `inertia = 0.5 * mass * radius * radius`. Existing 3-argument callers keep working. No `id`, `sleeping`, outline, wake or grab seam exists on this branch.
- `stepRigidBodies(world, dt)` in `js/bodies.js` is the one body step. It applies `settings.gravityY` and `settings.damping`, advances position and angle, and resolves the floor contact at friction 0.4 (horizontal factor 0.6) and restitution 0.2. `stepFallingBodies` does not exist.
- Particle integration, `settings.kinds` and the constraint pass position are untouched by the body side. No settings key is added here, and no `pullGrab` call exists.
