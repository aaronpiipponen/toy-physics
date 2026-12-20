## Phase D2r - Shared app controls contract

**Status:** active.
**Depends on:** D1 (seeded presets and exact reset).
**Scope:** adopt the shared `mountApp` controls contract only: `js/app.js` returns `{ update, setPaused }` with the combined module header and a `setPaused(nextPaused)` that syncs the internal paused flag, the Pause/Play text and the Pause button's `aria-pressed` without calling `hooks.onTogglePause`, and `js/main.js` calls `controls.update(world)` on that returned object. No other behavior, control, feature, test or documentation change.
**Gate level:** standard - changes the shared app-state contract and `js/main.js` wiring with no durable state, config or security seam; targeted headless checks, the fast gate and the browser load gate at desktop and phone widths bound the risk.
**Simplicity statement:** this phase changes only the shape `mountApp` returns and how `js/main.js` calls its counter updater. It does not handle save, load, export, import, scenario controls, tool or camera controls, or any paused-state restore path; `controls.setPaused` is returned for the later D2 load/import path and is not called from `js/main.js` here. No legacy return shape or wrapper is kept.

**Current state (verified):**
- `js/app.js` - header `// HUD counters and Pause, Reset and preset selection wiring. An on toggle or a selected tool carries aria-pressed="true".`; `mountApp(document, hooks)` reads `#counter-tick`, `#counter-bodies`, `#counter-particles`, `#counter-constraints`, `#pause-button`, `#reset-button` and `#preset-select`, keeps a local `let paused = false`, wires Pause click to toggle `paused`, set the button text to `"Play"` or `"Pause"`, set `aria-pressed` to `String(paused)` and call `hooks.onTogglePause(paused)`, wires Reset click to `hooks.onReset()` and preset `change` to `hooks.onPresetChange(presetSelect.value)`, and returns a single `update(world)` function writing the four counters from `world.tick`, `world.bodies.length`, `world.particles.length` and `world.constraints.length`.
- `js/main.js` - calls `const update = mountApp(document, { onReset() { sizeCanvas(); world = buildPreset(selectedPreset); }, onTogglePause(nextPaused) { paused = nextPaused; }, onPresetChange(name) { selectedPreset = name; sizeCanvas(); world = buildPreset(selectedPreset); } })` and calls `update(world)` in `frame()`. The local `paused` flag, `selectedPreset`, `buildPreset(name)`, `sizeCanvas()`, resize listener and frame queue are otherwise unchanged.
- `index.html` - `scenarios` group holds `#preset-select` and `#reset-button`; `toggles` holds `#pause-button`; `tools` and `camera` are empty. No change is needed.
- `check.mjs` - single script covering world determinism, outlines, grab, events and presets; it does not import `js/app.js` (which needs a DOM) and needs no change.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-d-D2+plan-c-C2.md` - the target `js/app.js` header and hooks shape, `mountApp` return `{ update, setPaused }`, and `controls.update(world)` caller shape.
- `js/app.js` - current `mountApp(document, hooks)` body, paused flag, Pause/Reset/preset listeners and returned `update(world)`.
- `js/main.js` - `const update = mountApp(document, hooks)`, hooks object and the `update(world)` call in `frame()`.
- `index.html` - current panel groups and control ids that `mountApp` reads.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast and browser-load gates and the server port.

**Build plan:**
1. `js/app.js`, module header and `mountApp` - change the module header to exactly `// HUD counters and control panel wiring. An on toggle or a selected tool carries aria-pressed="true".` Update the `mountApp` doc comment to say it returns the counter update and paused-state setters. Keep `mountApp(document, hooks)`, the hooks shape `{ onReset(), onTogglePause(paused), onPresetChange(name) }`, all existing listeners and `update(world)` behavior unchanged.
   - Add `setPaused(nextPaused)` beside `update(world)`. It assigns the existing local `paused` variable to `nextPaused`, sets `pauseButton.textContent` to `nextPaused ? "Play" : "Pause"`, and sets `pauseButton.setAttribute("aria-pressed", String(nextPaused))`. It returns nothing and never calls `hooks.onTogglePause`.
   - The Pause click handler keeps toggling the same local `paused` variable, writing the same text and `aria-pressed` state, and calling `hooks.onTogglePause(paused)`. `onTogglePause` still fires only on Pause button clicks.
   - Return `{ update, setPaused }` instead of the bare `update` function. Keep the existing `update(world)` function writing the four counters.
