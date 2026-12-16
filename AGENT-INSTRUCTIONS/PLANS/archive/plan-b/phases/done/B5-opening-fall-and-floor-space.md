## Phase B5 - Opening fall and floor space (done)

**Status:** done.
**Gate level:** standard.

**Frozen contract:**

- `createWorld` in `js/world.js` sets `settings.gravityY` to 300. Damping stays 0.99 and `constraintIterations` stays 3. The world gravity governs cloth and bodies together. Opening placements, radii, the cloth patch and the seed stay as `createOpeningState` defines them.
- `js/main.js` holds `FLOOR_MARGIN` at 24 canvas units and `worldHeight()`, which returns `Math.max(1, canvas.height - FLOOR_MARGIN)`. World creation, Reset and the resize handler each derive `world.height` from `worldHeight()`. `world.width` equals the canvas width. The `drawWorld` call passes the canvas size.
- `drawWorld` in `js/render.js` draws the floor line at `world.height` with line width 2. A body at rest on the floor touches the line with 24 canvas units of clear space below the line. Every body renders at its physics position, with no render offset.
- At gravity 300, a fresh 960 by 540 opening world shows every circle moved down more than 20 units from its start at tick 240, with no circle bottom at `world.height` at tick 240. `check.mjs` asserts both conditions in one inline block. The pre-existing determinism, floor friction, resting floor body and stack sleep blocks pass unedited at gravity 300.
- `docs/bodies.md` and items 17, 29 and 53 of `docs/requirements.md` state no gravity value, opening placement or floor line position. No permanent page changes.

**Exit state:** on load, reload and Reset the opening circles start in the upper part of the canvas and fall visibly for several seconds before the first one reaches the floor, and a resting circle renders complete on the floor line with clear space below the line at desktop and phone widths.
