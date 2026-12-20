## Phase C2r - Shared app controls contract

**Status:** active.
**Depends on:** C1 (canvas presentation and drag interaction).
**Scope:** adopt the shared `mountApp` controls contract only: `js/app.js` returns `{ update, setPaused }` with the combined module header and a `setPaused(nextPaused)` that syncs the internal paused flag, the Pause/Play text and the Pause button's `aria-pressed` without calling `hooks.onTogglePause`, and `js/main.js` calls `controls.update(world)` on that returned object. Also rewrite the stale `js/app.js` module header (C1 carry-over) to the combined wording. No other behavior, control, feature, test or documentation change.
**Gate level:** standard - changes the shared app-state contract and `js/main.js` wiring with no durable state, config or security seam; targeted headless checks, the fast gate and the browser load gate at desktop and phone widths bound the risk.
**Simplicity statement:** this phase changes only the shape `mountApp` returns and how `js/main.js` calls its counter updater. It does not handle tools, camera, pointer tools, resize fit, draw or any paused-state restore path; `controls.setPaused` is returned for the shared controls contract and is not called from `js/main.js` here; plan-c C2 adds no load or restore path, and the setter's consumer is the release merge with plan-d's load/import path. No legacy return shape or wrapper is kept.

**Current state (verified):**
- `js/app.js` - header `// HUD counters and Pause and Reset button wiring. An on toggle or a selected tool carries aria-pressed="true".` (C1 carry-over: it omits the Drag button wiring); `mountApp(document, hooks)` reads `#counter-tick`, `#counter-bodies`, `#counter-particles`, `#counter-constraints`, `#pause-button`, `#reset-button` and `#drag-button`, keeps a local `let paused = false`, wires Pause click to toggle `paused`, set the button text to `"Play"` or `"Pause"`, set `aria-pressed` to `String(paused)` and call `hooks.onTogglePause(paused)`, wires Reset click to `hooks.onReset()`, wires Drag click to set `aria-pressed="true"` on the drag button, and returns a single `update(world)` function writing the four counters from `world.tick`, `world.bodies.length`, `world.particles.length` and `world.constraints.length`.
- `js/main.js` - calls `const update = mountApp(document, { onReset() { sizeCanvas(); world = createWorld(SEED, canvas.width, canvas.height); }, onTogglePause(nextPaused) { paused = nextPaused; } })`, calls `createPointerDrag(canvas, () => world)`, and calls `update(world)` in `frame()`. The local `paused` flag, `sizeCanvas()`, resize listener and frame queue are otherwise unchanged.
- `index.html` - `tools` group holds `<button id="drag-button" type="button" aria-pressed="true">Drag</button>`; `toggles` holds `#pause-button`; `scenarios` holds `#reset-button`; `camera` is empty. No change is needed.
- `check.mjs` - single script covering world determinism, outlines, grab pull, recorded drag events, grabbable lookup, polygon containment and kind colors; it does not import `js/app.js` (which needs a DOM) and needs no change.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-d-D2+plan-c-C2.md` - the target `js/app.js` header and hooks shape, `mountApp` return `{ update, setPaused }`, and `controls.update(world)` caller shape.
- `js/app.js` - current `mountApp(document, hooks)` body, paused flag, Pause/Reset/Drag listeners and returned `update(world)`.
- `js/main.js` - `const update = mountApp(document, hooks)`, hooks object and the `update(world)` call in `frame()`.
- `index.html` - current panel groups and control ids that `mountApp` reads.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast and browser-load gates and the server port.

**Build plan:**
1. `js/app.js`, module header and `mountApp` - change the module header to exactly `// HUD counters and control panel wiring. An on toggle or a selected tool carries aria-pressed="true".` This resolves the C1 carry-over stale header with no behavior change. Update the `mountApp` doc comment to say it returns the counter update and paused-state setters. Keep `mountApp(document, hooks)`, the hooks shape `{ onReset(), onTogglePause(paused) }`, all existing listeners and `update(world)` behavior unchanged.
   - Add `setPaused(nextPaused)` beside `update(world)`. It assigns the existing local `paused` variable to `nextPaused`, sets `pauseButton.textContent` to `nextPaused ? "Play" : "Pause"`, and sets `pauseButton.setAttribute("aria-pressed", String(nextPaused))`. It returns nothing and never calls `hooks.onTogglePause`.
   - The Pause click handler keeps toggling the same local `paused` variable, writing the same text and `aria-pressed` state, and calling `hooks.onTogglePause(paused)`. `onTogglePause` still fires only on Pause button clicks.
   - Return `{ update, setPaused }` instead of the bare `update` function. Keep the existing `update(world)` function writing the four counters and keep the Drag button click listener setting `aria-pressed="true"`.
