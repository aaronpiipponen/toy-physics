## Phase A2r - Wind in world settings and particle integration

**Outcome:** `world.settings.wind = { x: -200, y: 0 }` is an acceleration in pixels per second squared applied to every unpinned particle in `integrateParticles`; pinned particles stay still and per-kind gravity and damping overrides hold; `check.mjs` isolates the zero-gravity override from wind and proves a zero-gravity world with default wind moves an unpinned particle in negative x.

**Frozen contract (later phases depend on):**
- `createWorld` `settings` carries `wind: { x: -200, y: 0 }` in pixels per second squared. Scenarios save `settings` whole, so wind travels with a scenario. There is no per-kind wind override.
- `integrateParticles(world, dt)` in `js/world.js` adds `settings.wind.x * dt * dt` to the x position increment and `settings.wind.y * dt * dt` beside the gravity step in the y increment for every unpinned particle of every kind. Pinned particles skip integration. A `settings.kinds` entry still replaces the world `gravityY` or `damping` for its kind.
- `stepWorld`'s substep call list and order stay fixed: `integrateParticles`, `pullGrab`, `stepFallingBodies(world, dt)` on branch `plan-a`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles`, `collideBodies`.
- `js/vec2.js` keeps its six helpers and receives no wind change. Body code in `js/bodies.js` gets no wind.
- `check.mjs` zeroes `overridden.settings.wind = { x: 0, y: 0 }` in the zero-gravity cloth override block and asserts that an unpinned particle in a zero-gravity world with the default wind has a smaller x after one `stepWorld` call.
