## Phase C2r - Controller app state and paused transition

**Status:** done.
**Outcome:** `mountApp(document, hooks)` returns the app controller with `update(world)`, `setPaused(paused)` and `setSelectedTool(tool)`. `js/main.js` owns `paused` and `selectedTool`, and `js/app.js` reports gestures through the unchanged hooks and reflects externally changed state through its setters.

**Frozen contract (later phases depend on):**
- `mountApp(document, hooks)` returns `{ update, setPaused, setSelectedTool }` and no bare update function. `update(world)` writes the four counter elements. `setPaused(paused)` writes the Pause button label (`Pause` or `Play`) and `aria-pressed`, then calls `hooks.onTogglePause` with the same boolean. `setSelectedTool(tool)` writes `aria-pressed` on every tool button, true only for the button whose `data-tool` matches `tool`.
- `js/app.js` holds no `paused` or `selectedTool` variable. The Pause click derives the current state from the button's `aria-pressed` attribute and calls `setPaused(!pressed)`. A tool click derives its pressed state from `aria-pressed` and calls `hooks.onSelectTool(tool)` with its `data-tool` value or `null` when pressed. `mountApp` calls `setSelectedTool(null)` once during mount and makes no `onTogglePause` call during mount.
- `js/main.js` owns `paused` and `selectedTool`. `paused` is assigned only in `hooks.onTogglePause(nextPaused)`. `selectedTool` is assigned only in `hooks.onSelectTool(tool)`, which also calls `drag.setActive(selectedTool === "drag")` and `controller.setSelectedTool(selectedTool)`. The frame loop calls `controller.update(world)`. Reset rebuilds the world from `SEED` and keeps `paused` and `selectedTool` unchanged.
- Hooks stay `onReset()`, `onTogglePause(paused)` and `onSelectTool(tool)`. One paused transition path exists: `setPaused` is the only writer of the Pause label and `aria-pressed`, and `hooks.onTogglePause` is the only notification of a paused change.
- `setSelectedTool` is the only writer of tool button `aria-pressed`. A tool click toggles selection, and selecting `Drag` enables pointer drag through `drag.setActive`.
- `js/interaction.js`, `index.html`, `style.css` and `check.mjs` are unchanged. No test functions were added.
- Later phases add tools, camera, toggles and keyboard handling through this controller and these hooks, with no second paused flag, no second paused DOM sync and no second tool DOM sync.
