## Phase C1 - Canvas presentation and drag interaction

**Status:** done.
**Depends on:** none.

**Frozen contract:**
- `js/interaction.js` exports `outlineContains(outline, point)`, true inside a `circle` or convex `polygon` outline and throwing on an unknown outline kind, and `nearestGrabbable(world, point)`, the nearest unpinned particle within 24 pixels, else the nearest body whose `bodyOutline` contains the point, else `null`. `createPointerDrag(canvas, getWorld)` returns `{ setActive }`; while active its pointer handlers only call `recordEvent` with `grab`, `move` and `release`.
- `js/events.js` `applyEvent` handles `grab`, `move` and `release`: `grab` finds the particle or body by `targetId` and sets `world.grab = { target, point }`, `move` updates `world.grab.point`, `release` sets `world.grab` to `null`. `grab` throws on an unknown `targetId`; `move` and `release` throw when `world.grab` is `null`.
- A drag is never a constraint. A reset replaces the world with a null grab, so a held drag ends without recording a release event.
- `js/render.js` exports `KIND_COLORS`, one color each for pinned particles, free particles and constraints, distinct from every `MATERIALS` color and from the page background. `drawWorld` draws each particle by its pinned state, each constraint in its kind color, and marks `world.grab.target` while a grab is set.
- `index.html` carries the `drag-button` toggle in the `tools` group, with `aria-pressed` following its selection; `mountApp` calls `hooks.onSelectTool("drag")` or `hooks.onSelectTool(null)`. `js/main.js` creates the pointer drag with a `getWorld` that reads the current world.
