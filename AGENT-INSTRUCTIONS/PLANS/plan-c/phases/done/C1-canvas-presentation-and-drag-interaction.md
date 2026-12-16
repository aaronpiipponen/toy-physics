## Phase C1 - Canvas presentation and drag interaction (done)

**Status:** done.

**Frozen contracts later phases depend on:**
- `js/interaction.js` exports `outlineContains(outline, point)` (circle radius test, convex polygon same-sign cross test, throws on an unknown outline kind), `nearestGrabbable(world, point)` (nearest unpinned particle within `GRAB_RADIUS` = 24 first, else nearest body whose `bodyOutline` contains the point measured to the outline centre, else `null`), and `createPointerDrag(canvas, getWorld)` returning `{ setEnabled }`. Its handlers only call `recordEvent` with `grab`/`move`/`release`, capture the pointer on grab, and disabling mid-drag records a release.
- `js/events.js` `applyEvent` cases: `grab` sets `world.grab` from `findTarget` by `targetId` and throws on a missing id, `move` and `release` throw when `world.grab` is `null`.
- `js/render.js` exports `KIND_COLORS` (`pinnedParticle`, `freeParticle`, `constraint`, pairwise distinct from every `MATERIALS` color and from the `#232434` page background) and `GRAB_MARK_COLOR`; `drawWorld` marks `world.grab.target` with a ring. Bodies are drawn and located only through `bodyOutline`.
- `js/app.js` `mountApp(document, hooks)` calls `hooks.onSelectTool(tool)` with `"drag"` or `null`; the Drag button in the `tools` group carries `aria-pressed`.
- `js/main.js` creates the drag with `getWorld` returning the current world, so a reset world keeps dragging.

**Carry-over into C2 (fix alongside C2 work, no extra tests):**
- A reset during an active drag replaces the world while the drag controller still holds `held`, so the next `move` or `release` records on a world whose `grab` is `null`, throws, and leaves the unapplied event appended. The C2 pointer controller rewrite tracks the world object the grab was recorded on and drops the held state silently when `getWorld()` returns a different world, instead of recording `move` or `release` on it.