2. `js/main.js` - replace `const update = mountApp(document, { ... });` with `const controls = mountApp(document, { ... });`, keeping the hooks object unchanged. In `frame()`, call `controls.update(world)` instead of `update(world)`. Do not call `controls.setPaused` on this branch yet; no load or import path exists before D2. Leave `paused`, `onTogglePause`, `onReset`, `onPresetChange`, `selectedPreset`, `buildPreset`, `sizeCanvas`, the resize listener and `queueFrame` unchanged.
3. `check.mjs` - no change: zero new or changed test functions.
4. Docs: none. The user-visible behavior and `docs/requirements.md` are unchanged.

**Callers / wiring to update:**
- `js/main.js:26-39` (`mountApp` caller) - store the returned object in `controls` and keep the three existing hooks.
- `js/main.js:66` (`frame`) - call `controls.update(world)`.
- No other caller of `mountApp` exists in the repository; `check.mjs` does not import `js/app.js`.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: combined module header; `mountApp` returns `{ update, setPaused }`; `setPaused` syncs paused flag, Pause/Play text and `aria-pressed` without calling `onTogglePause`.
- `js/main.js` - changed: `controls` receives the `mountApp` return object and `frame()` calls `controls.update(world)`.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Adopt only the shared controls contract; do not add save, load, export, import, replay, tool, camera or stats controls, state or hooks, and do not change `index.html`.
- `js/app.js` and `index.html` are shared files; this branch keeps plan-d's D1 preset select and `onPresetChange(name)` contract and changes no element or listener beyond the items in `js/app.js` above.
- `setPaused` must never call `hooks.onTogglePause`; `onTogglePause` fires only on Pause button clicks. Keep one local `paused` flag in `mountApp` shared by the click handler and `setPaused`.
- Do not keep a secondary bare-function return or wrapper for the old `update` return shape; `js/main.js` is the only caller and is updated here.
- No build step, backend, dependency, external asset or absolute path; asset paths stay relative.
- No new test functions (REPO-RULES §3a); do not add DOM test machinery for `mountApp`.
- No `docs/` page changes; permanent comments name no plan or phase and follow the documentation style guide.

**Tests:**
- New/changed/deleted: none. `check.mjs` imports no DOM module and `JS` has no DOM test harness; adapt no existing test and add zero new test functions (REPO-RULES §3a).
- Fast gate: `node check.mjs`, `node --check` on each changed `js/` file (`js/app.js`, `js/main.js`), `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/app.js` and `js/main.js` change. Serve the root on the `AGENT-INSTRUCTIONS/LOCAL/user-test.json` port `8912` under the `toy-physics-serve` lock; confirm counters move, the Pause button, preset select and Reset still work, and zero console errors at desktop width (`1280x800`) and phone width (`390x844`), with a screenshot at each width.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Take the `toy-physics-serve` lock, start `python3 serve.py --port 8912` from the plan-d worktree, and stop only the PID that command started while holding the lock.
- Desktop (`1280x800`): open `http://127.0.0.1:8912/`, confirm the tick counter advances and zero console errors. Confirm the preset select still changes the scenario, Reset still rebuilds it, and Pause still toggles its label between `Pause` and `Play` and `aria-pressed` between `false` and `true` while freezing the tick counter. Take a screenshot and state what it shows.
- Phone (`390x844`): open the page, confirm the counters advance, the Pause button and preset select are operable, and zero console errors; take a screenshot and state what it shows.
- Re-read `js/app.js` and confirm the returned object is `{ update, setPaused }`, the module header matches the combined wording, and `setPaused` updates the paused flag, text and `aria-pressed` without calling `onTogglePause`.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `mountApp(document, hooks)` returns `{ update, setPaused }` with the combined header; `update(world)` keeps writing the four counters.
- [ ] `setPaused(nextPaused)` updates the internal paused flag, the Pause/Play text and the Pause button's `aria-pressed` without calling `onTogglePause`; `onTogglePause` fires only on Pause clicks; the click handler and `setPaused` share the one paused flag.
- [ ] `js/main.js` stores the returned object and calls `controls.update(world)`; no other behavior changes and `controls.setPaused` is not called on this branch.
- [ ] `index.html`, `check.mjs`, `style.css` and `docs/` are unchanged; zero new test functions.
- [ ] Fast phase gate and the browser-load conditional gate pass, with desktop and phone screenshots and zero console errors.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports zero functions added/deleted.
- [ ] Safety commit on branch `plan-d` and a revision-bound verification receipt exist.
- [ ] On passing evidence: compress this file into `phases/done/D2r-shared-app-controls-contract.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next planned phase D2 and detail it from current code for save, load, export and import, which consumes `controls.setPaused`.

**Exit:** `js/app.js` returns `{ update, setPaused }` under the combined header and `js/main.js` drives the counters through `controls.update(world)`, with preset selection, Pause and Reset behaving exactly as before and no feature change.
