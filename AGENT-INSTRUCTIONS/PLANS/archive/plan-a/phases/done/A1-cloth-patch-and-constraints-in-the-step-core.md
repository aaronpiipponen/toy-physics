## Phase A1 - Cloth patch and constraints in the step core

**Status:** done.
**Depends on:** none.

Frozen contract for later phases:

- `settings.constraintIterations` on the world drives `solveClothConstraints` in every substep of `stepWorld` (`js/world.js`). The step doc comment names the setting.
- Every particle carries a `kind`. Cloth particles carry `kind: "cloth"` from `makeClothPatch` in `js/cloth.js`.
- `settings.kinds` is an object on world settings, empty by default, from particle kind to optional `{ gravityY, damping }` overrides. Particle integration in `js/world.js` reads `settings.kinds[particle.kind]` and falls back to the world `gravityY` and `damping` per field when an entry or field is absent. One integration path serves every kind.
- The opening state holds two cloth patches through `makeClothPatch`: at `{x: 120, y: 60}` and `{x: 480, y: 60}`, each 10 by 6 at spacing 28, the second hanging clear of the first.
- Headless proof lives in `check.mjs`: pinned particles stay at tick zero positions over 600 ticks, every constraint settles within 2 pixels of rest length, and a zero cloth gravity override leaves cloth particles unmoved after one tick while world gravity is unchanged. No new test functions were added.
- Gate level was standard. Verification at the tested head: `node check.mjs`, `node --check` per `js/` file and for `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`, and the browser load gate at desktop and phone width with zero console errors, showing both patches (120 particles, 208 constraints).
