## Phase C2 - Tools, camera and touch

**Status:** active.
**Depends on:** C1 (`phases/done/C1-canvas-presentation-and-drag-interaction.md`).
**Scope:** add the `addBody`, `addCloth` and `erase` tool buttons to the `tools` group beside Drag, mutually exclusive with Drag and clearing each other's `aria-pressed`; the `addBody`, `addCloth` and `erase` cases in `applyEvent`, where `addBody` calls `makeFallingCircle(world, point, 18)`, `addCloth` calls `makeClothPatch(world, point, 6, 4, 24)`, and `erase` removes the particle or body named by `targetId`, drops every constraint touching an erased particle, clears `world.grab` when the erased item is the grabbed target, and wakes every body in the world through `wakeBody`. Pointer tools act on `pointerdown` only, converting the pointer to world coordinates through the camera before recording. Add one generalized pointer controller in `js/interaction.js` that owns tool selection for drag, addBody, addCloth and erase over the same canvas handlers, and keep `createPointerDrag(canvas, getWorld)` working as a thin wrapper for the C1 contract. Add camera controls to the `camera` group: Pan left, Pan right, Pan up, Pan down, Zoom in, Zoom out and Reset view, operating a view state owned by `js/main.js`. Make the canvas backing store follow the device pixel ratio while drawing and pointer mapping use CSS pixels, keep the world scale at 1 world unit per CSS pixel on resize, clamp every body inside the resized world, and let touch pointers drive every tool and the panel controls at phone size. Extend `check.mjs`. The panel stays bare and unstyled: no visible styling of groups or pressed state belongs here (polish plan).
**Gate level:** standard - user-visible interaction on the canvas and panel plus a canvas sizing change, no durable state, config or security seam; targeted headless checks plus the fast gate and a scripted browser pass at desktop and phone widths bound the risk.
**Simplicity statement:** this phase handles three more recorded pointer events, one camera view state and the backing store size. It does not handle trails, toggles, keyboard control or keyboard equivalents for the tools (C3), panel styling or visible pressed state (polish plan), or serializing the camera (scenarios plan reads `settings` on the world; the camera is view state in `js/main.js` and is never written to the world or a scenario). A pointer down for addBody, addCloth or erase records exactly one event and starts no drag lifecycle.

**Current state (verified):**
- `js/interaction.js` - `GRAB_RADIUS` = 24, `outlineContains(outline, point)`, `nearestGrabbable(world, point)`, and `createPointerDrag(canvas, getWorld)` returning `{ setEnabled(nextEnabled) }` whose handlers map a pointer through `canvas.getBoundingClientRect()` scaled by `canvas.width / box.width` and record `grab`, `move` and `release`. Disabling mid-drag records a release. Carry-over from C1: a reset during a held drag leaves `held` set against the replaced world (`js/main.js:26`), so the next `move` or `release` throws on a `grab`-less world; step 1 fixes this in the rewritten controller.
- `js/events.js` - `recordEvent(world, event)` stamps `tick`, appends to `world.recordedEvents`, then applies; `applyEvent` handles `pin`, `unpin`, `grab`, `move` and `release` and throws on any other type. `findTarget(world, id)` finds a particle or body by `id`.
- `js/bodies.js` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` appends an awake falling circle with a fresh id; `wakeBody(body)` sets `sleeping` to false; `bodyOutline(body)` returns the circle outline.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` appends the grid with a pinned top row and structural constraints between neighbours.
- `js/world.js` - `createWorld(seed, width, height)` sets `width`, `height`, `grab: null`, `recordedEvents: []` and `settings`; `collideBodies` clamps circle bodies against `world.width` and `world.height` each substep.
- `js/main.js` - `sizeCanvas()` sets the backing store to the CSS box size with no device pixel ratio; the resize listener sets `world.width` and `world.height` to the backing size without moving any body; `mountApp` hooks are `onSelectTool(tool)`, `onReset()` and `onTogglePause(paused)`; the frame loop calls `drawWorld(ctx, world, canvas.width, canvas.height)`.
- `js/render.js` - `drawWorld(ctx, world, width, height)` clears and draws in backing pixels with no transform.
- `js/app.js` - `mountApp(document, hooks)` wires `drag-button` to a `selectedTool` variable (`"drag"` or `null`) and calls `hooks.onSelectTool(selectedTool)`.
- `index.html` - panel groups `tools` (Drag button only), `toggles` (Pause), `scenarios` (Reset) and `camera` (empty); canvas `id="scene"`.
- `style.css` - `#scene` is `display: block; width: 100%; height: 100%` with no `touch-action`, so a touch drag can scroll the page instead of reaching the canvas as pointer moves.

