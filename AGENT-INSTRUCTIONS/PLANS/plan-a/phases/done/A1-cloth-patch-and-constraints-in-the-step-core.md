## Phase A1 - Cloth patch and constraints in the step core

**Status:** done (frozen contract only).

**Outcome:** cloth particles carry `kind: "cloth"`; `settings.kinds[kind]` optionally overrides `gravityY` and `damping` for that particle kind, with an absent kind or field falling back to the world values; `stepWorld` keeps calling `solveClothConstraints(world, world.settings.constraintIterations)` in every substep; the opening state holds a second hanging cloth patch clear of the first.

**Frozen contracts:**
- `js/cloth.js`: `makeClothPatch(world, origin, columns, rows, spacing)` is the only cloth patch maker. Every particle it adds carries `kind: "cloth"`, a fresh `world.nextId` id, `position`, `previous` and `pinned` for its top row. Its structural constraints are plain `{ a, b, rest }` objects in `world.constraints`.
- `js/world.js`: `settings.kinds` is an object mapping a particle kind to optional `{ gravityY, damping }` overrides; an absent kind or field leaves the corresponding world value in effect. `integrateParticles` applies the per-kind gravity and damping to unpinned particles.
- `js/world.js`: `createOpeningState` builds two cloth patches through `makeClothPatch`: the original patch and a second patch below it, clear of the first.
- `check.mjs`: asserts a pinned particle holds its tick zero position after 600 ticks, every constraint ends within 2 px of its rest length at tick 600, and a `cloth` gravity override of 0 keeps cloth particles at their tick zero positions while `settings.gravityY` stays 900. The override check isolates gravity by zeroing wind settings.

**Carry-over to A2:** remove the unused side-effect `import "./js/cloth.js";` line from `check.mjs`; `js/world.js` already loads the module.
