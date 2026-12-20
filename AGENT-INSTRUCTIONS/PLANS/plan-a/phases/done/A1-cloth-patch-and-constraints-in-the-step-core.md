## Phase A1 - Cloth patch and constraints in the step core

**Outcome:** the cloth constraint pass runs from `world.settings.constraintIterations`, cloth particles carry `kind: "cloth"`, per-kind gravity and damping overrides in `world.settings.kinds` replace the world values for their kind, and the opening state hangs two cloth patches clear of each other inside a phone-width world.

**Frozen contract (later phases depend on):**
- Every particle maker stamps `id: world.nextId++` and a `kind`; `makeClothPatch` uses kind `"cloth"`.
- `world.settings.kinds` maps a particle kind to an optional `{ gravityY, damping }` override, empty by default. An override replaces the world `gravityY` or `damping` for particles of that kind. It saves whole with world settings.
- `stepWorld` keeps the A1 substep order and calls `solveClothConstraints(world, world.settings.constraintIterations)` once each substep.
- The opening state holds two cloth patches at origins `{ x: 120, y: 60 }` and `{ x: 120, y: 260 }`, each 10 columns by 6 rows at spacing 28 with the top row pinned.
- `check.mjs` covers unique repeatable ids, the pinned particle holding its tick-zero position, every constraint within 2 px of its rest length after 600 ticks, and a zero-gravity `cloth` override leaving cloth particles at their tick-zero positions while world gravity stays 900.
- `js/vec2.js` is unchanged by this plan so far.
