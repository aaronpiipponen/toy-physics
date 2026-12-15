## Phase C2 - Tools, camera and touch

**Status:** active.
**Depends on:** C1 (`phases/done/C1-canvas-presentation-and-drag-interaction.md`) and C1r (`phases/done/C1r-drag-tool-button.md`).
**Scope:** the `body`, `cloth` and `erase` tool buttons and their recorded event cases; the camera panel (pan and zoom buttons) and the camera transform used by rendering and by pointer hit testing; touch pointer operation at phone size (pointer events already unify mouse and touch); canvas resize that keeps the world scale at CSS pixels, keeps every body and particle inside the resized world, and a backing store that follows the device pixel ratio. Drag behaviour, kind colours and the grab mark from C1 stay as frozen. Keyboard equivalents, trails, toggles, `docs/interaction.md`, and all panel styling stay with C3 and the polish plan.
**Gate level:** standard - bounded runtime behaviour in the interaction seam, no security or data-access sensitivity, no cross-package contract change. The browser-load conditional gate applies because `js/` modules, the stylesheet and the panel change.
**Simplicity statement:** no sleeping state and no `wakeBody` exist in this branch (`js/bodies.js` has no such symbol), so erase adds no wake machinery and no `sleeping` field; an erased item is removed and a grab on it is cleared, and nothing else is deliberately handled for a case with no code in this branch. No legacy event types, no pointer path that writes the world outside `recordEvent`, no second camera store, and no replay framework are added.

**Current state (verified):**
- `js/events.js:4` - `recordEvent(world, event)` stamps `tick`, pushes onto `world.recordedEvents`, applies and returns the stamped event. `applyEvent` (`js/events.js:12`) handles exactly `grab`, `move`, `release` and throws `unknown event type <type>` otherwise.
- `js/interaction.js:56` - `createPointerDrag(canvas, getWorld)` returns `{ setEnabled(enabled) }`, starts enabled, and its handlers only call `recordEvent`. `pointerPoint` uses `canvas.getBoundingClientRect()` offsets in CSS pixels (`js/interaction.js:59`).
- `js/interaction.js:29` - `nearestGrabbable(world, point)` returns the nearest unpinned particle within 24 pixels, else the containing body with the nearest center, else null, ties by lowest id.
- `js/main.js:10` - `sizeCanvas()` sets the backing store to the CSS box with no device pixel ratio. The resize listener (`js/main.js:33`) sets `world.width` and `world.height` to the backing size without clamping anything inside. `drawWorld(ctx, world, canvas.width, canvas.height)` is called in `frame` (`js/main.js:57`).
- `js/main.js:28` - `onSelectTool(tool)` enables the pointer drag exactly for `"drag"`. `js/app.js:11` collects `button[data-tool]` and renders `aria-pressed`; a genuine tool change reports through `hooks.onSelectTool?.(tool)`.
- `index.html:15` - the `tools` panel group holds only the Drag button (`data-tool="drag"`). No camera group exists.
- `js/bodies.js:4` - `makeFallingCircle(world, position, radius)` assigns `world.nextId` and appends the body. `js/cloth.js:5` - `makeClothPatch(world, origin, columns, rows, spacing)` appends particles with ids and constraints, returns the flat particle list.
- `js/world.js:16` - `createWorld(seed, width, height)` carries `grab: null`, `recordedEvents: []`, `nextId: 1`. No camera or view state exists on the world or in `js/main.js`.
- `js/render.js:8` - `drawWorld(ctx, world, width, height)` draws in world coordinates with no transform.
- `style.css:56` - `#scene` is `display:block; width:100%; height:100%` with no `touch-action`, so a touch drag on the canvas can scroll the page instead of reaching the handlers as pointer moves.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C1-canvas-presentation-and-drag-interaction.md` - the frozen event, grab, outline and colour contract this phase extends.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C1r-drag-tool-button.md` - tool button shape and the `onSelectTool` reporting rule.
- `docs/requirements.md` items 31, 32, 33, 40, 41, 42 - touch tools, add and erase, camera pan and zoom, resize invariants, device pixel ratio, recorded pointer input.
- `js/events.js`, `js/interaction.js`, `js/main.js`, `js/app.js`, `js/render.js`, `js/world.js`, `js/bodies.js`, `js/cloth.js`, `index.html`, `style.css`, `check.mjs` - every file this phase touches, read at the signatures above.

