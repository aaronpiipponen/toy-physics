## Phase C1 - Canvas presentation and drag interaction

**Status:** done.
**Depends on:** none.

**Frozen contract:**
- `js/interaction.js` owns the pointer geometry: `outlineContains(outline, point)` handles circle and convex polygon outlines with edge points inside and throws on an unknown outline kind, and `nearestGrabbable(world, point)` prefers the nearest unpinned particle within `GRAB_RADIUS`, then the nearest body whose `bodyOutline` contains the point, then `null`.
- Pointer input enters the world only through `recordEvent` with the `grab`, `move` and `release` events. `grab` names its particle or body by `targetId` and copies the point into `world.grab` as `{ target, point }`, throwing on a missing id. `move` replaces the grabbed point and `release` clears `world.grab`, each throwing when no grab is active. Every point is in world coordinates.
- `world.grab` is transient and never part of a saved scenario. The step's `pullGrab` wakes a grabbed body and eases its velocity toward the point without placing it on the point; a grabbed particle moves a fraction of the way with no leftover velocity. A drag never enters `world.constraints`.
- `createPointerDrag(canvas, getWorld)` registers pointer handlers that only call `recordEvent`, record nothing while inactive or when a press misses, read the current world through `getWorld` so a reset keeps dragging working, and map pointer coordinates to the world point. Its `setActive(active)` marks the Drag tool active. C2 replaces this controller with the multi-tool pointer controller and the camera-aware mapping.
- `js/render.js` exports `BACKGROUND_COLOR` matching the page background and `KIND_COLORS` with keys `constraint`, `pinnedParticle` and `freeParticle`. Every kind color, every material color in `MATERIALS` and the background are pairwise distinct, and `check.mjs` checks the invariant over the whole material table. Bodies are traced only through `bodyOutline`. The grabbed target carries a mark drawn with `GRABBED_MARK_COLOR` while `world.grab` is set.
- `index.html` carries the Drag tool button `drag-button` in the starting `tools` group, with `aria-pressed` true while selected. `mountApp` accepts `hooks.onSelectTool(toolId)` alongside `onReset()` and `onTogglePause(paused)`, and `js/main.js` maps the selected `drag` tool to the pointer controller.
- The shared `js/app.js` and `index.html` panel are edited directly for the tool controls in the phases that own those controls; the coordinator settlement applies before the phase that serializes app state, not to tool wiring.
- No permanent `docs/` page changes are part of this phase; `docs/interaction.md` is written in C3 once the controls are complete.

**Exit:** a selected Drag tool turns pointer press and movement over a grabbable target into recorded `grab`, `move` and `release` events, the grabbed target is pulled toward the pointer and woken, each kind and material draws in a distinct color against the background, and the tick counter advances.
