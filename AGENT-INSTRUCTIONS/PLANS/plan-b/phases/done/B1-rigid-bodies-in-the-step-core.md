## Phase B1 - Rigid bodies in the step core (done)

**Status:** done.
**Gate level:** standard.

**Frozen contract:**

- `makeFallingCircle(world, position, radius, density = 1)` in `js/bodies.js` appends and returns a rigid circle: `kind: "circle"`, copied `position`, `velocity` zero, `angle` and `angularVelocity` zero, `radius`, `density`, `mass = density * Math.PI * radius * radius` and `inertia = 0.5 * mass * radius * radius`. The body carries no `id`, `material` or `sleeping` field.
- `stepRigidBodies(world, dt)` in `js/bodies.js` is the one body step, called from `stepWorld` in `js/world.js` between `integrateParticles` and `solveClothConstraints`. Per body in array order it adds `gravityY * dt` to `velocity.y`, damps `velocity.x`, `velocity.y` and `angularVelocity` by `settings.damping`, advances position and angle, then resolves the floor contact at friction 0.4 and restitution 0.2 with a rest threshold of 1 on `velocity.y` applied after the normal impulse and before friction. `collideBodies` in `js/world.js` owns the side walls and keeps the floor position clamp.
- `check.mjs` proves the rigid fields and formulas, floor friction moving slip into spin within 10 ticks, and a resting floor position at tick 600. Determinism replay from one seed holds.

**Exit state:** every body is a rigid circle from `makeFallingCircle`, integrates in the one body step under gravity and damping, carries angle and angular velocity, and rests one radius above the floor with floor friction applied.
