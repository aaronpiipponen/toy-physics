## Phase A2r - Soft bodies and ropes

**Status:** done.

**Frozen contracts:**
- `makeSoftBodyLoop(world, center, radius, segments)` in `js/cloth.js` appends `segments` particles with `kind: "soft"`, fresh world ids and `pinned: false` on the circle around `center`, then appends `segments` distance constraints closing the loop from the last particle back to the first. It returns the particle array.
- `makeRope(world, start, end, segments, pinStart, pinEnd)` in `js/cloth.js` appends `segments + 1` particles with `kind: "rope"` and fresh world ids along the chain from `start` to `end`. The first particle is pinned when `pinStart === true` and the last when `pinEnd === true`. It appends `segments` distance constraints between neighbors and returns the particle array.
- `createWorld(seed, width, height)` gives the world `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: 120, y: 0 } }`. `settings.wind` is a wind acceleration in pixels per second squared applied to every unpinned particle in `integrateParticles`. Pinned particles skip integration. `settings.kinds` overrides cover gravity and damping only.
- `createOpeningState(world)` places, in order, the two cloth patches, one soft-body loop, one rope and the three falling circles. The loop center is `{ x: 560 + world.rng.next() * 80, y: 120 + world.rng.next() * 40 }`, radius 46, 12 segments. The rope runs from seeded start `{ x: 760 + world.rng.next() * 60, y: 40 + world.rng.next() * 20 }` to seeded end `{ x: start.x + (world.rng.next() - 0.5) * 40, y: start.y + 180 }`, with 12 segments, pinned at the start and free at the end. Only `createOpeningState` consumes `world.rng`, in that order.
- `stepWorld(world)` step order, its `./bodies.js` import and `js/vec2.js` hold as A1 left them. The makers reuse `distance`, the existing constraint list and `solveClothConstraints`.
- `check.mjs` asserts at tick 600 that the soft-body loop holds 12 particles, 12 loop constraints, degree 2 at every soft particle and no pinned particle; the rope holds 13 particles, 12 chain constraints, only its first particle pinned and its last free; every constraint sits within 2 px of rest; a free soft-body particle moves along a `{ x: 200, y: 0 }` wind with zero gravity and moves no more than 0.01 px across it; and the cloth gravity override block sets `settings.wind` to zero so cloth particles hold still.
- No test function was added. No `docs/` page changed. The scoped phase A2 is dropped as `not applicable`; A2r delivers its scope.

**Carry-overs for A3 (wording only, no extra tests):**
- Update the `stepWorld` doc comment in `js/world.js` to name wind and tearing in the substep description. The comment is the only change there; `stepWorld` code, step order and its `./bodies.js` import stay as they are.
- Update the `drawWorld` doc comment in `js/render.js` to say distance constraints instead of cloth constraints.
