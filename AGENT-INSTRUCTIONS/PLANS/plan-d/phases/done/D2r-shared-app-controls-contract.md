## Phase D2r - Shared app controls contract

**Status:** done.
**Depends on:** D1 (seeded presets and exact reset).
**Gate level:** standard.

**Frozen contract:**
- `js/app.js` starts with the single header sentence `// HUD counters and control panel wiring. An on toggle or a selected tool carries aria-pressed="true".`
- `mountApp(document, hooks)` keeps the hooks shape `{ onReset(), onTogglePause(paused), onPresetChange(name) }`, keeps the Pause, Reset and preset selection listeners and the `update(world)` writes to the four counters, and returns `{ update, setPaused }`.
- `setPaused(nextPaused)` assigns the same local `paused` flag the Pause click handler toggles, sets the Pause button text to `"Play"` when paused is true and `"Pause"` when false, and sets `aria-pressed` to `String(nextPaused)`. It returns nothing and never calls `hooks.onTogglePause`; `onTogglePause` fires only on Pause button clicks.
- `js/main.js` stores the `mountApp` return value in `controls` and calls `controls.update(world)` in `frame()`. It keeps the three D1 hooks, its own `paused` flag, the selected preset, canvas sizing, the resize listener and the frame queue unchanged, and it does not call `controls.setPaused` on this branch before D2.
- `index.html`, `check.mjs`, `style.css` and `docs/` are unchanged; zero new test functions.
- No configuration key, persisted record or migration is added.

**Carry-over findings:** the exported constant doc comments in `js/world.js` (`FIXED_DT`, `SUBSTEPS`, `SEED`, `GRAB_EASE`, `GRAB_PULL_RATE`) open with the imperative "Return..." instead of a noun phrase, and the `createWorld` doc comment names a saved scenario and a load that D2 provides. The constant comments are fixed in D2 alongside its `js/world.js` edits; after D2 lands, the `createWorld` comment is accurate.
