## Phase A2 - Soft bodies and ropes

**Status:** done.
**Depends on:** A1 (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`).

**Frozen contract:**
- `makeSoftBodyLoop(world, center, count, radius)` in `js/cloth.js` appends `count` particles of kind `"softBody"` around `center` at angle `(index / count) * Math.PI * 2 - Math.PI / 2`, with particle `0` at the top, each of shape `{ id: world.nextId++, kind, position, previous, pinned: false }`. It adds `count` constraints joining each particle to the next in a closed loop and returns the particles in loop order. It pins no particle.
- `makeRope(world, start, segments, spacing, pinStart = false, pinEnd = false)` in `js/cloth.js` appends `segments + 1` particles of kind `"rope"` at `{ x: start.x, y: start.y + index * spacing }`, pinned at index `0` when `pinStart` is true and at index `segments` when `pinEnd` is true. It adds `segments` constraints and returns the particles from the start end to the free end.
- Every particle keeps `id: world.nextId++` and the shape `{ id, kind, position, previous, pinned }`; kinds are `"cloth"`, `"softBody"` and `"rope"`.
- `world.settings.windX` defaults to `300` and `world.settings.windY` defaults to `0`, accelerations in pixels per second squared. `integrateParticles` adds `windX * dt * dt` to the x position delta and `windY * dt * dt` to the y delta of every unpinned particle. Bodies are unaffected and there is no per-kind wind override.
- `createOpeningState` draws the soft-body center from `world.rng.next()` as `{ x: 100 + rng * 50, y: 280 + rng * 30 }`, builds `makeSoftBodyLoop(world, softCenter, 10, 22)`, pins its particle `0` through `pinParticle`, then draws the rope start as `{ x: 230 + rng * 30, y: 250 + rng * 30 }` and builds `makeRope(world, ropeStart, 8, 14, true, false)` before the three falling circles. At `SEED` 1234 the opening world holds 95 particles, 146 constraints and 3 bodies.
- `js/vec2.js` is unchanged. Constraints stay plain `{ a, b, rest }` entries in `world.constraints`, solved only by `solveClothConstraints`.
- `check.mjs` asserts repeatable soft-body and rope positions for one seed and different positions for `SEED + 1`, the 10-particle and 10-constraint closed soft-body loop with one pinned particle, the 9-particle and 8-constraint rope with pinned start and free end, an end-pinned rope from `makeRope`, wind moving unpinned particles toward larger x and smaller y while a pinned particle stays fixed, and the A1 override checks with zero wind across all three kinds.

**Carry-over for A3:**
- Update the `drawWorld` doc comment in `js/render.js`: `world.constraints` now holds cloth, soft-body and rope constraints, so the comment must not name only cloth constraints.
- Update the `stepWorld` doc comment in `js/world.js` while A3 edits the step: it names the solved constraints as cloth constraints.
