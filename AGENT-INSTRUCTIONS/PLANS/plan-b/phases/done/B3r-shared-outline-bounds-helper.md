## Phase B3r - Shared outline bounds helper

**Status:** done.
**Gate level:** standard.

**Frozen contract:**
- `js/bodies.js` exports `outlineBounds(outline)` beside `bodyOutline`. It returns `{ minX, maxX, minY, maxY }` with `center.x ± radius` and `center.y ± radius` for a circle outline, the minimum and maximum coordinate over `outline.points` for a polygon outline, and throws for any other outline kind. It is the single outline-bounds implementation. The file header names outlines and bounds, and every other export, signature and body (`MATERIALS`, `makeFallingCircle`, `makeConvexPolygon`, `bodyOutline`, `wakeBody`, `stepRigidBodies`) is unchanged.
- `js/spatialHash.js` imports `bodyOutline` and `outlineBounds` from `./bodies.js` and has no private bounds helper. `CELL_SIZE = 48` and `rebuildSpatialHash(world)` keep their signatures, cell coverage and sorted candidate-pair behavior, including `world.candidatePairs`.
- No other file changed. `js/world.js`, `js/vec2.js`, `check.mjs` and `docs/` are untouched. No `resizeWorld` exists. Test functions added and deleted: 0 and 0.

**Carry-overs:** none.

**Verification evidence:** implementation `0a31588c303fb52c04b452b71e25703a930c5c2f..c6a4c79fc873afe60adfcbe8c144524863792713` on branch `plan-b`; `node check.mjs` prints `ok`; `node --check` passes for `js/bodies.js`, `js/spatialHash.js`, `check.mjs` and every other `js/` file; `python3 -m py_compile serve.py` passes; `git diff --check` passes; browser-load gate on port 8912 under the `toy-physics-serve` lock at 1280x800 and 390x844 shows the tick advancing, counters 3/60/104, zero console errors, the opening scene unchanged and no horizontal scroll, with the captured server PID stopped, the port closed and the lock released; reviewer pass 1 at `c6a4c79` reports no problems.
