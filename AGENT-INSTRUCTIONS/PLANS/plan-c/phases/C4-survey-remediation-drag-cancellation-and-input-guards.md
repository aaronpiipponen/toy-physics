## Phase C4 - Survey remediation: drag cancellation and input guards

**Status:** active.
**Depends on:** SV (closing survey, `findings/survey-2026-12-16.md`); C1, C2 and C3 frozen contracts in `phases/done/`.
**Scope:** exactly the five real branch defects the survey assigned to this remediation, the `docs/interaction.md` corrections it named, and the three cheap `check.mjs` assertions it named. Nothing the survey assigned to the release merge is in scope (see Rules / MUST NOT).
**Gate level:** standard - bounded runtime behavior changes to pointer, keyboard and resize handling with no security, credential or data-access sensitivity; the browser-load conditional gate applies because `js/` modules change.
**Simplicity statement:** No new event type, store, guard framework or defensive re-check is added. Drag cancellation is one local state clear in the existing pointer-tools closure, pointer identity is one stored id compared in the existing handlers, the keyboard guard extends the existing target test in the existing listener, and resize clearing reuses the existing `createTrails()` store replacement that reset already uses. Cases outside these seams still raise the existing clear errors from `applyEvent` (for example `move` with no grab reached through `recordEvent` still throws).

**Current state (verified):**
- `js/interaction.js:107` - `createPointerTools(canvas, getWorld, getCamera)` keeps `let dragging = false` and stores no pointer id. `pointerdown` returns while `dragging` (line 141), but `pointermove` (lines 144 to 147) records a `move` for any pointer, and `pointerup`/`pointercancel` call `endDrag` (lines 148 to 149) for any pointer. `endDrag` (lines 114 to 118) records `release` against `getWorld()` whenever `dragging` is true. `dispatch(point, pointerId)` (line 119) sets `dragging = true` on a grab hit and calls `canvas.setPointerCapture?.(pointerId)` only when `pointerId !== undefined`, so the keyboard path through `activate(point)` (line 156) starts a drag with no pointer. The returned object is `{ setTool, activate }` (lines 150 to 159); `setTool` already ends a drag through `endDrag()` when the tool stops being `drag`.
- `js/main.js:26` - `const pointerTools = createPointerTools(canvas, () => world, () => camera)`. `onReset` (lines 28 to 36) replaces `world` with `createWorld(SEED, box.width, box.height)`, replaces `view.trails`, and resets the camera, with no notification to `pointerTools`, so a surviving `dragging` flag makes the next move or release record against the fresh world and `js/events.js` throws `move with no grab` or `release with no grab` (lines 22 to 28). `let lastTime = null; let accumulator = 0;` sit at lines 73 to 74, after the `mountApp` call; `onReset` runs only from a click or keydown after load, so assigning the accumulator from inside `onReset` resolves at call time.
- `js/main.js:57` to `66` - pan buttons call `panCamera(camera, ±48, 0)` or `(camera, 0, ±48)`, zoom-in calls `zoomCamera(camera, 1.25, center)`, zoom-out calls `zoomCamera(camera, 0.8, center)`, center being `{ x: box.width / 2, y: box.height / 2 }`. The `resize` listener (lines 68 to 71) calls `sizeCanvas()` then `resizeWorld(world, box.width, box.height)` and touches neither `world.grab` nor `view.trails`.
- `js/app.js:59` to `64` - the one `keydown` listener ignores repeats and meta/ctrl/alt keys, computes `interactive` as a target inside `button, input, textarea, select` or `isContentEditable`, and returns only for Space or Enter on an interactive target. `KeyR`, `Period` and `Digit1` to `Digit4` therefore act while typing in a form field. Space calls `togglePause()`, Enter calls `hooks.onActivateTool?.()`.
- `js/world.js:108` - `resizeWorld(world, width, height)` sets the size, shifts bodies by `bodyOutline` extents zeroing velocity on a shifted axis (lines 138 to 139), and clamps particle and previous positions. It never reads `world.grab`, whose shape is null or `{ target, point }` written by the `grab`/`move` cases in `js/events.js`.
- `js/render.js:8` - `createTrails()` returns `{ byId: new Map() }` and `recordTrails` retains at most 24 points per id (line 23). `js/main.js` owns the one store as `view.trails`, replaces it on reset (line 31), and `resizeWorld` in the DOM-free `js/world.js` cannot reach it.
- `docs/interaction.md:38` - Space is stated to toggle pause with no focus condition. Line 49 states Enter again releases a keyboard drag with no grab-hit condition; `dispatch` returns without starting a drag when `nearestGrabbable` finds no target (interaction.js line 126), so a second Enter after a miss releases nothing. The Trails bullet (line 25) omits the 24-point cap, and the Camera bullets (lines 18 to 19) omit the 48px pan step and the 1.25 and 0.8 zoom factors.
- `check.mjs:86` to `88` - recorded-event ticks are asserted only as numbers. The resize block (lines 212 to 250) sets the last body's velocity to `{ x: 5, y: 5 }` (line 216) and resizes to 480 by 270, shifting that body on both axes, but never asserts the velocity. The circle-id block (lines 108 to 123) asserts body ids only; particle id uniqueness is never asserted. The keyboard-activation block (lines 283 to 304) uses a fake canvas whose `addEventListener` discards handlers.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-c/findings/survey-2026-12-16.md` - defects 1 to 5, the documentation and test-strength items, and the release-merge list that stays out of scope.
- `js/interaction.js` - `createPointerTools(canvas, getWorld, getCamera)`, `dispatch(point, pointerId)`, `endDrag()`, `pointerPoint(event)`, and the returned `{ setTool, activate }` object.
- `js/main.js` - `onReset`, the `resize` listener, `view.trails`, and the `accumulator` declaration site.
- `js/app.js` - the `keydown` listener and its `interactive` guard.
- `js/world.js` - `resizeWorld(world, width, height)` and the particle clamp it already performs.
- `js/events.js` - the `grab`, `move` and `release` cases; a `move` or `release` with no grab throws, and this phase keeps that contract for recorded events.
- `docs/interaction.md` - the page to correct; `js/render.js` for the 24-point cap wording source (`recordTrails`).
- `check.mjs` - the grab block (lines 68 to 97), the circle-id block (lines 108 to 123), the resize block (lines 212 to 250) and the keyboard-activation block (lines 283 to 304).

