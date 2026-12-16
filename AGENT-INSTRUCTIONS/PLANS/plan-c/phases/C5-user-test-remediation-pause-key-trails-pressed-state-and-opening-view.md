## Phase C5 - User-test remediation: pause key, trails, pressed state and opening view

**Status:** active.
**Depends on:** UT report `AGENT-INSTRUCTIONS/PLANS/plan-c/user-stories/report.md` problems P1 to P7, each directed by the user to be treated as real and fixed by this phase. C1 to C4 and SV are done.
**Scope:** fixes for P1 to P7 only. Space pauses. Shortcuts are visible on the page. Trails draw visibly while on and clear at once when switched off. Every `aria-pressed="true"` button shows a visible pressed state. The drag gesture is verifiable through the real pointer handlers and the keyboard equivalent. Resting bodies are fully visible in the opening view. Nothing else changes.
**Gate level:** standard - bounded runtime behavior in existing modules, no new contract, data or security surface. The browser load gate applies because `js/` modules, the page and the stylesheet change.
**Simplicity statement:** no new module, config key, event type or keyboard framework is added. The touched code reuses the existing `togglePause`, `aria-pressed`, trail recording and pointer handlers. Cases outside P1 to P7 keep raising or ignoring as they do today.

**Current state (verified):**
- `js/app.js:61` - the `keydown` listener handles only `KeyP`, `KeyS` and `KeyR`. `Space` has no case, so Space never pauses (P1). `togglePause()` at `js/app.js:39` is the one pause path shared by the Pause button and `KeyP`.
- `index.html:23` - the toggles group ends at the Stats button and no element on the page names any shortcut (P1 discoverability).
- `style.css` - no rule matches `aria-pressed`, so a selected tool and an on toggle look identical to their off state (P4, P6). The buttons already set `aria-pressed` in `js/app.js:27`, `js/app.js:42`, `js/app.js:48` and `js/app.js:54`.
- `js/world.js:22` - `TRAIL_LENGTH` is 20. At `FIXED_DT = 1 / 120` (`js/world.js:7`) a trail spans one sixth of a second, so a falling body's trail is a short faint line and is gone before a screenshot lands (P3). `recordTrails` at `js/world.js:145` runs on every tick whether trails are shown or not, and nothing clears the recorded trail when the toggle goes off, so switching off depends on the draw gate alone (P2).
- `js/render.js:64` - trails draw only when `showTrails` is true, at `lineWidth` 1 in `TRAIL_COLOR`.
- `js/main.js:33` and `js/main.js:65` - the world is created with the full canvas height, and `js/main.js:86` sets `world.height = viewHeight` on resize. A resting body sits at `world.height - radius` (`js/world.js:125`), so its bottom edge is the canvas bottom edge and the floor line draws at the last pixel row (P7).
- `js/interaction.js:180` - the drag path is `pointerdown` records `grab`, `pointermove` from the owning pointer records `move`, `pointerup` records `release`. The tester browser reported for P5 offers only a single-point press and release with no hold or move-while-held, so the gesture could not be carried out there. The same drag is reachable from the keyboard: `KeyG` grabs at the cursor, arrow keys record `move`, and `KeyG` keyup releases (`js/interaction.js:287`). `check.mjs:318` already proves the pointer sequence through `createPointerTools` with a fake canvas, and `check.mjs:259` proves the keyboard sequence.
- `docs/interaction.md:41` - the keyboard list names `P`, `S` and `R` and no Space key.

**Read first (do not invent):**
- `js/app.js` - `mountApp(document, hooks)`, `togglePause()` at line 39, the keydown listener at line 61, and the `aria-pressed` writes. Space joins this listener and calls the same `togglePause()`.
- `js/world.js` - `FIXED_DT`, `TRAIL_LENGTH`, `recordTrails`, `stepWorld`, and `createWorld(seed, width, height)`. The trail length and the view-height seam live here.
- `js/main.js` - `sizeCanvas()`, the initial and reset `createWorld` calls at lines 33 and 65, the resize listener at line 84, and `onToggleTrails(on)` at line 73. The world height and the trail clear wiring live here.
- `js/render.js` - `drawWorld` trail block at line 64 and `TRAIL_COLOR`. Trail visibility while on is a length and width change here and in `js/world.js`.
- `style.css` - the `button` rule at line 41 and `button:focus-visible` at line 51. The pressed rule copies these values. The reference element for every pressed button is the existing `button` in `style.css`: same border, radius, padding and font, with the accent background below.
- `index.html` - the header panel groups. The shortcuts hint joins the header as plain visible text.
- `check.mjs` - the trail block at line 245, the render block at line 388 and the stylesheet read at line 399. Extensions extend these blocks in place.
- `docs/interaction.md` - the Toggles and Keyboard controls sections. Both gain the built behavior.

