## Phase A1 - Cloth patch and constraints in the step core (done)

**Frozen contract:**

- `stepWorld` runs `solveClothConstraints(world, world.settings.constraintIterations)` in each substep. `settings.constraintIterations` drives the constraint pass.
- `settings.kinds` is an object on the world settings, empty by default, mapping a particle kind to optional `{ gravityY, damping }` overrides. Particle integration uses an override value when present and the world value otherwise. `kind: "cloth"` is stamped by `makeClothPatch`.
- The opening state holds two cloth patches made through `makeClothPatch`, hanging from pinned top rows, the second clear of the first.
- Headless proof in `check.mjs`: deterministic replay over 600 ticks, pinned particles stay at tick zero positions, constraint lengths settle within 2 pixels of rest, and a zero cloth gravity override leaves cloth particles in place after one tick without changing world gravity.

**Carry-over into A2 (fix alongside A2 work, no extra tests):**

- `js/world.js` `integrateParticles` guards `settings.kinds` with `?.` although `createWorld` always sets it. Drop the guard to `settings.kinds[particle.kind]` in the same edit that adds wind there.
