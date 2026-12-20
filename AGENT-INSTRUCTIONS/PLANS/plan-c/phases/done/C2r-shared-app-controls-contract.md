## Phase C2r - Shared app controls contract

**Status:** done.
**Depends on:** C1 (canvas presentation and drag interaction).
**Gate level:** standard.

**Frozen contract:**
- `js/app.js` starts with the shared module header `// HUD counters and control panel wiring. An on toggle or a selected tool carries aria-pressed="true".` and exports `mountApp(document, hooks)` returning `{ update, setPaused }`. The hooks used here are `{ onReset(), onTogglePause(paused) }`; the Pause, Reset and Drag listeners behave as C1 left them, and `update(world)` writes the tick, body, particle and constraint counters.
- `setPaused(nextPaused)` sets the one local `paused` flag, sets the Pause button text to `"Play"` or `"Pause"` and its `aria-pressed` to `String(nextPaused)`, and returns nothing. It never calls `hooks.onTogglePause`. `hooks.onTogglePause` fires only from Pause button clicks, and the Pause click handler and `setPaused` share the same `paused` flag.
- `js/main.js` stores the returned object in `controls` and calls `controls.update(world)` from `frame()`. It passes only the existing `onReset` and `onTogglePause` hooks and does not call `controls.setPaused` on this branch; the release merge with plan-d's load and import path supplies the paused-state restore caller.
- `index.html`, `check.mjs`, `style.css` and `docs/` are unchanged by this phase, and no test function is added. There is no secondary bare-function return shape or wrapper around `update`.
- No configuration key, persisted record or migration is added; sort order and fixed-step simulation are unchanged.

**Carry-over findings:**
- None.
