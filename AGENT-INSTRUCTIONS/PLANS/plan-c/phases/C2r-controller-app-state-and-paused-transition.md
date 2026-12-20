## Phase C2r - Controller app state and paused transition

**Status:** active.
**Depends on:** C1 (frozen pointer, event, render, color and tool-button contract in `phases/done/C1-canvas-presentation-and-drag-interaction.md`).
**Scope:** bring `js/app.js` and `js/main.js` on the plan-c branch to the shared controller core while keeping C1 tool selection and pointer drag. `mountApp(document, hooks)` returns a controller object with `update(world)`, `setPaused(paused)` and `setSelectedTool(tool)`. `js/main.js` owns the `paused` and `selectedTool` state, and `js/app.js` is a pure view adapter that reports gestures through the existing hooks and reflects externally changed state through its setters. The Pause button, the Pause DOM state and `hooks.onTogglePause(paused)` use one transition path. This phase adds no tool, camera, touch, resize, keyboard, trail or toggle behavior and changes no other file.
**Gate level:** standard - browser-only app controller wiring with no durable state, config, schema or security seam; the fast gate plus the browser-load gate at desktop and phone widths bound the risk.
**Simplicity statement:** this phase implements only the shared controller core and state ownership in `js/main.js`. It keeps no `paused` or `selectedTool` variable in `js/app.js`, no second DOM sync, no second paused flag, no compatibility wrapper returning a bare update function, no new hook and no legacy path. The Pause click derives the current state from the button's `aria-pressed` attribute, so the view holds no state copy. It does not handle C2's add and erase tools, camera, touch, device pixel ratio, resize clamping or C3's keyboard, trails and toggles.

**Current state (verified):**
- `js/app.js` - file header names HUD counters and Pause and Reset wiring, with an `aria-pressed` sentence. `mountApp(document, hooks)` wires `[data-group="tools"] button` clicks, keeps local `paused` and `selectedTool`, sets the Pause button label and `aria-pressed` then calls `hooks.onTogglePause(paused)`, calls `hooks.onSelectTool(selectedTool === null ? null : selectedTool.dataset.tool)`, calls `hooks.onReset()` from Reset, and returns the `update(world)` function that writes `counter-tick`, `counter-bodies`, `counter-particles` and `counter-constraints`.
- `js/main.js` - imports `createWorld`, `stepWorld`, `FIXED_DT`, `SEED`, `drawWorld`, `mountApp` and `createPointerDrag`. It holds `world`, `paused` and `drag = createPointerDrag(canvas, () => world)`, calls `mountApp(document, hooks)` with `onReset` rebuilding the opening world, `onTogglePause(nextPaused)` setting `paused = nextPaused` and `onSelectTool(tool)` calling `drag.setActive(tool === "drag")`, and calls `update(world)` in `frame()`.
- `js/interaction.js` - `createPointerDrag(canvas, getWorld)` attaches pointer listeners and returns `{ setActive(active) }`; pointer handlers call only `recordEvent` with `grab`, `move` and `release`.
- `index.html` - the `tools` group holds `#drag-button` with `data-tool="drag"` and `aria-pressed="false"`, the `toggles` group holds `#pause-button` with `aria-pressed="false"` and label `Pause`, the `scenarios` group holds `#reset-button`, and the `camera` group is empty.
- `check.mjs` - one headless script importing only DOM-free modules; it does not import `js/app.js` or `js/main.js`.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-d-D2.md` - binding shared design: app state ownership, the controller return keys, the one paused transition path, the reset contract and plan-c's part.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C1-canvas-presentation-and-drag-interaction.md` - frozen tool-button, pointer drag, recorded event and render contract that this phase keeps.
- `js/app.js`, `js/main.js`, `js/interaction.js`, `index.html` and `check.mjs` - current code and wiring listed above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast gate, the conditional browser-load gate and the `toy-physics-serve` lock on port 8912.
- `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` - no build step, backend, dependency or external asset, one seeded generator, DOM-free core modules and relative asset paths.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - `base_url` port 8912 for the browser check.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists; existing buttons stay unstyled and pending acceptance.

