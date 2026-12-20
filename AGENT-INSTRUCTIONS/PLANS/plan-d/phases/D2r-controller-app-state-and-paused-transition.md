## Phase D2r - Controller app state and paused transition

**Status:** active.
**Depends on:** D1 (frozen preset select, preset list and rebuild contract in `phases/done/D1-seeded-presets-and-exact-reset.md`).
**Scope:** bring `js/app.js` and `js/main.js` on the plan-d branch to the shared controller core while keeping the D1 preset select and rebuild path. `mountApp(document, hooks)` returns a controller object with `update(world)` and `setPaused(paused)`. `js/main.js` owns `world`, `selectedPreset` and `paused`, and `js/app.js` is a pure view adapter that reports gestures through the existing hooks and reflects externally changed paused state through `setPaused`. The Pause button, the Pause DOM state and `hooks.onTogglePause(paused)` use one transition path. This phase adds no save, load, export, import, replay or stats behavior and changes no other file.
**Gate level:** standard - browser-only app controller wiring with no durable state, config, schema or security seam; the fast gate plus the browser-load gate at desktop and phone widths bound the risk.
**Simplicity statement:** this phase implements only the shared controller core and state ownership in `js/main.js`. It keeps no `paused` variable in `js/app.js`, no second DOM sync, no compatibility wrapper returning a bare update function, no new hook and no legacy path. The Pause click derives the current state from the button's `aria-pressed` attribute, so the view holds no state copy. It does not handle D2's save slots, load, export, import, replay or scenario stats, and it does not implement plan-c's tools, camera or toggles.

**Current state (verified):**
- `js/app.js` - file header names HUD counters and Pause, Reset and preset selection wiring, with an `aria-pressed` sentence. `mountApp(document, hooks)` wires `#pause-button`, `#reset-button` and `#preset-select`, keeps local `paused`, sets the Pause button label and `aria-pressed` then calls `hooks.onTogglePause(paused)`, calls `hooks.onReset()` from Reset, calls `hooks.onSelectPreset(presetSelect.value)` on preset change, and returns the `update(world)` function that writes `counter-tick`, `counter-bodies`, `counter-particles` and `counter-constraints`.
- `js/main.js` - imports `createWorld`, `stepWorld`, `FIXED_DT`, `SEED`, `drawWorld`, `mountApp` and `PRESETS`. It holds `selectedPreset = presetSelect.value`, `paused = false`, `world` and `accumulator`, owns the single `rebuild()` path (`sizeCanvas()`, look up `selectedPreset` in `PRESETS` and throw `unknown preset: <name>` when absent, `world = createWorld(SEED, canvas.width, canvas.height)`, `preset.build(world)`, `accumulator = 0`), calls `mountApp(document, hooks)` with `onReset` calling `rebuild()`, `onSelectPreset(name)` setting `selectedPreset = name` then calling `rebuild()`, and `onTogglePause(nextPaused)` setting `paused = nextPaused`, calls `rebuild()` once after mounting, and calls `update(world)` in `frame()`.
- `js/scenarios.js` - exports `PRESETS`, six uniquely named entries in panel order (`Opening`, `Cloth drape`, `Rope drop`, `Ball rain`, `Stack corner`, `Stress`), each with `build(world)`.
- `index.html` - the `scenarios` group holds `#preset-select` with the six preset options and `#reset-button`, the `toggles` group holds `#pause-button` with `aria-pressed="false"` and label `Pause`, and the `tools` and `camera` groups are empty.
- `check.mjs` - one headless script importing `js/scenarios.js` among the DOM-free modules; it does not import `js/app.js` or `js/main.js`.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-d-D2.md` - binding shared design: app state ownership, the controller return keys, the one paused transition path, the reset contract and plan-d's part.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/done/D1-seeded-presets-and-exact-reset.md` - frozen preset list, select value, hooks and single rebuild contract that this phase keeps.
- `js/app.js`, `js/main.js`, `js/scenarios.js`, `index.html` and `check.mjs` - current code and wiring listed above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast gate, the conditional browser-load gate and the `toy-physics-serve` lock on port 8912.
- `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` - no build step, backend, dependency or external asset, one seeded generator, DOM-free core modules and relative asset paths.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - `base_url` port 8912 for the browser check.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists; existing controls stay unstyled and pending acceptance.
- `docs/requirements.md` items 44, 53 and 54 - Reset rebuilds the selected preset, a preset runs on load, and the paused or playing state is the state a later save and load carries.

