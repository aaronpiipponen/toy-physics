## Phase A3r - Tearing, pinning and cloth presets

**Status:** done.

**Frozen contracts:**
- `createWorld(seed, width, height)` in `js/world.js` gives the world `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: 120, y: 0 }, stretchLimit: 2 }`. Its doc comment and the `stepWorld` doc comment name `settings.stretchLimit` and tearing. The `stepWorld` body, its step order and its `./bodies.js` import are unchanged.
- `solveClothConstraints(world, iterations)` in `js/cloth.js` removes every constraint in `world.constraints` whose current length exceeds its rest length times `world.settings.stretchLimit` before its solver passes. The filter covers cloth, soft-body and rope constraints and leaves particles and pins in the world. A pointer grab in `world.grab` is never a constraint and is never torn.
- `pinParticle` and `unpinParticle` in `js/cloth.js`, the particle makers and `js/events.js` are unchanged. The existing `pin` and `unpin` event cases reach every particle kind by id. A pin event holds the particle at its current position through further steps unless a pointer grab moves it, and an unpin event lets it integrate again.
- `check.mjs` remains one inline script with no new test functions. `settleTolerance` is 2 px for constraint rest-length error and `settleMotionTolerance` is 0.05 px for cloth motion over the final tick. The script asserts that the opening constraint count holds through 600 ticks under the default `stretchLimit` of 2, free cloth particles move more than 1 px from tick-zero and settle at tick 600, one overstretched rope constraint tears while every other constraint stays, a `stretchLimit` of 0.5 tears every opening constraint, and runtime pin and unpin hold and release a cloth, soft and rope particle through the event cases.
- `docs/cloth.md` documents the fixed-step particle world and its settings, cloth patches, soft-body loops, ropes, seeded placement, pinning and tearing as built. No other `docs/` page and no `README.md` changed.
- No caller signature changed. The scoped phase A3 is delivered by A3r and is not applicable. No test function was added.

**Carry-over:**
- `js/render.js` is unchanged on branch `plan-a`. The shared design resolves the `drawWorld` doc comment in plan-c's resolution phase, and the release merge takes plan-c's `js/render.js`.