**Build plan:**
1. `js/interaction.js`, `createPointerTools` - track the dragging pointer and add a cancel path with no recorded event.
   - Add `let draggingPointerId = null;` beside `dragging`. In `dispatch`, on a grab hit set `draggingPointerId = pointerId` before recording the grab; this is `undefined` on the keyboard `activate` path and a number on the pointer path, and no pointer event carries `pointerId` `undefined`, so pointer handlers can never match a keyboard drag.
   - Change `pointermove` to return unless `dragging` and `event.pointerId === draggingPointerId`.
   - Change `pointerup` and `pointercancel` to end the drag only when `event.pointerId === draggingPointerId`. Keep `endDrag()` recording `release` for a matched end and for the `setTool` and keyboard-toggle paths, and clear `draggingPointerId` inside `endDrag`.
   - Add a returned `cancelDrag()` beside `setTool` and `activate`, with a one-sentence doc comment in the file style: when `dragging` is false it returns; otherwise it sets `dragging = false` and `draggingPointerId = null` and records nothing. The caller that replaces the world owns the grab on the discarded world, so no `release` is recorded against either world.
2. `js/main.js`, `onReset` - cancel the drag and clear the accumulator whenever the world is replaced.
   - Call `pointerTools.cancelDrag()` as the first statement of `onReset`, before `sizeCanvas()` and the `createWorld` replacement. `pointerTools` is in scope (line 26) and the Reset click and the R key both reach `onReset` only through this hook.
   - Set `accumulator = 0;` in `onReset` beside the trail store replacement. Move the `let accumulator = 0;` declaration above the `mountApp` call so the assignment reads against a declaration already executed, and delete the old declaration line; leave `let lastTime = null;` where it is.
3. `js/app.js`, the `keydown` listener - ignore every mapped key while typing in a form field, and keep Space and Enter button-native.
   - Replace the `interactive` computation and guard (lines 61 to 64) with two tests in this order: a typing target, meaning `event.target` has a `closest("input, textarea, select")` match or `event.target.isContentEditable` is true, returns for every key; then a target inside a `button` returns only for `Space` or `Enter`, as before. Guard `target` and `target.closest` exactly as the current code does. Unmapped keys in a form field return through the same early exit and change nothing, since the switch default already does nothing.
   - Do not change the repeat and modifier early return, any switch case, or the calls to `togglePause`, `selectTool`, `hooks.onReset`, `hooks.onStepOnce?.()` or `hooks.onActivateTool?.()`.
4. `js/world.js`, `resizeWorld` - clamp the grab point inside the new bounds.
   - At the end of `resizeWorld`, after the particle loop: if `world.grab`, clamp `world.grab.point.x` to `[0, width]` and `world.grab.point.y` to `[0, height]` with the same `Math.min`/`Math.max` form the particle clamp uses. The grab target stays grabbed; only its point moves inside.
