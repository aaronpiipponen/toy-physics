## Phase A3 - Tearing, pinning and cloth presets

**Status:** done.

**Frozen contract:**
- `settings.stretchLimit` is a world setting in world units with default `24`. Every pass of `solveClothConstraints` over `world.constraints` removes any constraint whose current length exceeds its rest length by more than `settings.stretchLimit`, testing every entry before the pinned and zero-distance skips. Compression below rest length never breaks a constraint, and the correction math for surviving constraints is unchanged.
- Tearing runs only through the one `solveClothConstraints` pass with in-place `splice` on the same `world.constraints` array. No second constraint list, solver, tear event or per-kind branch exists, and `world.grab` stays outside `world.constraints`.
- Pin and unpin run only through `pinParticle` and `unpinParticle`. Recorded `pin` and `unpin` events in `js/events.js` apply them by `targetId` for every particle kind and hold or release the particle at its position.
- `check.mjs` proves tearing past `settings.stretchLimit`, pin and unpin of every particle kind, and a windless draped cloth patch settling within 2 pixels of rest length inside the single script, with 0 new test functions.
- `docs/cloth.md` describes particles and integration, cloth, soft bodies, ropes, constraints and tearing, wind, pinning and the opening scene and check as built, matching `js/cloth.js`, `js/world.js` and `js/events.js`.