**Build plan:**
1. `js/app.js`, keydown listener - add a `Space` case before `KeyP`: `else if (event.code === "Space") { togglePause(); event.preventDefault(); }`. The preventDefault stops page scroll and stops a focused button from also firing on Space. The existing modifier and repeat guard at line 62 stays first, so a held Space does not toggle repeatedly and a modified Space does nothing.
2. `index.html`, header - add one shortcuts hint element after the camera group, inside the header: `<p class="shortcuts">Space/P pause, S step, R reset, arrows + G drag, B body, C cloth, E erase</p>`. Plain visible text, no new control.
3. `style.css` - add a `.shortcuts` rule (`margin: 0; font-size: 15px;`, matching the `.counter` size at line 34) and a pressed rule after the `button` rule: `button[aria-pressed="true"] { background: #a98ae0; border-color: #a98ae0; color: #232434; }`. `#a98ae0` is the accent already used by `button:focus-visible`. No other button property changes, so no layout moves.
4. `js/world.js` - raise `TRAIL_LENGTH` from 20 to 120, one second of ticks at `FIXED_DT`, so a falling body leaves a trail about one second long. Add an exported `clearTrails(world)` beside `recordTrails` that empties `world.trails` with `world.trails.clear()`, with a doc comment in the file style. Add an exported `VIEW_FLOOR_MARGIN` of 48 and an exported `worldHeightForView(viewHeight)` returning `Math.max(1, viewHeight - VIEW_FLOOR_MARGIN)`, with doc comments. Update the `createWorld` doc comment trail sentence only if the length text needs it; the constant owns the value.
5. `js/main.js` - import `clearTrails` and `worldHeightForView`. Create the initial world and the reset world with `worldHeightForView(viewHeight)` instead of `viewHeight`. In the resize listener set `world.height = worldHeightForView(viewHeight)`. In `onToggleTrails(on)` set `showTrails = on` and call `clearTrails(world)` on both transitions, so trails vanish at the toggle click and a trail starts empty when switched on.
6. `js/render.js`, trail block - raise the trail `lineWidth` from 1 to 2 so the longer trail reads at a glance. No signature change.
7. `js/interaction.js` - no change. The drag handlers already record `grab`, `move` and `release` through `recordEvent`, and P5 is verified through that real path in the acceptance test rather than by changing drag semantics. A click-to-stick drag mode is explicitly not added.
8. `check.mjs` - extend in place, zero new test functions. (a) Trail block: after the loop to `TRAIL_LENGTH + 5`, the existing length assertion now proves the 120 point trail. Add assertions after it: `clearTrails(trailWorld)` empties the map (`trailWorld.trails.size === 0`), and one more `stepWorld` repopulates only current entries. (b) Opening view: assert `worldHeightForView(540) === 492`, `worldHeightForView(10) === 1`, and a world built at `worldHeightForView(540)` keeps every body bottom (`position.y + radius`) at or below its `height` after settling steps. Import `clearTrails`, `VIEW_FLOOR_MARGIN` and `worldHeightForView` beside the existing `js/world.js` import. (c) Page and style block beside the existing stylesheet read at line 399: assert `style.css` contains an `aria-pressed="true"` rule, `index.html` contains the shortcuts text with `Space`, and `js/app.js` contains the `"Space"` case. Read `js/app.js` and `index.html` with the same `readFileSync` pattern already used for `style.css`.
9. `docs/interaction.md` - in Toggles, state that Trails clears its drawn trace at once when switched off and that the selected tool and on toggles show a pressed state on the button. In Keyboard controls, add Space beside `P` for pause and resume, and state that the shortcuts are listed in the header.

**Callers / wiring to update:**
- `js/main.js:33`, `js/main.js:65`, `js/main.js:86` - world height through `worldHeightForView(viewHeight)` per step 5.
- `js/main.js:73` - `onToggleTrails` clears trails per step 5. No other caller of `createWorld` changes: `check.mjs` passes explicit heights.
- No caller of `drawWorld` changes signature. `js/app.js` `togglePause` gains the Space caller only.

