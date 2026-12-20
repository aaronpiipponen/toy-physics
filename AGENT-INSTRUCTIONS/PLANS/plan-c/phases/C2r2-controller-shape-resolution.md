## Phase C2r2 - Controller shape resolution

**Status:** active.
**Depends on:** C2r (done).
**Scope:** amend C2r's controller on plan-c's branch per the shared design in `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md`: `mountApp` calls `setPaused(false)` once at mount so mount makes one `hooks.onTogglePause(false)` notification. Keep C2r's controller shape `{ update, setPaused, setSelectedTool }`, `update(world)` writing the four counters, the `[data-group="tools"] button` click loop, the aria-derived Pause toggle through `setPaused`, the mount `setSelectedTool(null)` call, and `js/main.js` owning `paused` and `selectedTool` with its own frame accumulator. Adds no reduced-motion logic, no `js/clock.js`, no step or fps counters and no plan-e clock changes. No HTML, CSS, `check.mjs` or camera wiring changes; camera button wiring lands in re-detailed C2. Freezes the merge-target contract for re-detailed C2.
**Gate level:** standard - one controller mount-call change in `js/app.js` on a shared runtime path, with no config, migration, durable state or security seam. The fast gate and browser-load conditional gate prove the paused transition and preserved C1/C2r behavior.

**Simplicity statement:** this resolution adds one `setPaused(false)` call at mount in `js/app.js` and updates its doc comment to describe the mount call and the one `onTogglePause` notification. It deletes nothing and adds no state, no reduced-motion branch, no clock or step/fps code, no camera wiring, no tools, no new hook and no test. C2r's single paused transition path and single tool DOM sync remain. Reduced motion, step/fps counters and plan-e's clock belong to plan-e's branch and the release merge; camera controls belong to re-detailed C2. Anything else in C2 or C3 stays out.

**Current state (verified):**
- `js/app.js` - line 1 reads `// HUD counters, tool, Pause and Reset button wiring and the app controller setters.`. `mountApp(document, hooks)` reads `counter-tick`, `counter-bodies`, `counter-particles`, `counter-constraints`, `pause-button`, `reset-button` and `const toolButtons = [...document.querySelectorAll('[data-group="tools"] button')]`. Local `setPaused(paused)` normalizes with `Boolean(paused)`, writes `pauseButton.textContent` `Play` or `Pause` and `aria-pressed` to `String(nextPaused)`, then calls `hooks.onTogglePause(nextPaused)`. Local `setSelectedTool(tool)` sets `aria-pressed` on each tool button to `String(toolButton.dataset.tool === tool)`. The tool click loop derives `pressed` from `aria-pressed` and calls `hooks.onSelectTool(pressed ? null : toolButton.dataset.tool)`. The Pause click derives `paused` from `aria-pressed` and calls `setPaused(!paused)`. The Reset click calls `hooks.onReset()`. Mount calls `setSelectedTool(null)` once and currently makes no `hooks.onTogglePause` call during mount. `update(world)` writes the four counters (tick, bodies, particles, constraints); mount returns `{ update, setPaused, setSelectedTool }`.
- `js/main.js` - imports `createWorld`, `stepWorld`, `FIXED_DT`, `SEED`, `drawWorld`, `mountApp` and `createPointerDrag`. Holds `paused = false`, `selectedTool = null`, `drag = createPointerDrag(canvas, () => world)` and `controller = mountApp(document, hooks)` with `onReset` (sizes canvas, rebuilds world), `onTogglePause(nextPaused)` (assigns `paused`), and `onSelectTool(tool)` (assigns `selectedTool`, calls `drag.setActive(selectedTool === "drag")` and `controller.setSelectedTool(selectedTool)`). The resize listener updates canvas size and world width/height. `frame()` uses its own `accumulator` with `FIXED_DT` and a five-tick cap, draws `drawWorld(ctx, world, canvas.width, canvas.height)` and calls `controller.update(world)`. Hooks stay `onReset`, `onTogglePause` and `onSelectTool`; Reset keeps `paused` and `selectedTool` unchanged.
- `js/interaction.js` - `outlineContains`, `nearestGrabbable` and `createPointerDrag(canvas, getWorld)` returning `{ setActive(active) }` per C1's frozen contract.
- `index.html` - `header.hud` holds `section.readout` with four counters (`counter-tick`, `counter-bodies`, `counter-particles`, `counter-constraints`) and groups `tools` (Drag button `data-tool="drag"`, `aria-pressed="false"`), `toggles` (Pause button `aria-pressed="false"`), `scenarios` (Reset button) and empty `camera`. No panel wrapper or group label spans exist on this branch.
- `style.css` - the starting `header.hud` layout, `.readout`/`.panel-group` as `display: contents`, `button` and focus-visible rules; `#scene` has no `touch-action`.
- `check.mjs` - C1 headless checks over opening state, ids, outlines, pointer lookup, drag events, rejected events and kind/material colors; it does not import `js/app.js` or test controller wiring.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C2r-controller-app-state-and-paused-transition.md` - C2r contract; this phase amends its clause "makes no `onTogglePause` call during mount" to one `hooks.onTogglePause(false)` call during mount.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md` - target controller shape, hooks, branch ownership, and what plan-c may rely on.
- Plan status: `C2` is planned with its phase file cleared; C2 is re-detailed from current code after this resolution.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md` - exact shared controller shape, hooks, mount call, branch boundaries and what plan-c may rely on.
- `js/app.js`, `js/main.js`, `index.html`, `style.css`, `js/interaction.js`, `check.mjs` - current controller, frame loop, panel markup, styles and checks listed above.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C2r-controller-app-state-and-paused-transition.md` and `C1-canvas-presentation-and-drag-interaction.md` - the frozen controller, pointer, event and render contracts this phase keeps.
- `docs/requirements.md` - items 31 to 35 and 42 for tools, camera, control state and recorded events; item 38's panel presentation belongs to the polish plan at merge.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`, `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate, browser-load gate, `toy-physics-serve` lock, port 8912, hard invariants and pending reference status.

