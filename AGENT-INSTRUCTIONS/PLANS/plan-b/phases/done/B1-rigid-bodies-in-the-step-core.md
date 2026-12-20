## Phase B1 - Rigid bodies in the step core

**Frozen contract.** Later phases build on these decisions and guarantees.

**Body shape.** `makeFallingCircle(world, position, radius, density = 1, material = "default")` in `js/bodies.js` keeps its signature and returns a rigid circle carrying `{ id, kind: "circle", position, velocity, angle: 0, angularVelocity: 0, radius, density, material, mass, inertia, sleeping: false }`. Mass is `density * π * radius²`, inertia is `0.5 * mass * radius²`; an unknown material throws. `bodyOutline(body)` returns `{ kind: "circle", center, radius }` and throws on an unknown kind.

**Body step and floor.** `stepRigidBodies(world, dt)` in `js/bodies.js` replaces `stepFallingBodies` in the same `stepWorld` substep slot after `pullGrab`; `stepFallingBodies` is deleted. Every body integrates under `world.settings.gravityY` and `world.settings.damping`, updating position, velocity, angle and angular velocity. Floor contact at `world.height` clamps the body one radius above the floor and applies floor friction 0.4 and restitution 0.2 at the contact point, with a small resting threshold that stops low-speed bounces; the contact changes horizontal velocity and angular velocity through the contact point. `wakeBody` and `world.grab` behavior are unchanged.

**Invariants and boundaries.**
- One body maker and one body step: every body in `world.bodies` integrates through `stepRigidBodies`.
- Bodies keep `position` and `velocity`; the body step never sets a grabbed body's position as a grab teleport.
- Floor constants are module constants `FLOOR_FRICTION = 0.4`, `FLOOR_RESTITUTION = 0.2` and `REST_SPEED = 1` in `js/bodies.js`.
- `js/world.js` changed only the import and the `stepRigidBodies` call site; the substep order is unchanged.
- No new test functions are added. `check.mjs` remains one script and adds the disc mass and inertia assertion and the dropped-circle floor settle assertion.

**Known carry-over.** none.

**Exit state.** Every body is a rigid circle from `makeFallingCircle`, integrates in the one body step, settles one radius above the floor and replays identically from one seed.