**Read first (do not invent):**
- `docs/requirements.md` items 31, 32, 33, 40, 41 and 42.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C1-canvas-presentation-and-drag-interaction.md` - the frozen drag contract and the carry-over this phase fixes.
- `js/interaction.js`, `js/events.js`, `js/world.js`, `js/bodies.js`, `js/cloth.js`, `js/render.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` and `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.

**Build plan:**
1. `js/interaction.js` - camera helpers and the generalized pointer controller.
   - Export `ZOOM_MIN` = 0.25, `ZOOM_MAX` = 4 and `ZOOM_FACTOR` = 1.25.
   - Export `createCamera()` returning `{ x: 0, y: 0, zoom: 1 }`, where `x` and `y` are the world coordinates at the top left of the view.
   - Export `screenToWorld(camera, point)`: given a CSS pixel point relative to the canvas box, return `{ x: camera.x + point.x / camera.zoom, y: camera.y + point.y / camera.zoom }`.
   - Export `panCamera(camera, dxCss, dyCss)`: `camera.x += dxCss / camera.zoom` and `camera.y += dyCss / camera.zoom`.
   - Export `zoomCamera(camera, factor, viewWidth, viewHeight)`: compute the world point at the view centre before the zoom, set `camera.zoom` to the old zoom times `factor` clamped to [`ZOOM_MIN`, `ZOOM_MAX`], then set `camera.x` and `camera.y` so that same centre world point stays at the view centre.
   - Export `clampCamera(camera, viewWidth, viewHeight, worldWidth, worldHeight)`: clamp `camera.x` into `[0, max(0, worldWidth - viewWidth / camera.zoom)]` and `camera.y` into `[0, max(0, worldHeight - viewHeight / camera.zoom)]`.
   - Export `nearestErasable(world, point)`: the nearest particle of any pinned state within `GRAB_RADIUS`, else the nearest body whose `bodyOutline` contains the point (distance to the outline centre, as in `nearestGrabbable`), else `null`.
   - Export `createPointerTools(canvas, getWorld, screenToWorldPoint)`, where `screenToWorldPoint(cssPoint)` returns the world point. It returns `{ setTool(tool) }` with `tool` one of `"drag"`, `"addBody"`, `"addCloth"`, `"erase"` or `null`. One set of canvas handlers serves every tool. The CSS point helper reads `canvas.getBoundingClientRect()` and returns `{ x: event.clientX - box.left, y: event.clientY - box.top }` with no backing-store scaling; every handler converts through `screenToWorldPoint`. On `pointerdown`: with tool `drag`, behave exactly as the C1 drag (nearest grabbable, pointer capture, record `grab`); with `addBody`, record `{ type: "addBody", point }`; with `addCloth`, record `{ type: "addCloth", point }`; with `erase`, record `{ type: "erase", targetId }` only when `nearestErasable` finds a target. On `pointermove`, `pointerup` and `pointercancel`, only the drag tool acts, recording `move` and `release` as in C1. `setTool` leaving `drag` mid-drag records a `release` on the grabbed world first. Track the world object a `grab` was recorded on: when `getWorld()` returns a different object, drop the held state and record nothing on the new world (the C1 carry-over fix). No handler writes a world field directly.
   - Keep `createPointerDrag(canvas, getWorld)` as a wrapper returning `{ setEnabled(nextEnabled) }` backed by `createPointerTools` with the identity screen-to-world mapping `{ x: point.x * canvas.width / boxWidth, y: point.y * canvas.height / boxHeight }` computed inside the wrapper from the canvas box, and `setEnabled(true)` mapping to `setTool("drag")` and `setEnabled(false)` to `setTool(null)`. The wrapper holds no second handler set.