**Build plan:**
1. `js/events.js`, `applyEvent` - add three cases before the default throw. `addBody`: copies `event.point`, requires `event.radius > 0` (throws `addBody radius must be positive` otherwise), calls `makeFallingCircle(world, point, event.radius)`. `addCloth`: clamps the copied point so an 8 by 5 patch at spacing 28 fits the world (`x` between 0 and `world.width - 196`, `y` between 0 and `world.height - 112`, each bound floored at 0), then calls `makeClothPatch(world, origin, 8, 5, 28)`. `erase`: finds the particle or body with `event.targetId` in `world.particles` then `world.bodies` and throws `erase names no particle or body` when absent; removes it from its array; when the erased item is a particle, also removes every constraint whose `a` or `b` is that particle; when `world.grab` and `world.grab.target` is the erased item, sets `world.grab = null`. Import `makeFallingCircle` from `./bodies.js` and `makeClothPatch` from `./cloth.js`. Update the `applyEvent` doc comment to name the six handled types.
2. `js/interaction.js` - extend the module, keeping `outlineContains` and `nearestGrabbable` byte-identical:
   - Add `nearestErasable(world, point)`: the nearest particle of any pinned state within 24 pixels (ties by lowest id), else the containing body with the nearest center (ties by lowest id), else null. It reuses `bodyOutline` and `outlineContains` exactly as `nearestGrabbable` does.
   - Add camera helpers on a plain camera object `{ scale, x, y }` where `x` and `y` are the screen offsets: `createCamera()` returns `{ scale: 1, x: 0, y: 0 }`; `screenToWorld(camera, point)` returns `{ x: (point.x - camera.x) / camera.scale, y: (point.y - camera.y) / camera.scale }`; `panCamera(camera, dx, dy)` adds `dx` to `camera.x` and `dy` to `camera.y`; `zoomCamera(camera, factor, center)` multiplies `camera.scale` by `factor`, clamps the result to `[0.25, 4]`, and adjusts `camera.x` and `camera.y` so the world point under `center` stays under `center`.
   - Replace `createPointerDrag(canvas, getWorld)` with `createPointerTools(canvas, getWorld, getCamera)`. It keeps a `tool` variable starting at `"drag"` and a `dragging` flag, and returns `{ setTool(tool) }`. The pointer handlers convert every event point with `screenToWorld(getCamera(), pointerPoint(event))` before any lookup or event. On `pointerdown`: tool `"drag"` runs the C1 path (`nearestGrabbable`, `setPointerCapture`, `grab` event, `dragging = true`); tool `"body"` records `{ type: "addBody", point, radius: 18 }`; tool `"cloth"` records `{ type: "addCloth", point }`; tool `"erase"` records `{ type: "erase", targetId }` only when `nearestErasable` finds a target, and records nothing on empty canvas. On `pointermove`: records `move` only while `dragging` is true. `pointerup` and `pointercancel` share the C1 end path: clear `dragging` and record `release` only when dragging. `setTool(tool)` sets the tool and, when the new tool is not `"drag"` while dragging, runs the same release path. No handler writes the world outside `recordEvent`.
3. `js/render.js`, `drawWorld` - change the signature to `drawWorld(ctx, world, width, height, camera)`. At entry: `ctx.clearRect(0, 0, width, height)` under the caller transform, then `ctx.save()` and `ctx.transform(camera.scale, 0, 0, camera.scale, camera.x, camera.y)` before all drawing, and `ctx.restore()` at exit. Everything between stays byte-identical (floor, constraints, particles, bodies through `bodyOutline`, grab mark). The doc comment names the camera transform.
4. `js/world.js` - add `resizeWorld(world, width, height)`: sets `world.width` and `world.height`, then clamps every body center to `[radius, width - radius]` by `x` and `[radius, height - radius]` by `y` (when a bound pair is inverted because the world is smaller than the body diameter, the center is the world midpoint on that axis), zeroes a velocity component that the clamp pushed against a wall, and clamps every particle position and `previous` into `[0, width]` by `[0, height]`. `createWorld` and `stepWorld` signatures and behaviour stay unchanged.
5. `js/main.js` - own the camera and the new wiring:
   - Import `createPointerTools`, `createCamera`, `panCamera`, `zoomCamera` from `./interaction.js` and `resizeWorld` from `./world.js`. Replace `createPointerDrag` with `const pointerTools = createPointerTools(canvas, () => world, () => camera)` and `const camera = createCamera()` declared before it.
   - `sizeCanvas()` returns the CSS box `{ width, height }` from `getBoundingClientRect()` and sets the backing store to `Math.floor(box.width * pixelRatio)` by `Math.floor(box.height * pixelRatio)` where `pixelRatio` is `window.devicePixelRatio || 1`. The frame loop calls `ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)` once before `drawWorld(ctx, world, box.width, box.height, camera)`, where `box` is the CSS size kept in a module variable updated by `sizeCanvas()` and by the resize listener. `world.width` and `world.height` always hold CSS pixels.
   - Both `createWorld(SEED, canvas.width, canvas.height)` sites change to the CSS box: the initial world at `js/main.js:17` and the `onReset` world at `js/main.js:23` become `createWorld(SEED, box.width, box.height)`, because `canvas.width` is the DPR-scaled backing size after this step while `world.width` and `world.height` always hold CSS pixels.
   - `onReset()` keeps its C1 behaviour (re-size, recreate the world) and also resets `camera` in place to `createCamera()` values. `onSelectTool(tool)` calls `pointerTools.setTool(tool)`.
   - The resize listener calls `sizeCanvas()` then `resizeWorld(world, box.width, box.height)`.
   - Camera buttons: `document.getElementById` for `pan-left-button`, `pan-right-button`, `pan-up-button`, `pan-down-button`, `zoom-in-button`, `zoom-out-button`. Pan buttons call `panCamera(camera, dx, dy)` with a 48 CSS pixel step in their direction. Zoom-in calls `zoomCamera(camera, 1.25, center)` and zoom-out calls `zoomCamera(camera, 0.8, center)` where `center` is `{ x: box.width / 2, y: box.height / 2 }` at click time. Resetting via `onReset` is the only way back to scale 1 besides zoom-out clicks; no reset-camera button is added.
