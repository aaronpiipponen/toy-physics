## Phase C1 - Canvas presentation and drag interaction

**Status:** done.
**Depends on:** none (starting tree).
**Gate level:** standard.

**Frozen contract:**
- `js/interaction.js` holds `outlineContains(outline, point)` (circle radius test or convex polygon boundary test, throws on any other outline kind), `nearestGrabbable(world, point)` (nearest unpinned particle within 24 pixels first, then the containing body with the nearest outline center, else `null`) and `createPointerDrag(canvas, getWorld)`. The pointer handlers only call `recordEvent`: press over a target records `grab` with the target id and point, holding records `move`, and release records `release`; the canvas uses pointer capture so a release outside it still records `release`. A pointer handler never writes a world field and a drag never enters `world.constraints`.
- `js/events.js` applies `grab`, `move` and `release` through `world.grab`: `grab` resolves a particle first and then a body by `targetId` and throws on a missing id, `move` updates the grab point, `release` clears the grab, and `move` or `release` without an active grab throws. `recordEvent` remains the only recording path.
- The dragged target is drawn as pulled toward the pointer, never placed on it: the existing `pullGrab` in `js/world.js` wakes a grabbed body and eases its velocity toward the pointer, and no second pull exists in the interaction layer.
- `js/render.js` exports `KIND_COLORS` for pinned particles, free particles and constraints, pairwise distinct from each other, every `MATERIALS` color and the `#232434` page background. `drawWorld` fills pinned and free particles and strokes constraints with those colors, draws bodies from `bodyOutline` in their material color, and marks the grabbed target with a `#ff4d6d` ring: a radius-plus-4 circle around a circle body, its outline for a polygon body, or a radius-6 circle at a particle.
- `index.html` places the `drag-button` labelled `Drag` in the `tools` panel group with `aria-pressed="true"` at page load. `js/app.js` keeps Pause, Reset, `mountApp(document, hooks)` and the returned `update(world)` unchanged and keeps the Drag button selected on click. The Drag tool has no deselected state and is always active for pointer input in this phase; no styling is added and the `toggles` and `scenarios` groups keep their existing content.
- `js/main.js` creates the pointer drag with `createPointerDrag(canvas, () => world)` so a reset replacement is read through the getter.
- `check.mjs` stays one script with zero new test functions covering polygon containment, grabbable preference and fallback, the grab/move/release sequence with awake pull, and pairwise color distinctness.
- No configuration key, persisted record or migration is added; `style.css`, `docs/` and the starting page's other controls are unchanged. A held body's continued collision with other bodies is outside this phase.

**Carry-over findings:**
- `js/interaction.js:7` doc comment says a polygon point must lie "on the convex polygon outline", but the implementation and `check.mjs:80` treat interior points as contained too. C2 build step 1 corrects this comment, with no behavior change or extra test.
- `js/app.js:1` module header mentions only Pause and Reset button wiring and omits the Drag button wiring added in `js/app.js:11` and `js/app.js:22-24`. C2 build step 6 rewrites the header, with no behavior change or extra test.
