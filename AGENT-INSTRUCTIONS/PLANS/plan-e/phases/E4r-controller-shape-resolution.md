## Phase E4r - Controller shape resolution

**Status:** active.
**Depends on:** E4 (done), E1 and E2 (done).
**Scope:** align `js/app.js` and `js/main.js` on plan-e's branch with the shared controller contract in `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md`: `mountApp(document, hooks)` returns `{ update, setPaused, setSelectedTool }`; `update(world, stepMs, fpsRate)` keeps writing the six counters; `setPaused(paused)` is the single paused transition path; `setSelectedTool(tool)` is the single tool-button `aria-pressed` writer; mount computes reduced motion and calls `setPaused(initialPaused)` once; and `js/main.js` calls `controller.update(world, stepStats.stepMs, fps)`. Keeps E1/E2/E4 HTML, CSS, `check.mjs`, clock and frame-loop behavior. Does not add plan-c's tool or camera controls, `js/camera.js`, camera button wiring or `touch-action`. The tool loop over `[data-group="tools"] button` is empty and a no-op on this branch until merge.
**Gate level:** standard - runtime controller wiring in `js/app.js` and `js/main.js` changes with no config, migration, durable state or security seam. The fast gate and the browser-load conditional gate prove the controller shape and preserved pause and counter behavior.

**Simplicity statement:** this resolution changes only the mount return shape, pause and tool DOM wiring in `js/app.js` and the controller variable in `js/main.js`. It removes the old local `paused` variable and `applyPaused` helper and the bare returned update function; `js/app.js` keeps no `paused` or `selectedTool` variable. It adds no tool or camera controls, no `js/camera.js`, no pointer tools, no camera hook, no second paused path, no reduced-motion listener, no test and no doc page. The tool click loop and `setSelectedTool` operate over an empty button list on this branch, so `hooks.onSelectTool` is never invoked here and `js/main.js` adds no `onSelectTool` state; plan-c supplies the buttons and hook at merge. Camera wiring and plan-d's scenario wiring remain for the release merge.

**Current state (verified):**
- `js/app.js` - line 1 reads `// HUD counters and Pause and Reset button wiring.`. `mountApp(document, hooks)` reads `counter-tick`, `counter-step`, `counter-fps`, `counter-bodies`, `counter-particles`, `counter-constraints`, `pause-button` and `reset-button`; holds `let paused = document.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches`; private `applyPaused(nextPaused)` assigns `paused`, writes `Play`/`Pause` and `aria-pressed`, and calls `hooks.onTogglePause(paused)`; Pause click calls `applyPaused(!paused)`; Reset click calls `hooks.onReset()`; mount calls `applyPaused(paused)` once; returns a bare `function update(world, stepMs, fpsRate)` writing all six counters (`step` with `toFixed(2)`, `fps` with `Math.round`). It returns no controller object, defines no `setSelectedTool` and has no tool loop.
- `js/main.js` - imports `createWorld`, `stepWorld`, `SEED`, `drawWorld`, `mountApp`, `advanceClock` and `recordStepMs`. `const update = mountApp(document, { onReset() {...}, onTogglePause(nextPaused) { paused = nextPaused; } })`; `frame()` calls `update(world, stepStats.stepMs, fps)`; `paused` is assigned only in `hooks.onTogglePause`. The E1 clock, step statistics, frame-rate sampling, canvas sizing, draw call and `queueFrame` fallback are unchanged.
- `index.html` - `<section class="panel" aria-label="Controls">` holds the readout with six counters (`counter-tick`, `counter-step`, `counter-fps`, `counter-bodies`, `counter-particles`, `counter-constraints`), then `section.panel-group` sections `tools`, `toggles`, `scenarios` and `camera`. The `tools` and `camera` groups hold only their `span.panel-label`; `toggles` holds `#pause-button` (`Pause`, `aria-pressed="false"`) and `scenarios` holds `#reset-button` (`Reset`). No tool or camera buttons exist on this branch.
- `style.css`, `js/clock.js`, `js/world.js`, `js/render.js`, `js/events.js`, `check.mjs` - at E4 state and unchanged by this phase. `check.mjs` reads `index.html` for the control accessible-name check and covers the E1 clock and cap assertions.
- `../plan-c/js/app.js` at C2r - reference for the shared controller shape: returns `{ update, setPaused, setSelectedTool }`, reads `const toolButtons = [...document.querySelectorAll('[data-group="tools"] button')]`, normalizes with `Boolean(paused)`, derives Pause clicks from `aria-pressed`, loops tool buttons through `hooks.onSelectTool`, calls `setSelectedTool(null)` at mount and writes the four counters in `update(world)`. The mount call of `setPaused` is added by plan-c's C2r2.
- Shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md` - the target controller shape, header naming, per-plan changes and branch boundaries.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md` - exact target `js/app.js` controller shape, mount paused call, merge boundaries and what each plan may rely on.
- `js/app.js`, `js/main.js`, `index.html`, `check.mjs` - current controller, frame loop, panel markup and automated checks listed above.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/phases/done/E4-grouped-panel-and-visible-control-states.md`, `E2-responsive-layout-and-accessibility.md`, `E1-performance-counts-and-the-stress-preset.md` - the frozen panel, focus, reduced-motion, counter and clock contracts kept by this phase.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C2r-controller-app-state-and-paused-transition.md` - the controller contract whose shape plan-e adopts.
- `docs/requirements.md` - items 37, 59, 60, 62, 63, 64, 65 and 69 for the kept counters, fixed ticks, reduced-motion pause, accessibility and clean load.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`, `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - the fast gate, browser-load gate, `toy-physics-serve` lock, port 8912, hard invariants and pending reference status.