2. `js/events.js` - import `makeFallingCircle` and `wakeBody` from `./bodies.js` and `makeClothPatch` from `./cloth.js`. Export `ADD_BODY_RADIUS` = 18, `ADD_CLOTH_COLUMNS` = 6, `ADD_CLOTH_ROWS` = 4 and `ADD_CLOTH_SPACING` = 24. Add cases to `applyEvent`: `addBody` calls `makeFallingCircle(world, event.point, ADD_BODY_RADIUS)`; `addCloth` calls `makeClothPatch(world, event.point, ADD_CLOTH_COLUMNS, ADD_CLOTH_ROWS, ADD_CLOTH_SPACING)`; `erase` finds the target with `findTarget(world, event.targetId)`, clears `world.grab` when `world.grab` is set and `world.grab.target === target`, removes a particle together with every constraint whose `a` or `b` is that particle, removes a body from `world.bodies`, then calls `wakeBody` on every body still in the world. Removal from `world.particles` or `world.bodies` uses the found object identity. An `erase` naming no item throws through `findTarget`.
3. `js/world.js` - export `clampBodiesInside(world)`: for each body set `body.position.x` into `[body.radius, Math.max(body.radius, world.width - body.radius)]` and `body.position.y` into the same range against `world.height`. Call it from the `js/main.js` resize path only; the step loop keeps its own `collideBodies`.
4. `js/render.js` - change `drawWorld(ctx, world, width, height)` to `drawWorld(ctx, world, width, height, camera, pixelRatio)`, where `width` and `height` are CSS pixels. The function first calls `ctx.setTransform(1, 0, 0, 1, 0, 0)`, clears with `ctx.clearRect(0, 0, canvasPixelWidth, canvasPixelHeight)` computed as `width * pixelRatio` and `height * pixelRatio`, then calls `ctx.setTransform(pixelRatio * camera.zoom, 0, 0, pixelRatio * camera.zoom, -camera.x * pixelRatio * camera.zoom, -camera.y * pixelRatio * camera.zoom)` and draws everything after that in world coordinates exactly as now, except the floor line runs from `camera.x` to `camera.x + width / camera.zoom` at `world.height - 1` so it spans the visible world. All other drawing (constraints, particles, bodies, grab mark, colors) is unchanged.
5. `style.css` - add `touch-action: none;` to `#scene` so touch pointers reach the canvas handlers instead of scrolling.
6. `index.html` - in the `tools` group beside the Drag button add `<button id="add-body-button" type="button" aria-pressed="false">Add body</button>`, `<button id="add-cloth-button" type="button" aria-pressed="false">Add cloth</button>` and `<button id="erase-button" type="button" aria-pressed="false">Erase</button>`. In the empty `camera` group add Pan left (`pan-left-button`), Pan right (`pan-right-button`), Pan up (`pan-up-button`), Pan down (`pan-down-button`), Zoom in (`zoom-in-button`), Zoom out (`zoom-out-button`) and Reset view (`reset-view-button`), each `type="button"` with no `aria-pressed`.
7. `js/app.js` - keep one `selectedTool` variable (`null` initially). Wire each of the four tool buttons (`drag-button`, `add-body-button`, `add-cloth-button`, `erase-button`) so a click sets `selectedTool` to that tool, or to `null` when it was already selected, sets `aria-pressed` on all four buttons from the result, and calls `hooks.onSelectTool(selectedTool)` once. Wire the camera buttons to `hooks.onPanCamera(dx, dy)` with a 48 CSS pixel step (Pan left `(-48, 0)`, Pan right `(48, 0)`, Pan up `(0, -48)`, Pan down `(0, 48)`), `hooks.onZoomCamera(1.25)` for Zoom in, `hooks.onZoomCamera(1 / 1.25)` for Zoom out, and `hooks.onResetCamera()` for Reset view. Update the file header sentence to name the tool selection and camera buttons.
8. `js/main.js` - own the camera and the CSS pixel sizes.
   - `sizeCanvas()` reads the canvas box, sets `canvas.width` to `Math.max(1, Math.round(box.width * pixelRatio))` and `canvas.height` likewise, where `pixelRatio` is `window.devicePixelRatio || 1` read inside `sizeCanvas()`, and returns `{ width: box.width, height: box.height, pixelRatio }` after flooring the CSS sizes. Keep module-level `viewWidth`, `viewHeight` and `pixelRatio` updated by every `sizeCanvas()` call.
   - Create the world with the CSS sizes: `createWorld(SEED, viewWidth, viewHeight)`.
   - Create `const camera = createCamera();` and `const tools = createPointerTools(canvas, () => world, (point) => screenToWorld(camera, point));`. Delete the `createPointerDrag` use here.
   - `onSelectTool(tool)` calls `tools.setTool(tool)`.
   - `onPanCamera(dx, dy)` calls `panCamera(camera, dx, dy)` then `clampCamera(camera, viewWidth, viewHeight, world.width, world.height)`. `onZoomCamera(factor)` calls `zoomCamera(camera, factor, viewWidth, viewHeight)` then the same clamp. `onResetCamera()` sets `camera.x = 0`, `camera.y = 0` and `camera.zoom = 1`.
   - `onReset()` calls `sizeCanvas()`, rebuilds the world at the CSS sizes and resets the camera to `{ x: 0, y: 0, zoom: 1 }`. It leaves the tool selection in `js/app.js` and the tools controller untouched, since the controller reads the world through `getWorld` and its carry-over fix drops any held drag against the replaced world.
   - The resize listener calls `sizeCanvas()`, sets `world.width = viewWidth` and `world.height = viewHeight`, calls `clampBodiesInside(world)`, then `clampCamera(camera, viewWidth, viewHeight, world.width, world.height)`. The world scale stays 1 world unit per CSS pixel.
   - The frame loop calls `drawWorld(ctx, world, viewWidth, viewHeight, camera, pixelRatio)`.