**Build plan:**
1. `js/app.js` - keep the file header as one current sentence naming the responsibility, for example `// HUD counters, tool, Pause and Reset button wiring and the app controller setters.` Change `mountApp(document, hooks)` from returning the bare `update(world)` function to returning the controller object `{ update, setPaused, setSelectedTool }`.
   - Remove the module-local `paused` and `selectedTool` variables. Keep the `tick`, `bodies`, `particles`, `constraints`, `pauseButton`, `resetButton` and `toolButtons` lookups.
   - Add an inner function `setPaused(paused)` that computes `const nextPaused = Boolean(paused)`, sets `pauseButton.textContent = nextPaused ? "Play" : "Pause"`, sets `pauseButton.setAttribute("aria-pressed", String(nextPaused))`, then calls `hooks.onTogglePause(nextPaused)`. The DOM update happens before the hook call.
   - In the Pause click listener, read `const paused = pauseButton.getAttribute("aria-pressed") === "true";` and call `setPaused(!paused)`. The listener writes no DOM state itself.
   - Add an inner function `setSelectedTool(tool)` that sets `aria-pressed` on every button in `toolButtons` to `String(toolButton.dataset.tool === tool)`. This is the only tool-button DOM sync.
   - In each tool button click listener, read `const pressed = toolButton.getAttribute("aria-pressed") === "true";` and call `hooks.onSelectTool(pressed ? null : toolButton.dataset.tool)`. The listener does not write `aria-pressed`; `js/main.js` answers through `controller.setSelectedTool`.
   - Call `setSelectedTool(null)` once during `mountApp` after attaching listeners, so the opening tool state matches `js/main.js`'s initial `selectedTool = null` and every tool button starts with `aria-pressed="false"`. Do not call `setPaused` at mount. `index.html` carries the opening Pause label and `aria-pressed="false"`, and `js/main.js` starts `paused = false`, so mounting makes no paused hook call.
   - Keep the Reset listener calling `hooks.onReset()`. Keep the `update(world)` body writing the four counter elements exactly as before.
   - Update the `mountApp` doc comment to state that it mounts the HUD and buttons and returns the app controller, naming what `update(world)`, `setPaused(paused)` and `setSelectedTool(tool)` do. No comment names a plan or phase or tells history.
2. `js/main.js` - replace `const update = mountApp(...)` with `const controller = mountApp(...)`. Add `let selectedTool = null;` beside `let paused = false;` as module state. Keep `world`, `paused`, `selectedTool`, `sizeCanvas()`, `drag = createPointerDrag(canvas, () => world)`, the resize listener and the frame loop unchanged apart from the controller call.
   - Keep `onReset()` rebuilding `sizeCanvas()` and `world = createWorld(SEED, canvas.width, canvas.height)`. `paused` and `selectedTool` stay as they are across reset.
   - Keep `onTogglePause(nextPaused) { paused = nextPaused; }` as the only assignment to `paused`.
   - Change `onSelectTool(tool)` to set `selectedTool = tool;`, call `drag.setActive(selectedTool === "drag");`, then call `controller.setSelectedTool(selectedTool);`. User clicks invoke this hook only after `mountApp` returns and `controller` is assigned.
   - In `frame()`, call `controller.update(world)` instead of `update(world)`.
3. No changes to `js/interaction.js`, `js/events.js`, `js/render.js`, `js/world.js`, `js/bodies.js`, `js/cloth.js`, `js/camera.js` (not present on this branch), `index.html`, `style.css` or `check.mjs`. Camera, tools, touch, resize and device pixel ratio work belongs to the held phase C2, which is detailed fresh after this resolution lands.
4. No `docs/` page changes: no user-visible behavior changes and `docs/interaction.md` remains C3's page.

**Callers / wiring to update:**
- `js/main.js` - sole caller of `mountApp`; now receives the controller, calls `controller.setSelectedTool` from `onSelectTool` and `controller.update` from `frame()`, and owns both `paused` and `selectedTool`.
- `js/app.js` - receives the existing hooks `onReset`, `onTogglePause(paused)` and `onSelectTool(tool)` with unchanged signatures. `setPaused(paused)` calls `hooks.onTogglePause(paused)` after updating the button. The tool click calls `hooks.onSelectTool(tool or null)` and waits for the setter to update the DOM.
- `js/interaction.js` - no change. `js/main.js` still drives it through `drag.setActive(selectedTool === "drag")`.
- `index.html` - no change. The existing `data-tool="drag"` and `#pause-button` markup supplies the controls the controller wires.

