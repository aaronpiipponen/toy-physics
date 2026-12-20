## Phase B1 - Rigid bodies in the step core

**Status:** done.
**Depends on:** none (starting tree at the seed `main` head).

**Frozen contract:**
- `makeFallingCircle(world, position, radius, density = 1, material = "default")` in `js/bodies.js` keeps its signature and its throw on an unknown material. It appends `{ id: world.nextId++, kind: "circle", position, velocity, angle: 0, angularVelocity: 0, radius, density, material, mass, inertia, sleeping: false }` with zero velocity, `mass = density * Math.PI * radius * radius` and disc `inertia = 0.5 * mass * radius * radius`, and returns the body. Existing three-argument callers pass.
- `bodyOutline(body)` returns `{ kind: "circle", center, radius }` for circles and throws on an unknown kind. `wakeBody(body)` clears `sleeping`; `MATERIALS` still holds only `default` with color `#ececf2`.
- `stepRigidBodies(world, dt)` in `js/bodies.js` replaces the deleted `stepFallingBodies` in its substep position in `stepWorld` (after `pullGrab`, before `solveClothConstraints`). For every body it applies `world.settings.gravityY` and `world.settings.damping` to `velocity` and `angularVelocity`, integrates `position` and `angle`, and resolves floor contact at `body.position.y > world.height - body.radius` by placing the body at `world.height - body.radius`, bouncing a downward speed at `FLOOR_RESTITUTION` 0.2 with speeds under `REST_SPEED` 1 zeroed, and scaling `velocity.x` and `angularVelocity` by `1 - FLOOR_FRICTION` (0.4) while touching the floor. `FLOOR_FRICTION` and `FLOOR_RESTITUTION` are exported from `js/bodies.js`.
- One body step exists; `stepFallingBodies` is gone. `pullGrab` and `wakeBody` keep their behavior and the grab never sets a body's position.
- `js/world.js` changed only its `./bodies.js` import and the `stepWorld` call from `stepFallingBodies` to `stepRigidBodies`; `js/vec2.js` is unchanged. No docs page changed in this phase.
- `check.mjs` asserts the opening bodies' mass and inertia follow the disc formulas, bodies start with zero angle and angular velocity, and after 600 ticks every body rests one radius above the floor with zero velocity. The existing id, determinism, outline, grab and event assertions stay. Test budget: 0 test functions added or deleted.

**Carry-over for B2:**
- `collideBodies` in `js/world.js` still repeats the floor clamp now owned by `stepRigidBodies`. B2's shape-aware wall clamp removes its vertical floor check (keeping only side-wall clamping through shape bounds), so floor contact has one owner; no extra test function is added for the duplicate.
