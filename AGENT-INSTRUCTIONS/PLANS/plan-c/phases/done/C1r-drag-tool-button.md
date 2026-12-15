## Phase C1r - Drag tool button (done)

**Frozen contract:**
- `index.html` holds one `section.panel-group` with `data-group="tools"` and `aria-label="Tools"`, containing the Drag button: `id="drag-tool-button"`, `type="button"`, `data-tool="drag"`, accessible name `Drag`.
- `mountApp(document, hooks)` in `js/app.js` owns `selectedTool` with initial value `"drag"`, renders `aria-pressed` on every `button[data-tool]` (`"true"` for the selected tool, `"false"` otherwise) at mount and on change, and reports a genuine change through `hooks.onSelectTool?.(tool)`. A repeated selection reports nothing. Mount makes no `onSelectTool` call, so callers without the hook stay valid.
- Pause and Reset wiring is unchanged: `hooks.onTogglePause(paused)` and `hooks.onReset()` with no arguments, and `update(world)` writes the four counters.

Later phases consume `hooks.onSelectTool` from `js/main.js` to enable and disable pointer mechanics per tool.