**Build plan:**
1. `js/app.js`, `mountApp` - immediately after `setSelectedTool(null);` and before `function update(world)`, add `setPaused(false);`. That is the only added call on this branch: it writes Pause button text `Pause` and `aria-pressed="false"`, then calls `hooks.onTogglePause(false)` once during mount, which assigns `paused = false` in `js/main.js`. Keep every other listener, setter, update body (four counters), return shape and header line unchanged.
2. `js/app.js`, `mountApp` doc comment - extend the existing sentence for `setSelectedTool(tool)` with one sentence stating that mount calls `setSelectedTool(null)` once and calls `setPaused(false)` once, so mounting makes one `hooks.onTogglePause(false)` notification. State the normal-motion `false` call only; do not describe a reduced-motion branch on this branch.
3. Do not edit `js/main.js` (its `hooks.onTogglePause` already handles the mount call and assigns `paused`, and it owns the four-counter `controller.update(world)` and its own frame accumulator). Do not edit `index.html`, `style.css`, `check.mjs`, `js/interaction.js`, `js/events.js`, `js/render.js`, `js/world.js`, `js/bodies.js`, `js/cloth.js`, `js/vec2.js`, `js/rng.js`, `serve.py`, `README.md` or `docs/requirements.md`.
4. `docs/` - no page creates, updates or deletes. `docs/interaction.md` is written in C3, and the permanent docs already describe the behavior this phase preserves; no doc mentions a plan or phase.

**Callers / wiring to update:**
- `js/main.js` - sole caller of `mountApp`: its existing `hooks.onTogglePause(nextPaused)` now receives one `false` call during mount and assigns `paused = false`; no source change. `paused` stays assigned only in `onTogglePause`, `selectedTool` only in `onSelectTool`, and `controller.update(world)` stays called once per frame.
- `js/app.js` - `setPaused` is called once at mount with `false` and by the Pause click with the aria-derived `!paused`; both call `hooks.onTogglePause`. `setSelectedTool` stays called once at mount with `null` and by `onSelectTool`. No new hook name exists.
- `index.html`, `style.css`, `check.mjs` - unchanged; existing `[data-group="tools"] button` loop still covers Drag and the Pause and Reset buttons keep their ids and attributes.
- `js/app.js` is shared with plan-e and plan-d at release merge; this phase adds no camera button loop or `hooks.onCameraAction` (re-detailed C2 owns those), no tool/camera buttons, no readout, panel wrapper or group label spans, and no control-specific style.

**Config / schema / migrations:**
- None. No new world fields or settings; `paused` and `selectedTool` remain runtime state in `js/main.js`.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: mount calls `setPaused(false)` once; doc comment states the mount call and the single `onTogglePause` notification.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Keep one paused transition path: `setPaused` is the only writer of the Pause label and `aria-pressed`, and `hooks.onTogglePause` is the only paused-change notification, including exactly one mount call `setPaused(false)`. Pause clicks stay aria-derived `setPaused(!paused)`. `js/app.js` holds no `paused` or `selectedTool` variable; `js/main.js` assigns `paused` only in `hooks.onTogglePause` and `selectedTool` only in `hooks.onSelectTool`. Add no second paused flag, DOM sync, media-query listener or reduced-motion branch.
- `setSelectedTool` is the only writer of tool button `aria-pressed`, true only for matching `data-tool`; keep the mount `setSelectedTool(null)` call and the aria-derived tool click loop through `hooks.onSelectTool`. New `data-tool` buttons need no logic change at merge.
- Keep `update(world)` writing the four counters tick, bodies, particles and constraints; keep `js/main.js`'s own `FIXED_DT` accumulator. Do not add `js/clock.js`, step/fps counters, plan-e's rolling step mean or frame-rate sampling.
- Do not add camera buttons, a camera button loop or `hooks.onCameraAction`, `js/camera.js`, any tools add/cloth/erase control or event case, `touch-action`, or any HTML, CSS or `check.mjs` change. Camera and tool work belongs to re-detailed C2.
- Do not touch the readout, panel wrapper or group label spans, and add no control-specific style; panel presentation belongs to the polish plan at merge.
- No new test functions (REPO-RULES §3a); `check.mjs` stays unchanged. No docs page change. Keep module headers and doc comments accurate and never name a plan or phase in permanent files.
- No build step, backend, dependency, external asset or absolute path. Every asset path stays relative.

