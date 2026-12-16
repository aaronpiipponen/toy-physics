## Phase C4 - Survey remediation: recorded-event integrity and grab ownership

**Status:** active.
**Depends on:** SV closing survey (`findings/survey-2026-12-16.md`, defects 1 to 4 and minors 6, 7, 8 and 10) and the frozen C1, C2 and C3 contracts in `phases/done/`.
**Scope:** four defects and four cheap minors only. Defects: an event that throws in `applyEvent` stays in `world.recordedEvents`; the pointer and keyboard controllers desynchronise over the single `world.grab`; pointer handlers ignore `pointerId`, `isPrimary` and `button`; a modifier-held `KeyG` keyup loses its release. Minors: `js/app.js` imports `ZOOM_FACTOR` instead of hardcoding `1.25`; `docs/interaction.md` zoom clamp and cursor-start corrections; `GRAB_MARK_COLOR` visibly distinct from the default material and added to the `check.mjs` distinctness set; the `clearRect` fractional-pixel shortfall. Out of scope: the `createPointerDrag` backing-pixel scaling and its lack of a live caller, polygon `grow` in `traceOutline`, the frame-rate counter, visible pressed styling, panel grouping and layout, touch-target size, and particle draw order.
**Gate level:** standard - runtime interaction behaviour and recorded-event integrity change, with no schema, migration, credential or public-exposure change. The browser-load conditional gate applies because `js/` modules change.
**Simplicity statement:** One ownership rule replaces both private held flags as the source of truth: `world.grab` itself, plus the target object each controller grabbed. No new field on `world` or on the grab object, no new event type, no queue, no pointer registry beyond the one held pointer id, and no recovery machinery for a second drag. A controller that cannot prove it still owns the grab drops its local held state and records nothing. The two-line `applyEvent`-before-append reorder deletes the recorded-but-unapplied state instead of adding rollback code.

