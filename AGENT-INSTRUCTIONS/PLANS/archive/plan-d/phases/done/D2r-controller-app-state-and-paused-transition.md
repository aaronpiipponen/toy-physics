## Phase D2r - Controller app state and paused transition

**Status:** done.
**Depends on:** D1 (frozen preset select, preset list and rebuild contract in `D1-seeded-presets-and-exact-reset.md`), and the shared controller design in `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-d-D2.md`.
**Gate level:** standard.

**Contract:**
- `mountApp(document, hooks)` in `js/app.js` returns the controller object `{ update, setPaused }`. `update(world)` writes the four HUD counters from the world. `setPaused(paused)` computes the boolean state, sets the Pause button label (`Pause` or `Play`) and its `aria-pressed` attribute, then calls `hooks.onTogglePause(nextPaused)`. Mounting makes no paused hook call.
- The Pause button click derives the current state from `aria-pressed === "true"` and calls `setPaused(!paused)`. It writes no DOM state itself. `js/app.js` holds no paused variable.
- `js/main.js` owns `world`, `selectedPreset` and `paused`; it assigns `paused` only inside `hooks.onTogglePause(nextPaused)`. `frame()` calls `controller.update(world)`. The controller exposes `setPaused` for an external paused change such as D2's load path.
- The D1 contract holds: `PRESETS` keeps its six entries and panel order, `#preset-select` carries the preset name, Reset, preset change and initial load share the one `rebuild()` path, an unknown preset name throws, and rebuilds clear the accumulator and keep the paused state. A paused or preset rebuild leaves the Pause button and `paused` unchanged.
- No save, load, export, import, replay, stats, tools, camera, pointer drag, toggle or keyboard behavior is added, and `index.html`, `style.css`, `check.mjs`, `js/scenarios.js` and `js/world.js` are unchanged.

**Invariants kept:**
- One paused transition path with no second flag or DOM sync. No build step, backend, dependency, external asset or absolute path was added. Permanent comments name no plan or phase. `js/app.js` and `index.html` remain shared with the interaction plan.

**Recorded run and gates:**
- Receipt revision `4d34bdc..674f8bd`. Fast gate passed: `node check.mjs` printed `ok`, `node --check` passed for each `js/` file, `python3 -m py_compile serve.py` and `git diff --check` passed. Browser-load gate passed on the local server at desktop 1280x800 and phone 390x844 with zero console errors: the opening preset ran, Pause and Play toggled labels and `aria-pressed` and stopped and resumed ticks, the preset select rebuilt a preset at tick 0, Reset rebuilt the selected preset at tick 0, and paused state survived preset selection and Reset. Screenshots were inspected. The `toy-physics-serve` lock, own server PID and port were released cleanly. Not run: slow gate (none declared). Fresh review pass 1 on `4d34bdc..674f8bd` returned no real finding. No test function added or deleted.

**Guarantees later phases rely on:**
- `mountApp(document, hooks)` returns the controller with `update(world)` and `setPaused(paused)`, and `hooks` keeps `onReset()`, `onSelectPreset(name)` and `onTogglePause(paused)`.
- `setPaused(paused)` is the single paused transition path that updates the Pause button label and `aria-pressed` and notifies `hooks.onTogglePause(nextPaused)`. A load restores the saved paused or playing state through `controller.setPaused(saved.paused)`.
- `js/main.js` owns `paused`, `selectedPreset` and the single `rebuild()` path.
