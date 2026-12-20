## Phase A1 - Cloth patch and constraints in the step core

**Status:** done.

**Frozen contracts:**
- `stepWorld(world)` in `js/world.js` runs each substep as `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles`, `collideBodies`, then increments `tick`. `settings.constraintIterations` drives the constraint pass.
- `createWorld(seed, width, height)` gives the world `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }`. `settings` is saved whole by scenarios.
- `settings.kinds` maps a particle kind string to an optional `{ gravityY, damping }` override. Particle integration reads `settings.kinds[particle.kind]` and uses an override field in place of the matching world setting when present; an absent kind or field falls back to `settings.gravityY` or `settings.damping`, and an override of `0` is honored. An override never rewrites the world settings.
- Particles made by `makeClothPatch` in `js/cloth.js` carry `kind: "cloth"`. Particles with no kind integrate with the world gravity and damping.
- `createOpeningState(world)` places two cloth patches through `makeClothPatch`: `{ x: 120, y: 60 }`, 10 columns, 6 rows, spacing 28, and `{ x: 120, y: 240 }`, 8 columns, 5 rows, spacing 20, hanging clear of the first, plus three falling circles.
- `check.mjs` asserts after 600 ticks that every pinned particle holds its tick zero position, that every constraint length sits within 2 px of its rest length, and that a `cloth` gravity override of 0 keeps every cloth particle at its tick zero position after one tick while `settings.gravityY` is unchanged.
- No caller signature changed. `check.mjs` was extended with no new test functions. No permanent documentation page changed.
