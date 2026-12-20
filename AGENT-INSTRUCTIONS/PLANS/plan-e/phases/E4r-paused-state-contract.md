## Phase E4r - Paused state contract

**Status:** active.
**Depends on:** E1 and E2. E1 froze the frame loop and clock state in `js/main.js` and the `update(world, stepMs, frameRate)` counter writing in `js/app.js`. E2 added `initiallyPaused` to `mountApp(document, hooks, initiallyPaused = false)`, the one local `paused` flag, the local display updater and the reduced-motion initial value in `js/main.js`.
**Scope:** converge `js/app.js` and `js/main.js` on the shared paused-state contract agreed for pair plan-e-E4+plan-d-D2: `mountApp(document, hooks, initiallyPaused = false)` returns `{ update, setPaused }`, `update(world, stepMs, frameRate)` stays unchanged, `setPaused(paused)` sets the local paused state, refreshes the Pause button text and `aria-pressed` through the one local display updater and calls `hooks.onTogglePause(paused)`, and the Pause button click uses the same updater and hook through `setPaused`. `js/main.js` destructures `const { update, setPaused } = mountApp(document, hooks, paused)` with the E2 reduced-motion initial `paused` value. This phase covers only the paused-state contract in those two browser modules. Panel markup, the stylesheet, `check.mjs`, and save, load, export and import behavior stay outside this phase.
**Gate level:** standard - a small behavior-preserving wiring change in two browser modules, with no durable state, schema, configuration or migration; the fast gate and the browser load gate prove the Pause display, the hook and the frame loop stay in step.
**Simplicity statement:** this phase changes one returned value and adds one local setter in `js/app.js`, then reads that returned object in `js/main.js`. It adds no save, load, export or import behavior, no new control, listener or style, no second paused flag, no second display updater and no defensive check. `js/main.js` has no caller for `setPaused` on this branch; the shared return shape carries the setter for the plan-d branch and the release merge, and the Pause click already exercises the same setter and hook path here. No legacy or fallback path is added or kept.