**Tests:**
- New/changed/deleted: none. `check.mjs` stays unchanged; this phase adds zero test functions and deletes none (REPO-RULES §3a). The mount call and preserved behavior are proved by source inspection and the browser-load gate.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file (including `js/app.js` and `js/main.js`), `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/app.js` changes. Serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock with the server PID captured, check desktop width and phone width, confirm zero console errors and moving counters, save and inspect screenshots, stop only the server started for this check, confirm the port no longer listens and release the lock.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- 1. Run the fast gate: `node check.mjs` prints `ok` and exits 0; every `node --check` invocation and `python3 -m py_compile serve.py` exits 0; `git diff --check` exits 0. Re-read `js/app.js` and confirm mount calls `setSelectedTool(null)` once and `setPaused(false)` once, the controller still returns `{ update, setPaused, setSelectedTool }`, and no reduced-motion or clock/step/fps code exists on this branch.
- 2. Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port 8912` capturing the server PID, and run the browser checks on the opening page at 1280 by 800 and at 390 by 844 with zero console errors. Confirm the tick counter advances and the bodies, particles and constraints counters show values. Click Pause and confirm the button reads `Play` with `aria-pressed="true"` and the tick stops; click it again and confirm it reads `Pause` with `aria-pressed="false"` and the tick advances. Click Drag and confirm `aria-pressed="true"` and that dragging a circle pulls it toward the pointer with the grab mark shown then cleared; click Drag again and confirm `aria-pressed="false"`. Click Pause so the tick stops, click Reset, and confirm the tick reads `0` while paused; click Pause again and confirm the tick advances. Save and inspect a screenshot at each width.
- 3. Stop only the server started for this check with its captured PID, confirm the port no longer listens, and release the `toy-physics-serve` lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `mountApp(document, hooks)` returns `{ update, setPaused, setSelectedTool }`; `update(world)` writes the four counters; `setPaused(paused)` normalizes with `Boolean`, is the only writer of the Pause label and `aria-pressed`, and calls `hooks.onTogglePause`; `setSelectedTool(tool)` writes tool button `aria-pressed` true only for matching `data-tool`.
- [ ] Mount calls `setSelectedTool(null)` once and `setPaused(false)` once, so mounting makes one `hooks.onTogglePause(false)` notification; Pause clicks toggle through the aria-derived `setPaused(!paused)`; `js/app.js` holds no `paused` or `selectedTool` variable.
- [ ] `js/main.js` is unchanged and keeps its ownership of `paused` and `selectedTool`, its hooks, own frame accumulator and `controller.update(world)` per frame; C1 Drag and pointer drag still work.
- [ ] No HTML, CSS, `check.mjs` or docs change; no plan-e clock, step/fps counters or reduced-motion logic; no camera wiring or buttons, `js/camera.js`, `touch-action`, control-specific style or readout/panel edits.
- [ ] Test budget respected (REPO-RULES §3a): zero test functions added, zero deleted.
- [ ] Fast phase gate and the browser-load conditional gate pass; the server was stopped with its captured PID and the `toy-physics-serve` lock was released. No slow gate.
- [ ] No docs page is stale or names a plan; no permanent comment names a plan or a phase.
- [ ] Safety commit on branch `plan-c` and a revision-bound verification receipt exist.
- [ ] On passing evidence: compress this file into `phases/done/C2r2-controller-shape-resolution.md` (frozen contract only, including the amended mount `setPaused(false)` clause and the merge-target contract for C2) and flip the `full-plan.md` C2r2 status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote C2 and re-detail it from current code against the shared design, including camera button wiring and the merge-target contract.

**Exit:** `mountApp` on plan-c's branch calls `setPaused(false)` once at mount, the single paused transition path and tool DOM sync still hold, the four-counter `update(world)` and frame accumulator are unchanged, and the merge-target controller contract is frozen for re-detailed C2.