**Build plan:**
1. `js/app.js` - keep the file header as one current sentence naming the responsibility, for example `// HUD counters and Pause, Reset and preset selection wiring and the app controller setters.` Change `mountApp(document, hooks)` from returning the bare `update(world)` function to returning the controller object `{ update, setPaused }`.
   - Remove the module-local `paused` variable. Keep the `tick`, `bodies`, `particles`, `constraints`, `pauseButton`, `resetButton` and `presetSelect` lookups.
   - Add an inner function `setPaused(paused)` that computes `const nextPaused = Boolean(paused)`, sets `pauseButton.textContent = nextPaused ? "Play" : "Pause"`, sets `pauseButton.setAttribute("aria-pressed", String(nextPaused))`, then calls `hooks.onTogglePause(nextPaused)`. The DOM update happens before the hook call.
   - In the Pause click listener, read `const paused = pauseButton.getAttribute("aria-pressed") === "true";` and call `setPaused(!paused)`. The listener writes no DOM state itself.
   - Do not call `setPaused` at mount. `index.html` carries the opening Pause label and `aria-pressed="false"`, and `js/main.js` starts `paused = false`, so mounting makes no paused hook call.
   - Keep the Reset listener calling `hooks.onReset()` and the preset select change listener calling `hooks.onSelectPreset(presetSelect.value)` unchanged. Add no other control wiring.
   - Keep the `update(world)` body writing the four counter elements exactly as before.
   - Update the `mountApp` doc comment to state that it mounts the HUD and buttons and returns the app controller, naming what `update(world)` and `setPaused(paused)` do. No comment names a plan or phase or tells history.
2. `js/main.js` - replace `const update = mountApp(...)` with `const controller = mountApp(...)`. Keep `selectedPreset`, `paused`, `world`, `accumulator`, `rebuild()`, `sizeCanvas()`, the resize listener and the frame loop unchanged apart from the controller call.
   - Keep `onReset()` calling `rebuild()`, `onSelectPreset(name)` setting `selectedPreset = name` then calling `rebuild()`, and `onTogglePause(nextPaused) { paused = nextPaused; }` as the only assignment to `paused`.
   - Keep the single `rebuild()` path and the one `rebuild()` call after mounting. A reset or preset selection leaves `paused` unchanged, so the paused state survives rebuilds. The controller is not called during rebuild.
   - In `frame()`, call `controller.update(world)` instead of `update(world)`.
   - No load path exists in this phase, so no call to `controller.setPaused` is added yet. The controller exposes `setPaused` for the phase D2 load path after that phase is detailed.
3. No changes to `js/scenarios.js`, `js/world.js`, `js/events.js`, `js/render.js`, `js/bodies.js`, `js/cloth.js`, `index.html`, `style.css` or `check.mjs`. Save, load, export, import, replay and scenario stats belong to the held phase D2, which is detailed fresh after this resolution lands.
4. No `docs/` page changes: no user-visible behavior changes and `docs/scenarios.md` remains D3's page.

**Callers / wiring to update:**
- `js/main.js` - sole caller of `mountApp`; now receives the controller and calls `controller.update(world)` from `frame()`. It continues to own `selectedPreset`, `paused` and the single rebuild path.
- `js/app.js` - receives the existing hooks `onReset`, `onSelectPreset(name)` and `onTogglePause(paused)` with unchanged signatures. `setPaused(paused)` calls `hooks.onTogglePause(paused)` after updating the button.
- `js/scenarios.js` and `js/world.js` - no change. D1 preset building and world creation keep their contracts.
- `index.html` - no change. The existing `#preset-select`, `#reset-button` and `#pause-button` markup supplies the controls the controller wires.