**Current state (verified):**
- `js/app.js` - `mountApp(document, hooks, initiallyPaused = false)` reads the six counter outputs and the Pause and Reset buttons, sets `let paused = initiallyPaused`, defines `showPaused()` writing `pauseButton.textContent = paused ? "Play" : "Pause"` and `pauseButton.setAttribute("aria-pressed", String(paused))`, calls `showPaused()` at mount, toggles `paused` in the Pause click listener before calling `showPaused()` and `hooks.onTogglePause(paused)`, wires the Reset click to `hooks.onReset()`, and returns the function `update(world, stepMs, frameRate)` writing tick, step (two decimals), fps (rounded), bodies, particles and constraints. The file header says "HUD counters and Pause and Reset button wiring. An on toggle or a selected tool carries aria-pressed=\"true\"." and the `mountApp` doc comment says it returns the world counter update function and that the third argument sets the initial paused state shown on the Pause button.
- `js/main.js` - `let paused = matchMedia("(prefers-reduced-motion: reduce)").matches` owns the frame-loop paused flag. `const update = mountApp(document, { onReset, onTogglePause }, paused)` consumes the current function return, with `onTogglePause(nextPaused) { paused = nextPaused; }` feeding the flag. The frame loop calls `advanceClock`, `stepWorld`, `recordStepMs`, `drawWorld` and `update(world, stepStats.stepMs, fps)`.
- `check.mjs` - imports no DOM module and does not call `mountApp`; it checks the world, presets-free opening state, events, clock, step statistics and the accessible names in `index.html`. No check asserts the return shape.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-E4+plan-d-D2.md` section 3 states the shared paused-state contract and assigns the `js/app.js` and `js/main.js` return-shape update to E4r with no D2 behavior; section 4 keeps `js/main.js`'s clock, step timing, frame-rate and reduced-motion paused state and requires adding no check that asserts D2 controls' absence.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-E4+plan-d-D2.md` - sections 3 and 4 give the exact contract above and the merge boundary.
- `js/app.js` - the 38-line module above; `mountApp` signature, `paused`, `showPaused`, the Pause and Reset listeners and the returned `update`.
- `js/main.js` - the 88-line module above; the mount call, the `paused` flag, the `onTogglePause` hook and the `update` call.
- `docs/requirements.md` - items 54, 60 and 63: paused or playing state survives a save and load round trip (the consumer of `setPaused` in D2's load and import), the frame-rate counter and catch-up cap, and reduced motion starting paused.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast gate, browser load gate, the `toy-physics-serve` lock and the server start and stop rule.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - `base_url` port 8912 used by the browser load gate.

**Build plan:**
1. `js/app.js`, `mountApp` return shape and setter:
   - Keep `export function mountApp(document, hooks, initiallyPaused = false)`, `let paused = initiallyPaused`, the local `showPaused()` updater writing the `Play`/`Pause` text and `aria-pressed`, and the mount-time `showPaused()` call.
   - Add one local function `setPaused(nextPaused)` that assigns `paused = nextPaused`, calls `showPaused()` and calls `hooks.onTogglePause(paused)`.
   - Change the Pause click listener to `pauseButton.addEventListener("click", () => setPaused(!paused));` so the click toggles the state, refreshes the display and calls the hook through the one setter. Leave the Reset listener `hooks.onReset()` unchanged.
   - Move the counter writes into a local `function update(world, stepMs, frameRate)` with the existing six assignments and return `{ update, setPaused }` instead of the function.
   - Update the `mountApp` doc comment to state that it mounts the HUD counters and the Pause and Reset buttons, returns `{ update, setPaused }`, that the third argument sets the initial paused state shown on the Pause button, and that `setPaused` sets that state, refreshes the Pause button display and calls `hooks.onTogglePause`. Keep the file header sentence accurate; no plan or phase name enters a comment.
2. `js/main.js`, consume the returned object:
   - Change `const update = mountApp(document, { ... }, paused);` to `const { update, setPaused } = mountApp(document, { ... }, paused);`, keeping the hooks `onReset()` and `onTogglePause(nextPaused)` and the E2 reduced-motion `paused` argument unchanged.
   - Leave `hooks.onTogglePause` as the only writer of the frame-loop `paused` flag, and leave the frame loop, clock, step statistics, frame-rate calculation, resize listener and `update(world, stepStats.stepMs, fps)` call unchanged. No caller of `setPaused` is added in this phase.
3. `check.mjs` - no change. Its inline checks and accessible-name check stay as they are, add no new function and do not assert the presence or absence of D2 controls.
4. Documentation - no `docs/` page changes. `README.md` belongs to E3 and `docs/requirements.md` already states items 54, 60 and 63. The `js/app.js` doc comment above is the only prose change; `js/main.js` takes no new comment.

**Callers / wiring to update:**
- `js/app.js`, `mountApp` - returns `{ update, setPaused }`; the Pause click calls `setPaused(!paused)`; both `setPaused` and the hook call remain the single path for display and frame-loop state.
- `js/main.js`, the mount call - destructures `{ update, setPaused }` from `mountApp(document, hooks, paused)`; the frame loop consumes `update` and the `onTogglePause` hook feeds `paused`.
- No other module calls `mountApp`; `check.mjs` imports no DOM module. `index.html` and `style.css` do not change; the panel and control-state work belongs to E4, and save, load, export and import behavior belongs to plan-d's resolution phase.

**Config / schema / migrations:**
- None. No configuration key, stored value, schema or migration is added, and no record is retained.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: `mountApp` returns `{ update, setPaused }`, `setPaused` sets the local paused state, refreshes the Pause button display and calls `hooks.onTogglePause`, the Pause click uses it, and the `mountApp` doc comment describes the returned object.
- `js/main.js` - changed: destructures `{ update, setPaused }` from `mountApp(document, hooks, paused)` and keeps the frame loop and `hooks.onTogglePause` paused wiring unchanged.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Follow the shared paused-state contract exactly: one local `paused` state and one local display updater inside `mountApp`; `setPaused` sets the state, refreshes the `Play`/`Pause` text and `aria-pressed` through that updater, and calls `hooks.onTogglePause(paused)` once; the Pause click calls `setPaused(!paused)`. Do not update the display in two places or call the hook twice.
- Keep `initiallyPaused = false`, the mount-time display update and the E2 reduced-motion initial paused value; keep the E1 clock, catch-up, step timing, frame rate and the `update(world, stepMs, frameRate)` behavior.
- Add no save, load, export or import code, no storage key, no save format and no panel control. Do not edit `index.html`, `style.css`, `check.mjs` or a `docs/` page. Do not add a check asserting D2 controls' absence.
- No build step, backend, dependency or external asset; every asset path stays relative. DOM-free modules stay DOM-free; `matchMedia` stays only in `js/main.js`.
- No new test functions (REPO-RULES §3a); no new test file and no deleted test. Comments and headers follow the documentation style and name no plan or phase.
- No speculative recovery, defensive re-check, second paused flag or fallback path.

**Tests:**
- New/changed/deleted: none. `check.mjs` keeps its current inline checks unchanged; zero new test functions and zero deleted.
- Fast gate: `node check.mjs`; `node --check` once per `js/` file; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load gate, because `js/app.js` and `js/main.js` change. Run it on port 8912 under the `toy-physics-serve` lock with its own server PID captured, at desktop 1280 by 800 and phone 390 by 844. Objective proof: zero console errors; tick, bodies, particles and constraints counters advance; clicking Pause changes the button text to `Play` and `aria-pressed` to `true` and the tick counter stops advancing; clicking again restores `Pause`, `aria-pressed="false"` and advancing ticks; the page shows the same layout and controls at both widths. Save and state what each screenshot shows.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
1. Run `node check.mjs` and confirm it prints `ok`.
2. Run `node --check` once per `js/` file, `python3 -m py_compile serve.py` and `git diff --check`.
3. Under the `toy-physics-serve` lock, start `python3 serve.py --port 8912` from the plan-e worktree with its own PID captured, and stop only that PID while holding the lock.
4. Open the page at 1280 by 800. Confirm zero console errors, the tick and other counters advance, and the layout is unchanged. Click Pause and confirm the button reads `Play`, `aria-pressed="true"`, and the tick counter stops advancing. Click again and confirm `Pause`, `aria-pressed="false"` and advancing ticks. Save a screenshot.
5. Open the page at 390 by 844. Confirm zero console errors, advancing counters and the same Pause toggle behavior. Save a screenshot.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `mountApp(document, hooks, initiallyPaused = false)` returns `{ update, setPaused }`; `update(world, stepMs, frameRate)` keeps its counter writes; `initiallyPaused` and the mount-time display update remain.
- [ ] `setPaused(nextPaused)` sets the local paused state, refreshes the `Play`/`Pause` text and `aria-pressed` through the one display updater and calls `hooks.onTogglePause(paused)`; the Pause click uses `setPaused(!paused)` and calls the hook once.
- [ ] `js/main.js` destructures `{ update, setPaused }` from `mountApp(document, hooks, paused)` with the reduced-motion initial value, and `hooks.onTogglePause` remains the only writer of the frame-loop paused flag.
- [ ] No save, load, export, import, panel, stylesheet, check or docs change is present; no check asserts D2 controls' absence.
- [ ] Test budget respected (REPO-RULES §3a): zero new test functions added and zero deleted; the receipt reports functions added and deleted.
- [ ] Fast phase gate and the browser load gate pass; no slow gate.
- [ ] Comments touched follow the documentation style and name no plan or phase; no named `docs/` page is stale or wrong.
- [ ] Safety commit on branch `plan-e` and a revision-bound verification receipt.
- [ ] On passing evidence compress this file into `phases/done/E4r-paused-state-contract.md` and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote and detail the next phase.

**Exit:** `mountApp` returns `{ update, setPaused }` with one local paused state and one display updater, `setPaused` keeps the Pause button text, `aria-pressed` and `hooks.onTogglePause` in step, and `js/main.js` consumes the returned object while the Pause toggle, reduced-motion start, counters and frame loop behave as before.