**Current state (verified):**
- `js/events.js:24-29` - `recordEvent(world, event)` stamps, pushes to `world.recordedEvents`, then calls `applyEvent`, so a throw leaves the stamped event recorded. Throw sites: `move`/`release` with no grab (`:44,48`), unknown type (`:74`), missing id in `findParticle`/`findTarget` (`:80,89`).
- `js/events.js:40-50` - `world.grab` is null or `{ target, point }`. The `grab` case unconditionally overwrites it and `move`/`release` mutate or clear it. The `erase` case (`:57-72`) clears `world.grab` when the erased item is the grabbed target.
- `js/interaction.js:153-216` - `createPointerTools(canvas, getWorld, screenToWorldPoint)` keeps a private `heldWorld` (`:155`) and never stores a pointer id, target, `isPrimary` or `button`. `pointerdown` (`:173-191`) starts a grab for any button and any pointer, `pointermove` (`:192-199`) records `move` whenever `heldWorld` is set, and `pointerup`/`pointercancel` (`:200-207`) release for any pointer.
- `js/interaction.js:248-349` - `createKeyboardTools(getWorld)` keeps a separate private `heldWorld` (`:250`). `KeyG` keydown records a grab whenever `heldWorld` is null, with no check of `world.grab` (`:299-313`). Arrows record `move` while `heldWorld` is set (`:290-296`). `handleKeyUp` returns false on any modifier before the `KeyG` release branch (`:338-340`), so a Ctrl, Meta or Alt held during keyup strands the grab, and the next clean `KeyG` keydown short-circuits at `:303-305`.
- `js/app.js:35-36` - the zoom buttons call `hooks.onZoomCamera(1.25)` and `hooks.onZoomCamera(1 / 1.25)`. `ZOOM_FACTOR` = 1.25 is exported from `js/interaction.js:17` and `js/app.js` imports nothing from it today.
- `js/render.js:12` - `GRAB_MARK_COLOR` = `"#ffffff"`. The default material color is `"#ececf2"` (`js/bodies.js:4`). `check.mjs:334` builds the pairwise distinctness set from `KIND_COLORS`, `TRAIL_COLOR`, `SHAPE_COLOR`, material colors and the page background, without `GRAB_MARK_COLOR`.
- `js/render.js:41` - `clearRect(0, 0, width * pixelRatio, height * pixelRatio)` uses the CSS size times the ratio. `js/main.js:25-28` floors the CSS size and rounds the backing store separately, so the clear can miss about one backing pixel.
- `docs/interaction.md:21` - zoom is described without the [0.25, 4] clamp that `zoomCamera` enforces (`js/interaction.js:132-138`, `ZOOM_MIN`/`ZOOM_MAX` at `:11-14`). `docs/interaction.md:35` says the cursor starts at the center, but `createKeyboardTools` starts it at null and undrawn (`js/interaction.js:249,256-258,270-273`, first handled key only).
- `js/main.js:38` - the live wiring is `createPointerTools(canvas, () => world, (point) => screenToWorld(camera, point))`. `createPointerDrag` (`js/interaction.js:224-238`) has no live caller and stays untouched in this phase.
- `check.mjs` - one sequential script with no test functions. It already asserts the unknown-type throw (`:83-89`), the keyboard grab, repeat, release and world-swap drop (`:259-285`), and the clear size against a fake context (`:316-318`).

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-c/findings/survey-2026-12-16.md` - defects 1 to 4, minors 6, 7, 8 and 10, and the out-of-scope list this phase inherits.
- `js/events.js` - `recordEvent`, `applyEvent` and every throw site. The reorder must keep the stamp-then-apply event object identical for applied events.
- `js/interaction.js` - `createPointerTools` (`:153-238`) and `createKeyboardTools` (`:248-349`) in full, including the world-swap drop both controllers already implement. That drop pattern extends to grab ownership, it does not get replaced.
- `js/render.js:11-12,39-49,97-115` - `GRAB_MARK_COLOR`, the clear and both rings that use the color (grab ring and cursor ring).
- `js/bodies.js:4` - the default material color the new grab color must differ from, visibly and as a string.
- `js/main.js:22-30,38-45` - backing-store sizing, the live `createPointerTools` call, and the window key listeners that call `preventDefault` only on a `true` handler result.
- `docs/interaction.md` - the two passages to correct, at the exact values the code enforces.
- `phases/done/C1-canvas-presentation-and-drag-interaction.md`, `phases/done/C2-tools-camera-and-touch.md`, `phases/done/C3-trails-toggles-and-keyboard-control.md` - the frozen contracts this phase amends: grab shape `{ target, point }`, handlers only call `recordEvent`, world-swap drop, `createPointerDrag` as a thin wrapper, keyboard cursor null until the first handled key.

**Build plan:**

1. `js/events.js`, `recordEvent(world, event)` - apply before appending. Replace the push-then-apply body with: stamp the event, call `applyEvent(world, stamped)`, then `world.recordedEvents.push(stamped)`, then return `stamped`. A throw from `applyEvent` propagates unchanged and nothing is appended. No try/catch, no pop rollback, no change to any `applyEvent` case, throw message or event shape. Update the doc comment on `recordEvent` to state that a throwing event is not recorded.
2. `js/interaction.js`, `createPointerTools` - one owner per grab, identified by the grabbed target object, and one held pointer.
   - Add `heldTarget = null` and `heldPointerId = null` beside `heldWorld`. Extend `dropHeld()` to clear all three. Extend `releaseHeld()` to capture world, target and pointer id, clear all three, and record `release` only when `getWorld()` still returns that world and `world.grab !== null && world.grab.target === target`. A stale or stolen grab records nothing.
   - `pointerdown`: return immediately when `event.isPrimary === false` or `event.button !== 0`, before any tool runs, so right and middle presses and non-primary touches start no drag, add and erase. In the `drag` branch, return without recording when `world.grab !== null` (another controller owns the grab) or when `heldWorld !== null` (this controller already holds one). On a successful grab set `heldWorld`, `heldTarget` and `heldPointerId = event.pointerId` before `recordEvent`, and keep the existing `setPointerCapture` call. `addBody`, `addCloth` and `erase` branches keep their current bodies behind the same primary-and-button gate at the top of the handler.
   - `pointermove`: return unless `tool === "drag"`, `heldWorld !== null` and `event.pointerId === heldPointerId`. When `getWorld() !== heldWorld` or `heldWorld.grab === null` or `heldWorld.grab.target !== heldTarget`, call `dropHeld()` and record nothing. Otherwise record `move` exactly as today.
   - `pointerup` and `pointercancel`: take the event and return unless `event.pointerId === heldPointerId`, then call the extended `releaseHeld()`. `setTool` keeps calling `releaseHeld()` when leaving the drag tool, which now records a release only under the ownership check above.
3. `js/interaction.js`, `createKeyboardTools` - the same ownership rule on the keyboard side.
   - Add `heldTarget = null` beside `heldWorld`, cleared everywhere `heldWorld` is cleared.
   - Arrow branch: when `heldWorld !== null`, clear both held fields and record nothing when `getWorld() !== heldWorld`, `heldWorld.grab === null` or `heldWorld.grab.target !== heldTarget`. Otherwise record `move` as today.
   - `KeyG` keydown: keep the modifier gate, cursor ensure and clamp, and the repeat short-circuit. When `heldWorld !== null` and the world is unchanged and `heldWorld.grab !== null` and `heldWorld.grab.target === heldTarget`, return true holding the existing grab. When the held state is stale by any of those checks, clear both held fields and fall through to a fresh grab attempt. Return true without recording when `world.grab !== null` (the pointer owns the grab). Otherwise grab `nearestGrabbable` at the cursor as today, setting `heldTarget` beside `heldWorld` before `recordEvent`.
   - `handleKeyUp`: check the code first. When `event.code !== "KeyG"` return false. For `KeyG`, release regardless of modifiers: when `heldWorld !== null`, capture and clear both held fields, and record `release` only when `getWorld()` still returns that world and `held.grab !== null && held.grab.target === heldTarget`. Return true. The modifier gate stays on keydown and on every other keyup.
   - `KeyB`, `KeyC` and `KeyE` branches are unchanged. An erase through them can clear `world.grab`; the owning controller then drops its held state on its next move or release by the identity check, and records nothing against the null grab.
4. `js/app.js`, `mountApp` - add `import { ZOOM_FACTOR } from "./interaction.js";` at the top of the file, after the header comment. Replace `1.25` with `ZOOM_FACTOR` and `1 / 1.25` with `1 / ZOOM_FACTOR` in the two zoom button listeners. No other change.
5. `js/render.js` - change `GRAB_MARK_COLOR` from `"#ffffff"` to `"#ff2ea6"`. Change the clear to `ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)` under the existing identity transform, so the clear covers the actual backing store at fractional CSS sizes. No other draw change: the grab ring and the cursor ring keep using `GRAB_MARK_COLOR`, and `createPointerDrag` and polygon `grow` stay untouched.
6. `check.mjs` - extend the one existing script, zero new test functions:
   - Defect 1, beside the existing unknown-type block (`:83-89`): assert `recordEvent` with an unknown type throws and leaves `recordedEvents.length` unchanged, and `recordEvent` with a `move` on a grab-free world throws and leaves the length unchanged. Use the existing try/catch message style.
   - Defects 2 and 3, pointer harness: import `createPointerTools` from `./js/interaction.js` and build a fake canvas object in the script with `addEventListener` storing handlers by type, `getBoundingClientRect()` returning `{ left: 0, top: 0, width: 960, height: 540 }`, and a no-op `setPointerCapture`. Dispatch plain event objects with `pointerId`, `isPrimary`, `button`, `clientX` and `clientY`. With `screenToWorldPoint` as the identity function and the world from `createWorld(SEED, 960, 540)`, assert in sequence: a `pointerdown` with `button: 2` records nothing; a primary `button: 0` down on `world.bodies[0]` grabs it; a second pointer (`isPrimary: false`, different id) down, move and up record nothing and leave `world.grab` on the first target; the owning pointer move updates `world.grab.point`; the owning pointer up records one `release` and clears the grab. Then assert the interleave: pointer grab on a body, `KeyG` keydown from `createKeyboardTools(() => world)` records no second grab and leaves the pointer target grabbed, and a keyboard `KeyE` erase at that target clears `world.grab`, after which the owning pointer move records nothing and does not throw.
   - Defect 4, in the existing keyboard section: after a `KeyG` grab, call `handleKeyUp` with a `ctrlKey: true` `KeyG` event, assert it returns true, `world.grab` is null, and exactly one `release` was recorded.
   - Minor 7: import `GRAB_MARK_COLOR` from `./js/render.js` and add it to the `colors` array at `:334`. The pairwise set assertion then covers it against every kind, trail, shape and material color and the background.
   - Minor 8: add `canvas: { width: 1600, height: 1200 }` to the existing `fakeContext` object, so the existing clear-size assertion at `:316-318` proves the clear reads the backing store. Keep the expected `1600` by `1200` values.
   - Nothing else in `check.mjs` changes. The survey test-coverage gaps beyond these assertions (KeyC driving, clampCamera upper bound, zoom-out factor, tie-breaking, tool-switch release through the harness) stay open and are not pulled into this phase.
7. `docs/interaction.md` - two corrections, no other page changes (`README.md` already names this page and its title does not change):
   - Camera buttons: after the zoom sentence, state the clamp as built in `zoomCamera`: the view scale stays between 0.25 and 4.
   - Keyboard controls: replace the cursor sentence so it states the cursor appears on the first handled arrow or tool key and starts at the center of the world at that press, and stays inside the world extent. Keep the rest of the paragraph.
   Write both in present tense, with no history wording, per the documentation style rule.

**Callers / wiring to update:**
- `js/main.js:38-45` - no code change. `createPointerTools` and `createKeyboardTools` keep their signatures and return shapes, so the live wiring and the window key listeners are untouched. `createPointerDrag` keeps wrapping `createPointerTools` and inherits the pointer gating through `setTool` with no edit of its own.
- `js/app.js` zoom listeners call `hooks.onZoomCamera(ZOOM_FACTOR)` and `hooks.onZoomCamera(1 / ZOOM_FACTOR)`. The `onZoomCamera` hook in `js/main.js:54-57` is unchanged.
- `recordEvent` callers in `js/interaction.js` (every pointer and keyboard handler) now silence their own invalid moves and releases by the ownership checks in steps 2 and 3, so the events.js reorder is a fail-loud backstop, not the control flow. A throw from a live handler still propagates and is now never recorded.
- `check.mjs` fake context gains a `canvas` property for the new clear call. No other fake changes.

**Config / schema / migrations:**
- None. No config key, migration, generated file or stored record is added. `world.grab` keeps its `{ target, point }` shape and stays transient, exactly as the frozen C1 contract states. Retained records: none, because no field is introduced.

**Touched files:**
<!-- touched-files:start -->
- `js/events.js` - changed: `recordEvent` applies the event before appending it, so a throwing event is never recorded.
- `js/interaction.js` - changed: pointer and keyboard controllers hold one grab by target identity, gate on primary pointer and button 0, and the keyboard releases `KeyG` on keyup regardless of modifiers.
- `js/app.js` - changed: zoom buttons pass the imported `ZOOM_FACTOR` instead of hardcoded `1.25`.
- `js/render.js` - changed: `GRAB_MARK_COLOR` becomes `#ff2ea6`, and the clear covers `ctx.canvas` backing size.
- `check.mjs` - changed: throwing-event assertions, a fake-canvas pointer and interleave section, a modifier keyup assertion, `GRAB_MARK_COLOR` in the distinctness set, and `canvas` on the fake context. Zero new test functions.
- `docs/interaction.md` - changed: zoom clamp stated, keyboard cursor start corrected.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not add a field to `world` or to the grab object, a new event type, or a second grab slot. `world.grab` stays null or `{ target, point }` and the step's pull path is untouched.
- Do not catch errors from `applyEvent` to keep a handler running. An invalid event raises, and after step 1 it is simply absent from `world.recordedEvents`.
- Do not record `move` or `release` from a controller that cannot show `world.grab.target` is the target it grabbed. Dropping held state silently on a world swap, an erase or a steal is the behaviour, matching the frozen C2 and C3 world-swap rule.
- Do not gate pointer handlers on `event.pointerType`: touch and pen presses carry `button` 0 and pass, mouse right and middle presses carry 2 and 1 and stop at the one `button !== 0` check.
- Do not touch `createPointerDrag`, polygon `grow`, the panel in `index.html`, `style.css`, or any polish-plan surface (frame-rate counter, visible pressed styling, panel grouping, touch-target size).
- Do not write plan ids, survey ids or history into code comments or `docs/interaction.md`. Comments state present behaviour only.