6. `index.html` - inside the existing `tools` group after the Drag button, add three buttons with the same shape as the Drag button: `id="body-tool-button" type="button" data-tool="body" aria-pressed="false"` labelled `Add body`, `id="cloth-tool-button" type="button" data-tool="cloth" aria-pressed="false"` labelled `Add cloth`, `id="erase-tool-button" type="button" data-tool="erase" aria-pressed="false"` labelled `Erase`. After the tools group add `<section class="panel-group" data-group="camera" aria-label="Camera">` holding six plain buttons (no `data-tool`): `id="pan-left-button"` labelled `Pan left`, `id="pan-right-button"` labelled `Pan right`, `id="pan-up-button"` labelled `Pan up`, `id="pan-down-button"` labelled `Pan down`, `id="zoom-in-button"` labelled `Zoom in`, `id="zoom-out-button"` labelled `Zoom out`. `js/app.js` needs no change: its `button[data-tool]` collection and `onSelectTool` reporting already cover the new buttons, and the mount-time `querySelectorAll` runs after the module script in document order as it does for Drag today.
7. `style.css` - add `touch-action: none;` to the `#scene` rule so touch pointers reach the canvas handlers instead of scrolling. No other styling changes; panel styling belongs to the polish plan.
8. `check.mjs` - add three check blocks (no new test functions): (a) recorded `addBody` appends one body with the given radius and a fresh id, recorded `addCloth` appends 40 particles and their constraints inside the world, recorded `erase` of a body removes it, `erase` of a cloth particle removes the particle and every constraint referencing it, `erase` of the grabbed target clears `world.grab`, and `erase` with an unknown id throws; (b) `screenToWorld` inverts a hand-mapped point, `zoomCamera` at a center keeps the world point under that center fixed while scaling by the clamped factor, and `panCamera` shifts only the offsets; (c) `resizeWorld` shrinking a world from 960 by 540 moves every body and particle inside the new bounds and leaves an already-inside world untouched. Import the new symbols from `js/interaction.js`, `js/events.js` and `js/world.js` by name.
9. Docs: no `docs/` page changes in this phase. `docs/interaction.md` (requirements item 67, this plan's part) is written in C3, which names the tools, camera, toggles and keyboard controls as built. `index.html` button labels above are the interface wording this phase adds.

**Callers / wiring to update:**
- `js/main.js:5` - import line gains the new interaction and world symbols; `createPointerDrag` import is replaced.
- `js/main.js:19` - `const pointerDrag = createPointerDrag(canvas, () => world)` becomes the camera plus `createPointerTools(canvas, () => world, () => camera)`.
- `js/main.js:17` and `js/main.js:23` - both `createWorld(SEED, canvas.width, canvas.height)` sites switch to `createWorld(SEED, box.width, box.height)` so the world size stays in CSS pixels after the backing store becomes DPR-scaled.
- `js/main.js:28` - `onSelectTool` body changes from `pointerDrag.setEnabled(tool === "drag")` to `pointerTools.setTool(tool)`.
- `js/main.js:33` - resize listener gains the `resizeWorld` call and the CSS box update.
- `js/main.js:57` - the `drawWorld` call gains the CSS size and camera arguments and the preceding `setTransform` for the device pixel ratio.
- `js/render.js:8` - `drawWorld` signature gains `camera`; its only caller is `js/main.js:57`.
- `js/app.js` - no edit: `button[data-tool]` wiring at `js/app.js:11` already covers the three new tool buttons.

**Config / schema / migrations:**
- None. No config keys, no schema, no migrations.
- Retained records: `world.recordedEvents` gains the `addBody`, `addCloth` and `erase` events. Consumer: the same replay record the C1 `grab` events already feed (`recordEvent`/`applyEvent` and requirement 42, pointer input enters a replay as a recorded event and in no other form). Owner: `js/events.js`. No new stored field, log or receipt is added. The camera object is view state owned by `js/main.js` and is not recorded.

**Touched files:**
<!-- touched-files:start -->
- `js/events.js` - changed: `addBody`, `addCloth` and `erase` cases in `applyEvent`.
- `js/interaction.js` - changed: `nearestErasable`, camera helpers, `createPointerTools` replaces `createPointerDrag`.
- `js/main.js` - changed: camera state, CSS box and device pixel ratio sizing, tool and camera button wiring, resize through `resizeWorld`.
- `js/render.js` - changed: `drawWorld` takes a camera and applies its transform.
- `js/world.js` - changed: `resizeWorld` clamps bodies and particles to a new size.
- `index.html` - changed: Add body, Add cloth and Erase tool buttons; camera panel group with pan and zoom buttons.
- `style.css` - changed: `touch-action: none` on `#scene`.
- `check.mjs` - changed: three new check blocks for the new events, camera math and resize clamp.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT write `world.grab`, bodies or particles from a pointer handler; every pointer action goes through `recordEvent` and its matching `applyEvent` case (full-plan binding rule, requirements item 42).
- MUST NOT add a second pointer path, a second camera store, or a view state on the world. The camera lives in `js/main.js` and reaches `js/interaction.js` and `js/render.js` as a parameter.
- MUST NOT change the C1 drag behaviour, the 24 pixel grab radius, `KIND_COLORS`, or the grab mark (frozen in the C1 done contract).
- MUST NOT add `wakeBody`, a `sleeping` field, fluid simulation or cloth self-collision (hard invariants 3 in `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`, and the simplicity statement above).
- MUST NOT add a build step, backend, dependency or external asset; every path stays relative (hard invariant 1).
- MUST NOT add panel styling beyond the one `touch-action` line; visible styling of tool and toggle state belongs to the polish plan.
- MUST NOT change `js/app.js`, `serve.py`, the seeded opening state, or the fixed-step loop.

**Tests:**
- New/changed/deleted: `check.mjs` gains three check blocks (add and erase events, camera math, resize clamp) and zero new test functions, inside the REPO-RULES §3a budget. No existing check is deleted or weakened.
- Fast gate: `node check.mjs`, `node --check` on every `js/` file and on `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load (desktop width and phone width) because `js/` modules, `style.css` and the panel in `index.html` change. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Serve the root with `python3 serve.py --port <port>` on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock, and open the page at desktop width.
- Select `Add body`, click empty canvas: the bodies counter rises by one and a new circle appears at the click. Select `Add cloth`, click empty canvas: the particles and constraints counters rise and a patch appears. Select `Erase`, click the added circle: the bodies counter falls by one. Select `Drag`, drag a body: the grab mark shows and the body follows toward the pointer as in C1.
- Click `Zoom in` twice and `Pan right` once: the world visibly shifts and enlarges in the canvas and counters keep advancing. Click `Zoom out` three times: the view returns near the original scale.
- Resize the browser window narrower: bodies stay inside the visible canvas and the tick counter keeps advancing, with zero console errors.
- At phone width: the page loads with counters advancing and no page scroll from a touch drag on the canvas; a touch tap with `Add body` selected adds a body.
- Stop only the server process this session started, by its PID, while holding the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `Add body`, `Add cloth` and `Erase` tools act only through recorded `addBody`, `addCloth` and `erase` events; `erase` removes referencing constraints and clears a grab on the erased item.
- [ ] Camera pans by 48 CSS pixels per click and zooms by factors 1.25 and 0.8 about the canvas center, clamped to scale `[0.25, 4]`; drag, add and erase hit testing uses world coordinates derived from the camera.
- [ ] Resize keeps the world size in CSS pixels, keeps every body and particle inside, and the backing store equals the CSS box times the device pixel ratio; drawing applies the pixel ratio then the camera transform.
- [ ] Touch drag on the canvas does not scroll the page (`touch-action: none`).
- [ ] Named tests pass.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and justified affected conditional gates from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; slow gates ran once by named owner.
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan. (No docs page changes in this phase; `docs/interaction.md` is C3 scope.)
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/C2-<title>.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** the tools group adds bodies and cloth patches and erases the item under the pointer through recorded events; the camera pans and zooms; touch pointers operate the tools at phone size; resize keeps the world scale with every body inside and the backing store follows the device pixel ratio.