**Config / schema / migrations:**
- None. No new config key, world field or migration.
- Retained records: none added. The readout counters remain DOM text written by `update(world)`; no store, receipt or hash is added.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: returns the controller with `update`, `setPaused` and `setSelectedTool`, removes local app state, updates the header and `mountApp` doc comment.
- `js/main.js` - changed: owns `selectedTool` beside `paused`, calls the controller setter from `onSelectTool`, and calls `controller.update` in the frame loop.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- App state lives only in `js/main.js`: `paused` is assigned only in `hooks.onTogglePause(paused)`, and `selectedTool` is assigned only in `hooks.onSelectTool(tool)`. `js/app.js` holds no `paused` or `selectedTool` variable.
- One paused transition path: `setPaused(paused)` writes the Pause button label and `aria-pressed`, then calls `hooks.onTogglePause(paused)`. No other code writes the Pause label or `aria-pressed`, and the click listener derives the next state from the button attribute rather than a second flag.
- One tool DOM sync: `setSelectedTool(tool)` writes tool buttons' `aria-pressed`. The click listener only reports the intended next tool through `hooks.onSelectTool`.
- Keep C1 behavior: a tool click toggles selection and deselects on a second click, `Drag` enables the pointer drag, and pointer handlers in `js/interaction.js` call only `recordEvent` and never write the world. Reset keeps the selected tool and paused state.
- No second controller path or return shape: do not keep the bare `update` return beside the controller, do not add a second DOM sync and do not add a duplicate hook.
- No build step, backend, dependency, external asset or absolute path; every script and asset path stays relative.
- `js/app.js` and `index.html` remain shared with the scenarios plan: change only the named controller wiring in `js/app.js`, leave `index.html`, the readout region and the panel groups untouched, and add no styling or polish.
- Do not pull C2 or C3 work into this phase: no add-body, add-cloth or erase tools, no camera controls, no `touch-action`, no device pixel ratio, no world resize clamp, no keyboard handling, no trails and no toggles.
- No new test functions and no `check.mjs` change; `js/app.js` and `js/main.js` are browser modules outside the headless check.
- No `docs/` page changes. Comments and permanent files name no plan or phase and carry no history.

**Tests:**
- New/changed/deleted: none. `check.mjs` keeps its single script and existing assertions; no new test functions (REPO-RULES §3a).
- Fast gate: `node check.mjs`, `node --check` on each `js/` file (including `js/app.js` and `js/main.js`), `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load at desktop width 1280x800 and phone width 390x844, because `js/app.js` and `js/main.js` change the page wiring; confirms the controller and paused transition in the browser, zero console errors and unchanged layout.
- Slow gate: none (the browser load is expected under two minutes; the implementer is its sole execution owner and its passing evidence blocks completion).

**Acceptance test:**
- **Executor:** agent.
- Run the fast gate and confirm `node check.mjs` prints `ok`, every `node --check` passes, `python3 -m py_compile serve.py` passes and `git diff --check` is clean.
- Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port 8912` capturing the server PID, run the browser checks below, then stop only that PID, confirm port 8912 no longer answers, and release the lock.
- Desktop 1280x800: load the page with zero console errors and advancing tick counter. Click Pause: the button reads `Play` with `aria-pressed="true"` and the tick counter stops. Click Play: the button reads `Pause` with `aria-pressed="false"` and the tick counter advances. Click Drag: `aria-pressed="true"` on the Drag button. Click Drag again: `aria-pressed="false"`. Select Drag and drag a circle: the circle moves toward the pointer with the grab mark shown then cleared. Pause the simulation, select Drag, then click Reset: tick returns to 0, the scene returns to the opening state, the Pause button keeps `Play` with `aria-pressed="true"`, the tick stays at 0, and the Drag button keeps `aria-pressed="true"`. Save a desktop screenshot showing the unchanged panel and the run state.
- Phone 390x844: load the page with zero console errors, counters move, Pause toggles between `Pause` and `Play` with `aria-pressed` tracking and stops and resumes ticks, Drag selects and deselects, and the page has no horizontal scroll. Save a phone screenshot showing the unchanged layout.
- Report each screenshot path and what it shows.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `mountApp(document, hooks)` returns `{ update, setPaused, setSelectedTool }`; no bare update-function return remains.
- [ ] `setPaused(paused)` sets the Pause button label and `aria-pressed` then calls `hooks.onTogglePause(paused)`; the Pause click derives the next state from `aria-pressed`; `js/main.js` updates `paused` only in `onTogglePause`; no second paused flag or DOM sync exists.
- [ ] `js/main.js` owns `selectedTool`; `setSelectedTool(tool)` is the only tool `aria-pressed` writer; tool click toggles selection, drag works as in C1 and Reset keeps paused and selected tool.
- [ ] `js/interaction.js`, `index.html`, `style.css` and `check.mjs` are unchanged; no C2 or C3 behavior was added.
- [ ] No new test functions were added; the receipt reports functions added and deleted.
- [ ] Fast phase gate passes; browser-load gate passes at desktop and phone widths with zero console errors, and the `toy-physics-serve` lock and own server PID were released cleanly.
- [ ] No `docs/` page was created or changed; comments carry no plan or phase name and no history.
- [ ] Safety commit on branch `plan-c`; revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/C2r-controller-app-state-and-paused-transition.md` (frozen contract only) and flip the `full-plan.md` `C2r` row to `done`. The held phase `C2` stays `planned` until `REVIEW AND ADVANCE` promotes and details it fresh from current code.

**Exit:** the plan-c app has the shared controller core with `update`, `setPaused` and `setSelectedTool`, `js/main.js` owns `paused` and `selectedTool`, the single paused transition path is in place, and C1 Pause toggling, tool selection, pointer drag and Reset behavior are unchanged.
