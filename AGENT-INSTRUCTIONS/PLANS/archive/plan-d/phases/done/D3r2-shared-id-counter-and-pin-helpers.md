## Phase D3r2 - Shared id counter and pin helpers

**Status:** done.
**Depends on:** D1, D2, D2r and D3r (`phases/done/`).

## Frozen contract

- `createWorld(seed, width, height)` in `js/world.js` returns a world carrying `nextId: 1` in its literal, before `createOpeningState(world)` runs. One counter serves particles and bodies. No maker or preset build resets it.
- `makeClothPatch(world, origin, columns, rows, spacing)` in `js/cloth.js` stamps each particle literal with `id: world.nextId` and increments `world.nextId` immediately after the literal and before pushing. `makeFallingCircle(world, position, radius)` in `js/bodies.js` stamps each body the same way. These are the only two makers on this branch. Live particle and body ids are distinct integers below `world.nextId` and increase in array order within each array.
- `pinParticle(world, particle)` in `js/cloth.js` sets `particle.pinned = true` and copies `position.x` and `position.y` values into `previous.x` and `previous.y`, never assigning the position object. `unpinParticle(world, particle)` sets `pinned = false` and touches nothing else. These helpers are the only pin path from D3 on.
- Live `id` fields stay out of the version 1 saved shape. `serializeWorld` writes its explicit field list and `SCENARIO_VERSION` stays 1 on this branch. Particles built by `deserializeWorld` carry no `id`.
- `check.mjs` calls its Cloth Drape tick zero snapshot `drapeTickZero`, imports `pinParticle` and `unpinParticle` by name from `./js/cloth.js`, and proves the shared counter and the pin semantics in one assertion block with no hardcoded id values.
- No `js/events.js` landed in this phase. Event identity by particle `id` lands in D3.