9. `check.mjs` - extend the one script, no new test functions:
   - Record `addBody` through `recordEvent` on a fresh world and assert the body count grows by one, the new body sits at the event point with radius `ADD_BODY_RADIUS`, and the event is in `recordedEvents`.
   - Record `addCloth` and assert the particle count grows by `ADD_CLOTH_COLUMNS * ADD_CLOTH_ROWS` (24) and the constraint count grows by 38 (20 horizontal, 18 vertical for a 6 by 4 patch), with the top row pinned.
   - Set every body `sleeping`, record `erase` on one body, and assert that body is gone, every remaining body is awake, and a `grab` held on the erased body is `null` after the erase; then erase a particle that carries constraints and assert the particle and every constraint touching it are gone.
   - Assert `nearestErasable` finds a pinned particle inside `GRAB_RADIUS` and returns `null` on empty space.
   - Camera: `panCamera` moves `screenToWorld` by the stated step at zoom 1 and by step divided by zoom at zoom 2; `zoomCamera` at `ZOOM_FACTOR` keeps the view-centre world point fixed and clamps at `ZOOM_MAX` after repeated zooming in; `clampCamera` pins a camera panned past the world edge back inside.
   - `clampBodiesInside`: place a body outside a shrunken world and assert it lands inside `[radius, width - radius]` by `[radius, height - radius]`.
   - `drawWorld` with a minimal fake context recording `setTransform` and `clearRect` calls: with camera zoom 2 at offset (10, 20) and pixel ratio 2, assert the drawing transform is `(4, 0, 0, 4, -40, -80)` and the clear covers the backing size.

**Callers / wiring to update:**
- `js/main.js` - imports `createCamera`, `createPointerTools`, `panCamera`, `zoomCamera`, `clampCamera`, `screenToWorld` from `./interaction.js` and `clampBodiesInside` from `./world.js`; drops its `createPointerDrag` import; supplies the three new camera hooks `mountApp` now calls.
- `js/app.js` - every tool button goes through the one selection update; the camera buttons call the new hooks. No other caller of `mountApp` exists.
- `js/render.js` - callers of `drawWorld` after this phase are the `js/main.js` frame loop, updated in step 8, and the new fake-context call in `check.mjs` from step 9.
- `check.mjs` - imports `ADD_BODY_RADIUS`, `ADD_CLOTH_COLUMNS`, `ADD_CLOTH_ROWS` from `./js/events.js`, the camera helpers and `nearestErasable` from `./js/interaction.js`, `clampBodiesInside` from `./js/world.js`, and `drawWorld` from `./js/render.js` alongside the current `KIND_COLORS` import.

