## Phase C1 - Canvas presentation and drag interaction

**Status:** done.
**Outcome:** a pointer drag on a canvas target enters the replay log as `grab`, `move` and `release` events, pulls the grabbed body or particle toward the pointer through the starting `pullGrab`, marks the grabbed target, and every kind, material and the page background render in distinct colors; the `Drag` tool button selects the drag tool with `aria-pressed`.

**Frozen contract (later phases depend on):**
- `js/interaction.js` owns hit testing and pointer drag input. `outlineContains(outline, point)` accepts a circle within its radius and a point inside a convex polygon outline, and throws on an unknown outline kind. `nearestGrabbable(world, point)` returns the nearest unpinned particle within 24 px, else the nearest body whose `bodyOutline` contains the point, else `null`.
- `createPointerDrag(canvas, getWorld)` attaches `pointerdown`, `pointermove`, `pointerup` and `pointercancel` listeners once and returns `{ setActive(active) }`. A press starts a grab only while active and over a grabbable target; move and up record `move` and `release` for the same pointer id and current world, and a drag is dropped without events when the world was replaced by reset. Pointer handlers call only `recordEvent` and never write the world; the drag is never added to `world.constraints`.
- `js/events.js` applies `grab` by particle or body `targetId` into `world.grab = { target, point }`, applies `move` by replacing `world.grab.point`, and applies `release` by setting `world.grab` to `null`. A missing target id or a move or release without an active grab throws.
- `js/render.js` exports `KIND_COLORS` for `constraint`, `freeParticle` and `pinnedParticle`, each distinct from every `MATERIALS` color and the page background `#232434`, and strokes the grabbed target while `world.grab` is set. Bodies draw through `bodyOutline` for both circle and polygon outlines.
- `index.html` holds the `Drag` tool button (`id="drag-button"`, `data-tool="drag"`) in the `tools` group. `js/app.js` selects one tool button at a time, sets `aria-pressed`, and calls `hooks.onSelectTool(tool)` with the tool's `data-tool` value or `null` on deselect; `js/main.js` maps that hook to the pointer controller. `mountApp` hooks are `onReset`, `onTogglePause` and `onSelectTool`.
- `check.mjs` extends its single script with circle and polygon containment, grabbable preference, body grab wake and pull through `recordEvent`, move and release events, rejected drag events, and pairwise distinct kind, material and background colors.
- No `docs/` page changes in this phase; `docs/interaction.md` is written in C3.

**Carry-over for C2:** `js/app.js` file header names HUD counters and Pause and Reset button wiring; update it to name tool and camera button wiring when C2 edits that file.
