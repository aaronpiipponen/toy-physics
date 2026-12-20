## Phase E4r - Paused state contract

**Frozen contract.** Later phases build on these decisions and guarantees.

**Mount return shape.** `mountApp(document, hooks, initiallyPaused = false)` owns one local paused state, one local display updater writing the `Play`/`Pause` text and `aria-pressed`, and returns `{ update, setPaused }`. `update(world, stepMs, frameRate)` keeps writing the six HUD counters. `initiallyPaused` seeds the paused state and the mount applies it to the Pause button text and `aria-pressed`. `setPaused(nextPaused)` sets that state, refreshes the Pause button display through the same updater and calls `hooks.onTogglePause(paused)` once. A Pause click calls `setPaused(!paused)`.

**Frame loop.** `js/main.js` destructures `{ update, setPaused }` from `mountApp(document, hooks, paused)` with the E2 reduced-motion initial paused value. `hooks.onTogglePause` is the only writer of the frame-loop paused flag, and the clock, step timing, frame rate, resize handling and `update` call are unchanged. No caller of `setPaused` exists on this branch; the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-E4+plan-d-D2.md` section 3 has plan-d's load and import consume it.

**Boundaries.**
- No new test functions; `check.mjs` is unchanged and asserts nothing about D2 controls' absence.
- No `index.html`, `style.css`, `docs/`, storage, save, load, export, import or panel control changes.
- Carry-over for E4: the `js/app.js` file header line carries two sentences; fold it into one present-tense sentence in E4 with no behavior change.

**Exit state.** `mountApp` returns `{ update, setPaused }` with one local paused state and one display updater, `setPaused` keeps the Pause button text, `aria-pressed` and `hooks.onTogglePause` in step, and `js/main.js` consumes the returned object while the Pause toggle, reduced-motion start, counters and frame loop behave as before.