**Config / schema / migrations:**
- None. No config keys, schema or migrations. Retained records: none. The camera is view state in `js/main.js`, never stored on the world and never recorded as an event.

**Touched files:**
<!-- touched-files:start -->
- `js/interaction.js` - changed: camera helpers, `nearestErasable`, generalized `createPointerTools` with the C1 reset carry-over fix, `createPointerDrag` as a wrapper.
- `js/events.js` - changed: `addBody`, `addCloth` and `erase` cases with exported size constants.
- `js/world.js` - changed: exported `clampBodiesInside`.
- `js/render.js` - changed: `drawWorld` takes camera and pixel ratio and draws through the view transform.
- `js/main.js` - changed: device pixel ratio backing store, CSS pixel world size, camera state and hooks, resize clamping.
- `js/app.js` - changed: four mutually exclusive tool buttons and the camera button hooks.
- `index.html` - changed: Add body, Add cloth and Erase buttons in `tools`; seven camera buttons in `camera`.
- `style.css` - changed: `touch-action: none` on `#scene`.
- `check.mjs` - changed: addBody, addCloth, erase, camera, clamp and render transform cases.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Pointer handlers only call `recordEvent`; no handler writes `world.grab`, a body, a particle or the camera.
- Applying `addBody`, `addCloth` and `erase` happens only in `applyEvent`, so a replay applies the same events at the same ticks.
- Erasing goes through `findTarget` by `id` and removes constraints by particle identity; no second removal path in the pointer controller.
- Bodies are located and drawn only through `bodyOutline`, never through `radius` directly, except `clampBodiesInside` and the starting `collideBodies` range bounds in `js/world.js`, which already read `body.radius`.
- The camera never enters `world`, `world.recordedEvents` or any saved shape.
- No build step, backend, dependency, external asset or absolute path. No styling of the panel or of pressed state.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: the addBody, addCloth, erase (body wake, grab clear, particle constraint drop), `nearestErasable`, camera pan/zoom/clamp, `clampBodiesInside` and render transform cases from step 9. Zero new test functions; this phase extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the page, `js/` modules, stylesheet and server seam changed. Script the Drag tool drag plus one Add body click at desktop width, and at phone width 390 by 844 one touch-pointer Add body and one Zoom in, confirming the counters move, the tick counter advances, and the console carries no error. Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server this session started, by its PID.
- Slow gate: none.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py` under the `toy-physics-serve` lock, open the page at desktop width, select Add body and click the canvas to confirm the bodies counter rises by one, select Drag and drag a circle to confirm it is pulled toward the pointer, click Zoom in twice and Pan right once to confirm the view moves, then at phone width 390 by 844 use a touch pointer with Add body selected to confirm the bodies counter rises, with zero console errors at both widths.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `addBody`, `addCloth` and `erase` apply only through `applyEvent`; erase wakes every body, drops constraints of an erased particle and clears a grab on the erased item.
- [ ] One pointer controller serves all four tools, converts pointer positions through the camera, records only events, and drops a held drag silently when the world object is replaced by a reset.
- [ ] Camera pan step 48 CSS pixels, zoom factor 1.25 clamped to [0.25, 4] about the view centre, and reset view restore `{ x: 0, y: 0, zoom: 1 }` all behave as specified.
- [ ] The backing store follows the device pixel ratio, drawing and pointer mapping run in CSS pixels, resize keeps the world scale and clamps every body inside the resized world.
- [ ] Touch pointers operate the tools at phone width with no console error.
- [ ] Named checks pass; test budget respected (0 new test functions).
- [ ] Safety commit on branch `plan-c` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/<id>-<title>.md` and flip the `full-plan.md` status row to `done`.

**Exit:** a user adds a body and a cloth patch, erases an item, pans and zooms the view, and resizes the window at desktop and phone sizes, with every pointer action entering the world as a recorded event and the tick counter advancing.