**Tests:**
- New/changed/deleted: `check.mjs` only, extended in place per build step 6. Zero new test functions, zero deleted. This stays inside the REPO-RULES section 3a cap and adapts the one headless script rather than adding a suite.
- Fast gate: `node check.mjs`, then `node --check` once per `js/` file (`events.js`, `interaction.js`, `app.js`, `render.js`, plus `main.js` untouched but in the `js/` set), `python3 -m py_compile serve.py`, and `git diff --check`, per `AGENT-INSTRUCTIONS/LOCAL/gates.md`.
- Conditional gates: browser load, because `js/` modules change. Serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` with `python3 serve.py --port <port>` under the `toy-physics-serve` lock, confirm the counters move, confirm zero console errors, and screenshot at desktop width and phone width.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Serve as in the browser-load gate. At desktop width: drag a body with the left mouse button and confirm it follows the pointer and releases on button-up. Press with the right mouse button on a body and confirm no grab ring appears and the body does not follow. Hold `G` after moving the cursor onto a body, then press and drag with the left mouse button on another body and confirm the keyboard grab still owns the drag and the pointer press adds no second grab. Hold `G`, press and hold Ctrl while releasing `G`, and confirm the grab ring disappears. Confirm the grab ring is visibly distinct from the pale default body fill. Repeat the left-button drag and the right-button no-op at phone width. The interleavings a single browser cannot produce (second touch down, move and up during a held drag) are proven by the `check.mjs` harness in step 6, not by this pass.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] A throwing `recordEvent` call leaves `world.recordedEvents` unchanged, and an applied event is recorded once at its tick.
- [ ] A second pointer, a right or middle press, and a keyboard grab during a pointer drag record no grab, move or release against the held grab, and the owning pointer still moves and releases it.
- [ ] Erasing the grabbed target through the other controller leaves no handler able to record a move or release against the null grab, and nothing throws out of a live handler for that reason.
- [ ] A modifier-held `KeyG` keyup releases the keyboard grab and records exactly one `release`.
- [ ] `js/app.js` passes `ZOOM_FACTOR` and `1 / ZOOM_FACTOR`, with no numeric zoom literal left in the file.
- [ ] `GRAB_MARK_COLOR` is `#ff2ea6` and sits in the `check.mjs` pairwise distinctness set.
- [ ] The clear covers the backing store size from `ctx.canvas`, and the existing clear-size assertion passes against the fake context canvas.
- [ ] Named tests pass. Test budget respected (REPO-RULES section 3a): 0 new test functions, 0 deleted, receipt reports both counts.
- [ ] Fast phase gate and the browser-load conditional gate pass; no slow gate exists.
- [ ] `docs/interaction.md` states the zoom clamp and the cursor start as built, in the same change. No other docs page is stale or wrong.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; the agent acceptance pass above has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/C4-survey-remediation-recorded-event-integrity-and-grab-ownership.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: the next row is the UT user-test phase, so leave its row `ready` and report it, because it has no phase document.

**Exit:** Throwing events are never recorded, one grab has one owner across pointer and keyboard proven by target identity, a second pointer and non-left buttons cannot start, move or end a drag, a modifier-held `KeyG` keyup always releases, zoom buttons use the shared factor, the grab ring reads at a glance, the clear covers the backing store, and `docs/interaction.md` matches the code. Gates green, browser pass over the fixed interleavings done.
