## Phase E4r - Controller shape resolution

**Status:** done.
**Depends on:** E4 (done), E1 and E2 (done).
**Gate level:** standard.

**Contract:**
- `js/app.js`, `mountApp(document, hooks)`: returns `{ update, setPaused, setSelectedTool }` and no bare update function. `update(world, stepMs, fpsRate)` writes the six counters: tick, step in milliseconds to two decimals, rounded fps, bodies, particles and constraints. `setPaused(paused)` normalizes with `Boolean`, writes the Pause label `Play` or `Pause` and `aria-pressed`, then calls `hooks.onTogglePause(nextPaused)`. `setSelectedTool(tool)` writes `aria-pressed` on every button in `[data-group="tools"] button`, true only for the button whose `data-tool` matches `tool`. The tool click loop derives `pressed` from `aria-pressed` and calls `hooks.onSelectTool(pressed ? null : toolButton.dataset.tool)`. The Pause click derives `paused` from `aria-pressed` and calls `setPaused(!paused)`. Reset calls `hooks.onReset()`. Mount calls `setSelectedTool(null)` once, computes `initialPaused` from `document.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches`, and calls `setPaused(initialPaused)` once, the only `hooks.onTogglePause` call during mount. `js/app.js` holds no `paused` or `selectedTool` variable. Line 1 header reads `// HUD counters, tool, Pause and Reset button wiring and the app controller setters.` The doc comment states the controller setters and mount calls.
- `js/main.js`: captures `const controller = mountApp(document, { onReset, onTogglePause })` with only those two hooks, calls `controller.update(world, stepStats.stepMs, fps)` once per frame, and assigns `paused` only in `hooks.onTogglePause`. The E1 clock, catch-up cap, step statistics, frame-rate sampling, canvas sizing, draw call and `queueFrame` fallback are unchanged.
- The tool button list is empty on this branch, so the tool click loop attaches no listener, `hooks.onSelectTool` is never invoked, and `js/main.js` adds no `onSelectTool` state. Plan-c's tool and camera controls and hooks arrive at the release merge per `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md`.
- No HTML, CSS, `check.mjs`, clock, world, render, events, server or docs change. No test function added or deleted. No camera wiring, `js/camera.js`, pointer tools or `touch-action`.

**Invariants kept:**
- One paused transition path: `setPaused` is the only writer of the Pause label and `aria-pressed`, and `hooks.onTogglePause` is the only paused-change notification, including the one mount call.
- `setSelectedTool` is the only writer of tool button `aria-pressed`; mount calls it with `null` once.
- Presentation by selector only; E1 fixed ticks, E2 accessible names and reduced-motion pause, E4 panel grouping and visible control states hold.
- No build step, backend, dependency, external asset or absolute path. No permanent comment names a plan or a phase.

**Recorded run and gates:**
- Receipt revision `4c4c226..d5121c7` (head `d5121c7`). `node check.mjs` printed `ok` and exited 0. `node --check` exited 0 for each `js/` file. `python3 -m py_compile serve.py` and `git diff --check` exited 0. Browser load on 127.0.0.1:8912 under the `toy-physics-serve` lock at 960 by 540, 390 by 844 and reduced motion at 390 by 844 had zero console errors, six counters present with tick, step and fps advancing, Pause toggling `Play`/`aria-pressed="true"` and freezing the tick then resuming through `Pause`/`aria-pressed="false"`, Reset while paused reading tick 0, and reduced motion starting with `Play`, `aria-pressed="true"` and tick 0. Screenshots at both widths were saved and inspected. The server stopped with its captured PID, the port no longer listened and the lock was released. Not run: agent generation (no agent model or generator files changed), slow gate (none required).

**Guarantees later phases rely on:**
- `js/app.js` exposes `{ update, setPaused, setSelectedTool }` with one paused path and the six-counter `update(world, stepMs, fpsRate)`, and `js/main.js` consumes it through `controller.update(world, stepStats.stepMs, fps)`.
- The controller wiring needs no JavaScript change for presentation work; E4 panel markup, stylesheet selectors and `check.mjs` stay as E4 left them.
- After the release merge, plan-c's `data-tool` buttons and `onSelectTool`/camera hooks attach to the same empty loop and controller shape without a plan-e change.