**Config / schema / migrations:**
- None. No config key, schema, migration or retained record is added. `VIEW_FLOOR_MARGIN` and `TRAIL_LENGTH` are module constants in their owning module.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: Space case in the keydown listener calling `togglePause()` with `preventDefault`.
- `index.html` - changed: visible shortcuts hint in the header.
- `style.css` - changed: pressed rule for `button[aria-pressed="true"]` and the `.shortcuts` rule.
- `js/world.js` - changed: `TRAIL_LENGTH` 20 to 120, `clearTrails(world)`, `VIEW_FLOOR_MARGIN` and `worldHeightForView(viewHeight)`.
- `js/main.js` - changed: world height through `worldHeightForView`, trails cleared in `onToggleTrails`.
- `js/render.js` - changed: trail `lineWidth` 1 to 2.
- `check.mjs` - changed: trail clear, opening view height and page/style assertions extended in place.
- `docs/interaction.md` - changed: pressed state, trail clear and Space shortcut described as built.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change drag semantics, event types or the recorded-event path. P5 is a verification path fix, not a new gesture.
- MUST NOT add a second pause path. Space calls the existing `togglePause()`.
- MUST NOT style pressed state by label text or a class. The one rule keys on `aria-pressed="true"`, which every tool and toggle already maintains.
- MUST NOT reserve the floor margin by offsetting the camera or the canvas. The world height itself carries the margin through `worldHeightForView`, so reset, resize and the opening view agree.
- MUST NOT persist trails, the margin or the pressed state. All three stay transient view state.
- No build step, backend, dependency or external asset. Every asset path stays relative.

**Tests:**
- New/changed/deleted: `check.mjs` - extended in place per build step 8. Zero new test functions (adapt existing relevant tests first; REPO-RULES section 3a). No test is deleted.
- Fast gate: `node check.mjs`, then `node --check` once per `js/` file, `python3 -m py_compile serve.py`, and `git diff --check`, per `AGENT-INSTRUCTIONS/LOCAL/gates.md`.
- Conditional gates: browser load, because the page, `js/` modules and the stylesheet change. Agent generation does not apply.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent, through the browser load gate and this sequence. The tester browser limitation in P5 does not apply to a scripted pointer sequence dispatched on the real canvas handlers, and the keyboard path covers the same drag in discrete keys.
- Serve the root under the `toy-physics-serve` lock on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` and open the page.
- P7: let the opening scene settle and screenshot. Every resting circle is fully visible above the floor line, with canvas below the floor.
- P1: read the shortcuts hint on the page. Press Space with no button focused: the button reads Play, the tick counter stops, `aria-pressed` on Pause is `"true"`. Press Space again: it resumes. Press `S` while paused: the tick advances by one.
- P4 and P6: click Trails on and off and select the Drag tool. Screenshot each state and read the computed style: a pressed button computes `background-color` `#a98ae0` and the unpressed sibling computes `#2e3045`, with identical bounding boxes before and after.
- P2 and P3: turn Trails on and Reset, then screenshot mid-fall within about a second: a purple trail extends behind each falling circle. Click Trails off mid-fall and screenshot at once: no trail remains. Turn Trails on again: trails draw on the next fall.
- P5: with the Drag tool selected, dispatch the real pointer sequence on the resting circle center (pointerdown, pointermove up and sideways while held, pointerup) through the page. The circle shows the grab ring while held, moves toward the pointer with lag, and settles again after release. Repeat the same drag from the keyboard: arrows move the cursor, hold `G`, arrows pull the body, release `G`.
- Confirm zero console errors. Screenshot at desktop width and at phone width. Stop only the server this session started, by its own PID, while holding the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] Space pauses and resumes through `togglePause()`, with no scroll and no double toggle from a focused button.
- [ ] The shortcuts hint is visible on the page at desktop and phone widths with no overlap.
- [ ] Switching Trails off clears the drawn trace at once, and trails on a fresh fall are visible mid-fall.
- [ ] Every `aria-pressed="true"` button shows the pressed style, and clicking changes no layout box.
- [ ] Resting bodies are fully visible in the opening view and after Reset and resize.
- [ ] Named tests pass and the browser acceptance sequence passes with screenshots.
- [ ] Test budget respected (REPO-RULES section 3a); receipt reports functions added and deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser load conditional gate pass; slow gates: none.
- [ ] `docs/interaction.md` is updated in this change, is not stale or wrong, and refers to no plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/C5-user-test-remediation-pause-key-trails-pressed-state-and-opening-view.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** Space pauses, shortcuts are shown on the page, trails draw and clear with the toggle, tools and toggles show visible pressed state, the drag story passes through the real pointer and keyboard paths, and resting bodies are fully visible in the opening view; gates green.
