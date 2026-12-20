## Phase A1 - Cloth patch and constraints in the step core

**Status:** done.

**Frozen contract:**
- `makeClothPatch(world, origin, columns, rows, spacing)` gives every cloth particle `kind: "cloth"` with a fresh `id` from `world.nextId` and pins the top row. `pinParticle(world, particle)` and `unpinParticle(world, particle)` set `particle.pinned`.
- `createWorld(seed, width, height)` builds `settings` with `gravityY`, `damping`, `constraintIterations` and `kinds: {}`, a map from particle kind to optional `{ gravityY, damping }` overrides. `stepWorld` runs `solveClothConstraints(world, world.settings.constraintIterations)` in each substep, and `integrateParticles` reads a particle's overrides with `??` before falling back to the world values. Pinned particles stay at their tick zero positions.
- `createOpeningState(world)` adds two cloth patches through `makeClothPatch`: `{ x: 120, y: 60 }` and `{ x: 120, y: 300 }`, each 10 columns by 6 rows at spacing 28, plus three falling circles.
- A `{ cloth: { gravityY: 0 } }` override holds cloth particles at their tick zero positions for one tick without changing `settings.gravityY`, and an unoverridden particle kind keeps the world gravity and damping.
- `check.mjs` asserts pinned particles keep their tick zero positions over 600 ticks, every constraint stays within 2 pixels of its rest length, and the kind override leaves cloth particles at tick zero while `settings.gravityY` stays unchanged.
