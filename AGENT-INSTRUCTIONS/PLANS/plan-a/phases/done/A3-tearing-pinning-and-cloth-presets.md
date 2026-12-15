## Phase A3 - Tearing, pinning and cloth presets (done)

**Frozen contract:**

- `createWorld` in `js/world.js` carries `stretchLimit: 2` in world settings. The value is a unitless ratio.
- `solveClothConstraints(world, iterations)` in `js/cloth.js` removes, at its head and before the iteration loop, every constraint whose current length exceeds `rest * world.settings.stretchLimit`. The rule reads `world.constraints` only, covering cloth, soft body and rope constraints. A pointer grab is never a member of `world.constraints`.
- `pinParticle(world, particle)` in `js/cloth.js` sets `particle.pinned` to true and copies the current position into `particle.previous`, zeroing the verlet velocity at the pin position. `unpinParticle(world, particle)` sets `particle.pinned` to false and touches no position field. Neither helper touches `id`, `kind` or `nextId`.
- The particle shape `{ id, kind, position, previous, pinned }` and the `world.nextId` counter are those of the A3r frozen contract, unchanged by this phase. The `stepWorld` doc comment and step order are unchanged.
- Headless proof in `check.mjs`: the opening world holds exactly 188 constraints after 600 ticks under the default limit, a rope particle displaced 200 pixels tears exactly its one constraint in one step, a runtime pinned particle holds its position through a step, and an unpinned particle moves under gravity in the next step.
- `docs/cloth.md` describes particles, distance constraints, cloth patches, soft bodies, ropes, wind, pinning, unpinning and tearing as built.
