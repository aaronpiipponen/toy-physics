## Phase P5 - User test remediation

**Gate level:** standard.
**Status:** done.

**Contract:**
- `createOpeningState(world)` in `js/world.js` adds the opening cloth patch through `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)` and unpins the nine top-row particles after the first, so the patch is anchored by its top-left particle alone at `(120, 60)` and the remaining particles drape under gravity. The file imports `unpinParticle` from `js/cloth.js`; `makeClothPatch` keeps its pinned-top-row contract, and `js/cloth.js`, `js/bodies.js`, `js/vec2.js`, every other function in `js/world.js` and the substep order are unchanged.
- `js/main.js` holds one module-local constant, `FLOOR_MARGIN = 24`, the blank canvas strip in pixels below the world floor. Initial create, reset and resize set `world.height = canvas.height - FLOOR_MARGIN` while `world.width = canvas.width`. The `drawWorld` call keeps `drawWorld(ctx, world, canvas.width, canvas.height)`. No CSS margin, overlay, extra canvas, responsive margin variant or second margin constant is added.
- `js/render.js` draws the floor line at `world.height` from `x = 0` to `width` with `#a3a4b8` and `lineWidth = 2`, before constraints, particles and bodies, keeping `clearRect(0, 0, width, height)`. World clamps in `js/world.js` and body floor contact in `js/bodies.js` still resolve against `world.height`.
- `check.mjs` adds one inline opening-patch assertion block after the seeded generator check and before the 600-tick loop. It asserts that only the first particle is pinned, that this corner stays at `(120, 60)`, and that the first free top-row particle moves downward by more than one world unit over 60 ticks. Zero new test functions are added and every existing assertion remains.
- No `docs/` page, `README.md` or `docs/requirements.md` item changes; `docs/bodies.md` remains accurate because floor contact still uses `world.height`.
- The browser load gate passes at desktop width `1280x800` and phone width `390x844`: zero console errors, moving counters `3` bodies, `60` particles and `104` constraints, the cloth changes shape between two screenshots within the first second, and at tick 364 the floor line spans the canvas 24 CSS pixels above the canvas bottom with 23 CSS pixels of empty background below it. All three settled circles rest fully inside the canvas on the line; at phone width the rightmost circle clamps to center x `368` (radius `22`), tangent to the right wall at `x = 390`, with its complete outline on the canvas and no horizontal scroll.

**Invariants later phases depend on:**
- The opening cloth patch is anchored only by its top-left particle at `(120, 60)`; `unpinParticle(world, particle)` releases a particle from pinning.
- `world.height` is the floor coordinate for body rest, particle and body wall clamps, and the floor line; in the page, world height is the canvas height minus `24` CSS pixels on create, reset and resize.
- `check.mjs` inline assertions cover opening-cloth pinning and gravity motion; the P5 test budget is zero new test functions and zero deleted.
- The opening scene's floor line and settled circles render inside the canvas at desktop and phone widths.