2. `js/main.js` - replace `const update = mountApp(document, { ... });` with `const controls = mountApp(document, { ... });`, keeping the hooks object unchanged. In `frame()`, call `controls.update(world)` instead of `update(world)`. Do not call `controls.setPaused` on this branch; no load or restore path exists in plan-c C2, and the setter is consumed at the release merge with plan-d's load/import path. Leave `paused`, `onTogglePause`, `onReset`, `createPointerDrag`, `sizeCanvas`, the resize listener and `queueFrame` unchanged.
3. `check.mjs` - no change: zero new or changed test functions.
4. Docs: none. The user-visible behavior and `docs/requirements.md` are unchanged; `docs/interaction.md` is written in C3.

**Callers / wiring to update:**
- `js/main.js:19-27` (`mountApp` caller) - store the returned object in `controls` and keep the two existing hooks.
- `js/main.js:55` (`frame`) - call `controls.update(world)`.
- No other caller of `mountApp` exists in the repository; `check.mjs` does not import `js/app.js`.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: combined module header (resolves the C1 stale-header carry-over); `mountApp` returns `{ update, setPaused }`; `setPaused` syncs paused flag, Pause/Play text and `aria-pressed` without calling `onTogglePause`; Pause, Reset and Drag wiring unchanged.
- `js/main.js` - changed: `controls` receives the `mountApp` return object and `frame()` calls `controls.update(world)`.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Adopt only the shared controls contract; do not add Add body, Add cloth, Erase, camera or any other tool or control, state or hook, and do not change `index.html`. Those belong to the re-detailed C2 after this resolution lands.
- `js/app.js` and `index.html` are shared files; this branch keeps C1's Drag button selected on click, Pause and Reset wiring, and changes no element or listener beyond the items in `js/app.js` above.
- `setPaused` must never call `hooks.onTogglePause`; `onTogglePause` fires only on Pause button clicks. Keep one local `paused` flag in `mountApp` shared by the click handler and `setPaused`.
- Do not keep a secondary bare-function return or wrapper for the old `update` return shape; `js/main.js` is the only caller and is updated here.
- No build step, backend, dependency, external asset or absolute path; asset paths stay relative.
- No new test functions (REPO-RULES §3a); do not add DOM test machinery for `mountApp`.
- No `docs/` or `style.css` change; permanent comments name no plan or phase and follow the documentation style guide.

**Tests:**
- New/changed/deleted: none. `check.mjs` imports no DOM module and `JS` has no DOM test harness; adapt no existing test and add zero new test functions (REPO-RULES §3a).
- Fast gate: `node check.mjs`, `node --check` on each changed `js/` file (`js/app.js`, `js/main.js`), `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/app.js` and `js/main.js` change. Serve the root on the `AGENT-INSTRUCTIONS/LOCAL/user-test.json` port `8912` under the `toy-physics-serve` lock; confirm counters move, the Pause button and Reset still work, the Drag button keeps `aria-pressed="true"` after a click, and zero console errors at desktop width (`1280x800`) and phone width (`390x844`), with a screenshot at each width.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Take the `toy-physics-serve` lock, start `python3 serve.py --port 8912` from the plan-c worktree, and stop only the PID that command started while holding the lock.
- Desktop (`1280x800`): open `http://127.0.0.1:8912/`, confirm the tick counter advances and zero console errors. Confirm the Drag button carries `aria-pressed="true"` at load and after a click, Reset still rebuilds the world, and Pause still toggles its label between `Pause` and `Play` and `aria-pressed` between `false` and `true` while freezing the tick counter. Take a screenshot and state what it shows.
- Phone (`390x844`): open the page, confirm the counters advance, the Drag and Pause buttons are operable, and zero console errors; take a screenshot and state what it shows.
- Re-read `js/app.js` and confirm the returned object is `{ update, setPaused }`, the module header matches the combined wording, and `setPaused` updates the paused flag, text and `aria-pressed` without calling `onTogglePause`.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `mountApp(document, hooks)` returns `{ update, setPaused }` with the combined header; `update(world)` keeps writing the four counters.
- [ ] `setPaused(nextPaused)` updates the internal paused flag, the Pause/Play text and the Pause button's `aria-pressed` without calling `onTogglePause`; `onTogglePause` fires only on Pause clicks; the click handler and `setPaused` share the one paused flag.
- [ ] `js/main.js` stores the returned object and calls `controls.update(world)`; no other behavior changes and `controls.setPaused` is not called on this branch.
- [ ] The C1 carry-over stale header in `js/app.js` is fixed by the combined header with no behavior change and no extra tests.
- [ ] `index.html`, `check.mjs`, `style.css` and `docs/` are unchanged; zero new test functions.
- [ ] Fast phase gate and the browser-load conditional gate pass, with desktop and phone screenshots and zero console errors.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports zero functions added/deleted.
- [ ] Safety commit on branch `plan-c` and a revision-bound verification receipt exist.
- [ ] On passing evidence: compress this file into `phases/done/C2r-shared-app-controls-contract.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next planned phase C2 and detail it from current code for tools, camera and touch; C2 adds no scenario, load or restore control and does not call `controls.setPaused` (the release merge with plan-d's load/import path consumes it).

**Exit:** `js/app.js` returns `{ update, setPaused }` under the combined header and `js/main.js` drives the counters through `controls.update(world)`, with Drag, Pause and Reset behaving exactly as before and no feature change.