**Config / schema / migrations:**
- None. No new config key, world field, save format or migration.
- Retained records: none added. The readout counters remain DOM text written by `update(world)`; no store, receipt or hash is added.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: returns the controller with `update` and `setPaused`, removes the local paused variable, updates the header and `mountApp` doc comment.
- `js/main.js` - changed: uses the controller object and calls `controller.update` in the frame loop, keeping the D1 state and rebuild path.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- `js/app.js` holds no paused variable. `js/main.js` assigns `paused` only in `hooks.onTogglePause(paused)`.
- One paused transition path: `setPaused(paused)` writes the Pause button label and `aria-pressed`, then calls `hooks.onTogglePause(paused)`. No other code writes the Pause label or `aria-pressed`, and the click listener derives the next state from the button attribute rather than a second flag.
- Keep the D1 contract: `PRESETS` keeps its six entries and panel order, `#preset-select` keeps its value as the preset name, `selectedPreset` lives in `js/main.js`, Reset, preset change and initial load share the one `rebuild()` path, an unknown preset name still throws, and rebuilds clear the accumulator and keep the paused state.
- No second controller path or return shape: do not keep the bare `update` return beside the controller, do not add a second DOM sync and do not add a duplicate hook.
- Do not implement D2 in this phase: no `localStorage` slot, save, load, export, import, replay or scenario stats code, no saved paused state restore, and no world replacement beyond the existing `rebuild()`. The `scenarios` group keeps only the preset select and Reset.
- No plan-c work in this phase: no tools, camera, pointer drag, toggles, keyboard handling or trails. Do not edit the `tools`, `camera` or `toggles` groups.
- No build step, backend, dependency, external asset or absolute path; every script and asset path stays relative.
- `js/app.js` and `index.html` remain shared with the interaction plan: change only the named controller wiring in `js/app.js` and leave `index.html`, the readout region and the panel groups untouched, with no styling or polish.
- No new test functions and no `check.mjs` change; `js/app.js` and `js/main.js` are browser modules outside the headless check.
- No `docs/` page changes. Comments and permanent files name no plan or phase and carry no history.

**Tests:**
- New/changed/deleted: none. `check.mjs` keeps its single script and existing preset, reset and event assertions; no new test functions (REPO-RULES §3a).
- Fast gate: `node check.mjs`, `node --check` on each `js/` file (including `js/app.js` and `js/main.js`), `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load at desktop width 1280x800 and phone width 390x844, because `js/app.js` and `js/main.js` change the page wiring; confirms the controller, paused transition, preset select and reset in the browser, zero console errors and unchanged layout.
- Slow gate: none (the browser load is expected under two minutes; the implementer is its sole execution owner and its passing evidence blocks completion).

**Acceptance test:**
- **Executor:** agent.
- Run the fast gate and confirm `node check.mjs` prints `ok`, every `node --check` passes, `python3 -m py_compile serve.py` passes and `git diff --check` is clean.
- Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port 8912` capturing the server PID, run the browser checks below, then stop only that PID, confirm port 8912 no longer answers, and release the lock.
- Desktop 1280x800: load the page with zero console errors, the `Opening` preset selected and advancing tick counter. Click Pause: the button reads `Play` with `aria-pressed="true"` and the tick counter stops. Click Play: the button reads `Pause` with `aria-pressed="false"` and the tick counter advances. Select `Cloth drape` in the preset select: the scene rebuilds with the Cloth drape counts and tick restarts from 0. Click Reset: the Cloth drape scene rebuilds at tick 0 with `Cloth drape` still selected. Pause, then select `Ball rain` and then click Reset: each rebuild keeps the Pause button at `Play` with `aria-pressed="true"` and the tick at 0. Save a desktop screenshot showing the unchanged panel and the run state.
- Phone 390x844: load the page with zero console errors, counters move, Pause toggles between `Pause` and `Play` with `aria-pressed` tracking and stops and resumes ticks, the preset select switches presets and Reset rebuilds the selected preset, and the page has no horizontal scroll. Save a phone screenshot showing the unchanged layout.
- Report each screenshot path and what it shows.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `mountApp(document, hooks)` returns `{ update, setPaused }`; no bare update-function return remains.
- [ ] `setPaused(paused)` sets the Pause button label and `aria-pressed` then calls `hooks.onTogglePause(paused)`; the Pause click derives the next state from `aria-pressed`; `js/main.js` updates `paused` only in `onTogglePause`; no second paused flag or DOM sync exists.
- [ ] D1 behavior holds: the preset select switches presets through one rebuild path, Reset rebuilds the selected preset at tick 0, and rebuilds keep the paused state.
- [ ] `js/scenarios.js`, `js/world.js`, `index.html`, `style.css` and `check.mjs` are unchanged; no D2 or plan-c behavior was added.
- [ ] No new test functions were added; the receipt reports functions added and deleted.
- [ ] Fast phase gate passes; browser-load gate passes at desktop and phone widths with zero console errors, and the `toy-physics-serve` lock and own server PID were released cleanly.
- [ ] No `docs/` page was created or changed; comments carry no plan or phase name and no history.
- [ ] Safety commit on branch `plan-d`; revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/D2r-controller-app-state-and-paused-transition.md` (frozen contract only) and flip the `full-plan.md` `D2r` row to `done`. The held phase `D2` stays `planned` until `REVIEW AND ADVANCE` promotes and details it fresh from current code.

**Exit:** the plan-d app has the shared controller core with `update` and `setPaused`, `js/main.js` owns `selectedPreset` and `paused`, the single paused transition path is in place, and D1 preset selection, reset and paused-state retention keep working.