**Build plan:**
1. `js/app.js` - replace the current counter and Pause wiring with the shared controller shape:
   - Change line 1 to `// HUD counters, tool, Pause and Reset button wiring and the app controller setters.` (tool wiring is present as an empty loop; camera wiring is not on this branch).
   - Update the `mountApp` doc comment to state that mounting returns the app controller; `update(world, stepMs, fpsRate)` writes the six counter values; `setPaused(paused)` normalizes the value with `Boolean(paused)`, writes the Pause button label `Play` or `Pause` and `aria-pressed`, then calls `hooks.onTogglePause(nextPaused)`; `setSelectedTool(tool)` writes `aria-pressed` on each tool button true only for the button whose `data-tool` matches `tool`; and mount computes `initialPaused` from `document.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches` and calls `setPaused(initialPaused)` once.
   - Keep the six counter element lookups (`tick`, `step`, `fps`, `bodies`, `particles`, `constraints`) and `pauseButton`, `resetButton`.
   - Collect `const toolButtons = [...document.querySelectorAll('[data-group="tools"] button')];` - empty on this branch, no-op until merge. Do not collect or wire camera buttons.
   - Remove `let paused` and `applyPaused`. Define `function setPaused(paused)` with `const nextPaused = Boolean(paused);`, writing `pauseButton.textContent = nextPaused ? "Play" : "Pause"`, `pauseButton.setAttribute("aria-pressed", String(nextPaused))`, then `hooks.onTogglePause(nextPaused);`.
   - Define `function setSelectedTool(tool)` looping over `toolButtons` and setting `toolButton.setAttribute("aria-pressed", String(toolButton.dataset.tool === tool))`.
   - Add the tool click loop over `toolButtons`: on click, derive `const pressed = toolButton.getAttribute("aria-pressed") === "true";` and call `hooks.onSelectTool(pressed ? null : toolButton.dataset.tool);`. The loop attaches no listener on this branch because `toolButtons` is empty, so `hooks.onSelectTool` is not called and `js/main.js` needs no `onSelectTool` hook.
   - Keep the Pause click as the aria-derived toggle: `const paused = pauseButton.getAttribute("aria-pressed") === "true"; setPaused(!paused);`. Keep Reset click calling `hooks.onReset();`.
   - At mount, call `setSelectedTool(null);` once (no-op with no tool buttons; keeps C2r's initial tool DOM sync at merge), then compute `const initialPaused = document.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches;` and call `setPaused(initialPaused);` once. That one `setPaused` call is the only `hooks.onTogglePause` notification during mount; under normal motion it is `setPaused(false)`. No other `onTogglePause` call exists during mount.
   - Define `function update(world, stepMs, fpsRate)` writing `tick` (`String(world.tick)`), `step` (`stepMs.toFixed(2)`), `fps` (`String(Math.round(fpsRate))`), `bodies`, `particles` and `constraints` as the E1 contract specifies.
   - Return `{ update, setPaused, setSelectedTool }` and no bare update function.
2. `js/main.js` - change `const update = mountApp(document, { onReset() {...}, onTogglePause(nextPaused) { paused = nextPaused; } });` to `const controller = mountApp(document, { onReset() {...}, onTogglePause(nextPaused) { paused = nextPaused; } });`. Change the frame call `update(world, stepStats.stepMs, fps);` to `controller.update(world, stepStats.stepMs, fps);`. Keep the hooks object with only `onReset` and `onTogglePause`, `paused` assigned only in `onTogglePause`, and the E1 clock, step statistics, frame-rate sampling, canvas sizing, draw call and `queueFrame` unchanged.
3. Do not edit `index.html`, `style.css`, `check.mjs`, `js/clock.js`, `js/world.js`, `js/render.js`, `js/events.js`, `serve.py`, `README.md` or `docs/requirements.md`.
4. `docs/` - no page creates, updates or deletes. `docs/requirements.md` already states the kept counter, timing, pause and accessibility behavior; `README.md` belongs to E3 and item 68 is checked after the final merge.

**Callers / wiring to update:**
- `js/main.js` - sole caller of `mountApp`: captures `const controller` instead of `const update` and calls `controller.update(world, stepStats.stepMs, fps)` each frame. Its `hooks` object provides `onReset` and `onTogglePause`; `paused` remains assigned only in `onTogglePause`.
- `js/app.js` - `setPaused` is called by mount once with `initialPaused` and by the Pause click with `!pressed`; both reach `hooks.onTogglePause`. `setSelectedTool` is called by mount once with `null` and loops over the empty `[data-group="tools"] button` list. The tool click loop iterates the same empty list, so `hooks.onSelectTool` is never invoked on this branch; plan-c's re-detailed C2 and release merge supply tool buttons and the hook.
- `index.html` - unchanged; `[data-group="tools"] button` matches no element, so tool wiring is a no-op until merge. Existing ids `counter-*`, `pause-button`, `reset-button` and `scene` are unchanged.
- `check.mjs` - does not import `js/app.js`; its control accessible-name scan over unchanged `index.html` and E1 assertions keep passing.
- `js/app.js` is shared with plan-c at merge; this phase adds no camera button loop, no camera hook, no plan-d scenarios wiring and no tool state in `js/main.js`.

**Config / schema / migrations:**
- None. No new world fields, settings, keys or files. Controller state stays in `js/main.js`; `js/app.js` holds no state variable.
- Retained records and their named consumer/owner: none. Counter writes only update DOM text, and paused is runtime state in `js/main.js`.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: controller returns `{ update, setPaused, setSelectedTool }`, shared pause and tool setters and wiring, mount reduced-motion `setPaused(initialPaused)` call, header and doc comment.
- `js/main.js` - changed: `const controller = mountApp(...)` and `controller.update(world, stepStats.stepMs, fps)` call.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Keep one paused transition path: `setPaused` is the only writer of the Pause label and `aria-pressed`, and `hooks.onTogglePause` is the only paused-change notification, including the one mount call `setPaused(initialPaused)`. `js/app.js` holds no `paused` or `selectedTool` variable; `js/main.js` assigns `paused` only in `hooks.onTogglePause`. Add no second paused flag, DOM sync or media-query listener.
- `setSelectedTool` is the only writer of tool button `aria-pressed`, true only for `data-tool === tool`; mount calls it with `null` once. Do not add `selectedTool` state to `js/main.js` or an `onSelectTool` hook on this branch; the tool loop is empty here.
- Keep `update(world, stepMs, fpsRate)` writing all six counters with step in milliseconds to two decimals and rounded fps. Do not drop or rename step/fps or move clock state.
- Do not add plan-c's tool or camera controls, `js/camera.js`, `[data-group="camera"] button` wiring, `onCameraAction`, pointer tools, `js/interaction.js` or `js/events.js` changes, `touch-action`, or any HTML or CSS change.
- Do not edit `index.html`, `style.css`, `check.mjs`, `js/clock.js`, `js/world.js`, `js/render.js`, `js/events.js`, `serve.py`, `README.md` or `docs/requirements.md`. Do not add test functions (REPO-RULES §3a); no check asserts a duration or frame rate.
- Preserve reduced-motion behavior through the one path: mount reads `document.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches` and calls `setPaused(initialPaused)` once; normal motion is `setPaused(false)`. Keep Pause aria-derived toggling and Reset wiring.
- No build step, backend, dependency, external asset or absolute path. Keep module headers and doc comments accurate and never name a plan or a phase in permanent files.

**Tests:**
- New/changed/deleted: none. `check.mjs` stays unchanged; this phase adds zero test functions and deletes none (REPO-RULES §3a). The controller mount call and browser behavior are proved by source inspection and the browser-load gate.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file (including `js/app.js` and `js/main.js`), `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/app.js` and `js/main.js` change. Serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock with the server PID captured, check desktop width and phone width, confirm zero console errors and moving counters, save and inspect screenshots, stop only the server started for this check, confirm the port no longer listens and release the lock.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- 1. Run the fast gate: `node check.mjs` prints `ok` and exits 0; every `node --check` invocation and `python3 -m py_compile serve.py` exits 0; `git diff --check` exits 0. Re-read `js/app.js` and confirm `mountApp` returns `{ update, setPaused, setSelectedTool }`, holds no `paused` or `selectedTool` variable, calls `setPaused(initialPaused)` once at mount, and that `js/main.js` uses `const controller` and calls `controller.update(world, stepStats.stepMs, fps)`.
- 2. Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port 8912` capturing the server PID, and run the browser checks on the opening page at 960 by 540 and at 390 by 844 with zero console errors. Confirm tick, step, fps, bodies, particles and constraints counters are present and tick, step and fps advance. Click Pause and confirm the button reads `Play` with `aria-pressed="true"` and the tick stops; click it again and confirm it reads `Pause` with `aria-pressed="false"` and the tick advances. Click Pause again so the tick stops, click Reset, and confirm the tick reads `0` while paused; click Pause again and confirm it reads `Pause` with `aria-pressed="false"` and the tick advances. Save and inspect a screenshot at each width.
- 3. With `prefers-reduced-motion: reduce` emulated at 390 by 844, load the page and confirm Pause starts with text `Play`, `aria-pressed="true"` and tick 0; activate Pause and confirm it resumes with text `Pause`, `aria-pressed="false"` and an advancing tick.
- 4. Stop only the server started for this check with its captured PID, confirm the port no longer listens, and release the `toy-physics-serve` lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `mountApp(document, hooks)` returns `{ update, setPaused, setSelectedTool }` and no bare update function; `update(world, stepMs, fpsRate)` writes the six counters; `setPaused` normalizes with `Boolean`, is the only writer of the Pause label and `aria-pressed`, and calls `hooks.onTogglePause`; `setSelectedTool` writes tool button `aria-pressed` true only for matching `data-tool`.
- [ ] Pause click toggles through the aria-derived `setPaused(!pressed)`; mount computes reduced motion and calls `setPaused(initialPaused)` once, the only `hooks.onTogglePause` notification during mount, `setPaused(false)` under normal motion; `js/app.js` holds no `paused` or `selectedTool` variable.
- [ ] `js/main.js` captures the controller and calls `controller.update(world, stepStats.stepMs, fps)`; `paused` is assigned only in `hooks.onTogglePause`; E1 clock, catch-up cap and frame-rate sampling are unchanged.
- [ ] No HTML, CSS, `check.mjs` or docs change; no plan-c tool/camera controls, `js/camera.js`, camera wiring or `touch-action`; the tool loop is empty and a no-op on this branch.
- [ ] Test budget respected (REPO-RULES §3a): zero test functions added, zero deleted.
- [ ] Fast phase gate and the browser-load conditional gate pass; the server was stopped with its captured PID and the `toy-physics-serve` lock was released. No slow gate.
- [ ] No docs page is stale or names a plan; no permanent comment names a plan or a phase.
- [ ] Safety commit on branch `plan-e` and a revision-bound verification receipt exist.
- [ ] On passing evidence: compress this file into `phases/done/E4r-controller-shape-resolution.md` (frozen contract only) and flip the `full-plan.md` E4r status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote E5 and re-detail it from current code before E5 implementation.

**Exit:** `js/app.js` and `js/main.js` on plan-e's branch expose and consume the shared app controller shape with six counters, one paused transition path and the single mount reduced-motion `setPaused(initialPaused)` call, while E1/E2/E4 behavior, HTML, CSS and `check.mjs` stay unchanged and no plan-c controls are added; the branch head is ready for the release merge.