5. `js/main.js`, the `resize` listener - clear stale trails when the CSS size changes.
   - Capture the world size before `resizeWorld(world, box.width, box.height)` runs. When the new size differs from that size, replace `view.trails = createTrails()` beside the `resizeWorld` call, the same replacement `onReset` performs. A resize event with an unchanged size clears nothing, matching the recorded handler rule in `full-plan.md` for a same-size resize. `createTrails` is already imported in `js/main.js`.
6. `docs/interaction.md` - correct the four statements the survey named, in the page style (no dashes as punctuation, no semicolons, digits with units where a value is stated):
   - Camera bullets: state that each pan button moves the view by 48px in its direction, and that Zoom in multiplies the scale by 1.25 and Zoom out by 0.8 around the center of the canvas.
   - Trails bullet: state that a path holds at most the 24 most recent positions of the item.
   - Space bullet: state that Space toggles pause unless focus is on a button or a form field, where Space activates the focused control instead, and that the keyboard shortcuts do not act while typing in a text field.
   - Enter bullets: state that Enter applies the selected tool at the center of the canvas, and that when that press starts a Drag grab (the center point holds a grabbable target), pressing Enter again releases the drag. Remove the unconditional release sentence.
7. `check.mjs` - adapt the existing blocks named in Current state; add no test function and no new block.
   - Grab block: replace the `typeof event.tick !== "number"` check with tick equality. Capture `world.tick` immediately before each of the three `recordEvent` calls in the block and assert the recorded event's `tick` equals the captured value after it.
   - Circle-id block: assert particle ids are unique in the opening world (`new Set(world.particles.map((particle) => particle.id)).size === world.particles.length`), beside the existing body-id assertions.
   - Resize block: after `resizeWorld(world, 480, 270)`, assert the last body's velocity is `{ x: 0, y: 0 }` on both shifted axes. Also set `world.grab = { target: world.bodies[0], point: { x: 900, y: 500 } }` before that resize (reading `bodyOutline` extents is already imported for the block) and assert after the resize that `world.grab.point.x` is within `[0, 480]` and `world.grab.point.y` within `[0, 270]`.
   - Keyboard-activation block: extend its fake canvas so `addEventListener` records handlers by type instead of discarding them, then, after the existing tool activations, exercise the real pointer handlers on the same tools instance with the `drag` tool selected: a `pointerdown` with `pointerId` 7 at a point over a grabbable item starts a grab; a `pointermove` with `pointerId` 9 does not change `world.grab.point`; a `pointerup` with `pointerId` 9 leaves the grab in place; `tools.cancelDrag()` followed by a `pointermove` and `pointerup` with `pointerId` 7 records no further event and throws nothing. This block is the only headless pointer-handler proof; the keyboard listener itself stays browser-proved under Acceptance test.

**Callers / wiring to update:**
- `js/main.js:28` - `onReset` calls the new `pointerTools.cancelDrag()` and zeroes `accumulator`; no other caller of `createPointerTools` exists (`check.mjs` and `js/main.js` only, both read in Current state).
- `js/main.js:68` - the `resize` listener replaces `view.trails` on a size change beside `resizeWorld`; `onStepOnce` and `frame` keep recording into whatever store `view.trails` currently holds.
- `js/app.js:59` - the guard change is local to the one `keydown` listener; `hooks` wiring is unchanged.
- No signature changes: `createPointerTools` gains one returned method, and every existing export keeps its shape, so `check.mjs` imports and the `C3` frozen contract (`activate(point)` through `dispatch`) are untouched.

**Config / schema / migrations:**
- none
- Retained records and their named consumer/owner: none. `draggingPointerId` is closure state in `createPointerTools` with no persistence and no reader outside the pointer handlers of the same closure.

