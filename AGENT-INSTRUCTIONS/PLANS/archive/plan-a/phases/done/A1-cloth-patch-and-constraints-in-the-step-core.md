## Phase A1 - Cloth patch and constraints in the step core

**Status:** done.
**Depends on:** none (starting tree at the seed `main` head).

**Frozen contract:**
- `world.settings.constraintIterations` drives `solveClothConstraints` in each substep of `stepWorld`.
- `makeClothPatch` stamps `kind: "cloth"` on each particle and `id: world.nextId++` in build order.
- `world.settings.kinds` maps a particle kind to an optional `{ gravityY, damping }` override, empty by default. A defined override, including `0`, replaces the world value for that kind in `integrateParticles`; the world values stay unchanged.
- `createOpeningState` builds two cloth patches through `makeClothPatch`: the 10 by 6 patch at `{ x: 120, y: 60 }` with spacing 28, and the 4 by 4 patch at `{ x: 20, y: 60 }` with spacing 24, hanging clear of the first, then the three falling circles.
- `js/vec2.js` is unchanged from the starting tree. `world.grab` stays transient input state and no particle path writes it. No pin path is added beyond `pinParticle`, `unpinParticle` and `makeClothPatch`'s pinned top row.
- `check.mjs` asserts the pinned particle position, every constraint length within 2 pixels of rest after 600 ticks, a zero gravity override holding every particle in place, and a 0.5 damping override moving a free particle 0.75 pixels in x over one tick under zero gravity.