**Touched files:**
<!-- touched-files:start -->
- `js/interaction.js` - changed: store the dragging pointer id, ignore move and end events from other pointers, add `cancelDrag()` that clears drag state without recording a release
- `js/main.js` - changed: `onReset` cancels the drag and zeroes the frame accumulator, the accumulator declaration moves above `mountApp`, and a size-changing resize replaces the trail store
- `js/app.js` - changed: the keyboard guard returns for every key in input, textarea, select and contenteditable targets, and Space and Enter stay native on buttons
- `js/world.js` - changed: `resizeWorld` clamps `world.grab.point` inside the new bounds
- `docs/interaction.md` - changed: Space and Enter focus conditions, the conditional Enter release, the 24-point trail cap, and the 48px pan and 1.25 and 0.8 zoom amounts
- `check.mjs` - changed: grab tick equality, particle-id uniqueness, resize velocity zeroing and grab-point clamp assertions, and pointer-id and cancel coverage in the existing keyboard-activation block
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not touch any release-merge item the survey assigned elsewhere: polygon outline branches in `js/render.js` and `js/interaction.js`, `stepRigidBodies` and the outline-extent `collideBodies` replacement, the `applyPaused` collapse, `replayBase` clearing beside `resizeWorld`, material colours, and the `#ececf2` body fill all stay as they are on this branch.
- Do not weaken the recorded-event contract to make reset safe: `move` and `release` with no grab still throw in `applyEvent`, and `cancelDrag` records no event of any type. The fix is local drag state, not a tolerant `release`.
- Do not record a `move` or `release` from a pointer whose id differs from the dragging pointer, and do not let a second `pointerdown` start or redirect a drag (the existing `dragging` return stays).
- Do not block mapped keys on button targets beyond the existing Space and Enter native behavior: R, Period and Digits on a focused button keep their current actions.
- Do not clear trails or clamp the grab point on a same-size resize beyond what `resizeWorld` already does for bodies and particles; trails clear only when the size changes.
- Keep the DOM-free core: `js/world.js` gains no DOM or canvas reference, and trail clearing stays in `js/main.js` where the store lives.
- No new test function, no new `check.mjs` block, and no scenario packing: the pointer-id and cancel coverage extends the one existing block that already builds pointer tools headlessly.
- No history, plan ids or survey wording in code comments or in `docs/interaction.md`.

**Tests:**
- New/changed/deleted: `check.mjs` - grab block asserts recorded tick equality with `world.tick` at each recording; circle-id block asserts opening particle ids are unique; resize block asserts velocity zeroing on both shifted axes and the grab-point clamp; keyboard-activation block gains pointer-id filtering and `cancelDrag()` coverage through the real handlers. Zero new test functions, zero deleted.
- Fast gate: `node check.mjs`, `node --check js/main.js` and once per changed `js/` file (`js/interaction.js`, `js/app.js`, `js/world.js`), `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/` modules change. Serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock and run the Acceptance test steps at desktop width and phone width.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Serve the root with `python3 serve.py --port <port>` under the `toy-physics-serve` lock, open the page at desktop width, and confirm the counters move with zero console errors.
- Drag a body with the pointer, hold the drag, press R: the world resets, no console error appears, and moving or releasing the held pointer afterwards throws nothing and records no move against the fresh world.
- Start a drag with one pointer, then move and release with a second pointer (a second touch or a second mouse pointer in the browser): the grab point follows only the first pointer, and the second pointer's release does not end the drag. Release with the first pointer ends it.
- Focus a button and press Space and Enter: the button activates natively and pause does not toggle from Space. Press R, Period and Digits with focus outside any form field: reset, step and tool selection act as before.
- Resize the browser window to a smaller size during a drag and with trails on: the grab point stays inside the new canvas area and no pre-resize trail segment draws across the new bounds.
- Repeat the page load and counter check at phone width with zero console errors.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] Reset during an active pointer or keyboard drag throws nothing, and a matched pointer release still records exactly one `release` event.
- [ ] A second pointer cannot steer or release a drag, and `cancelDrag()` records no event.
- [ ] Mapped keys (R, Period, Digits 1 to 4, Space, Enter) do nothing while typing in an input, textarea, select or contenteditable target, and Space and Enter stay native on buttons.
- [ ] `onReset` zeroes the frame accumulator beside replacing the world and trail store.
- [ ] `resizeWorld` clamps `world.grab.point` inside the new bounds, and a size-changing resize clears stale trails while a same-size resize does not.
- [ ] Named `check.mjs` assertions pass, including grab tick equality, particle-id uniqueness and resize velocity zeroing.
- [ ] Test budget respected (REPO-RULES §3a): zero new test functions; receipt reports functions added and deleted.
- [ ] Fast phase gate and the browser-load conditional gate pass; slow gates: none.
- [ ] `docs/interaction.md` carries the four named corrections and no other page is stale or wrong.
- [ ] No release-merge item named in Rules / MUST NOT changed.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/<id>-<title>.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: the next row is the UT user-test phase; leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** reset during a drag throws nothing, a second touch cannot steer or release a drag, shortcuts ignore form fields, reset clears the frame accumulator, resize clamps the grab point and clears stale trails, and the named `docs/interaction.md` and `check.mjs` gaps are closed, with all merge-assigned items untouched.
