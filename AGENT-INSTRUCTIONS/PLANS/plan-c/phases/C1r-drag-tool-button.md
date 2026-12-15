## Phase C1r - Drag tool button

**Status:** active.
**Depends on:** none. Shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-d-coding-done.md`, plan-c addition.
**Scope:** the plan-c side of the shared app-state settlement only. Add a `Drag` tool button in a `tools` panel group in `index.html`. In `mountApp(document, hooks)` in `js/app.js`, keep `selectedTool` with initial value `"drag"`, set `aria-pressed` on tool buttons, and report a selection change through the optional hook `hooks.onSelectTool?.(tool)`. Pause and Reset wiring keeps its two calls, `hooks.onTogglePause(paused)` and `hooks.onReset()` with no arguments. Pointer drag mechanics, event cases (`grab`, `move`, `release`), canvas presentation and the `createPointerDrag` wiring in `js/main.js` belong to the re-detailed C1 phase on this branch. The Drag button is the only tool button in this phase, so the hook has no consumer on this branch until C1 lands. No scenarios control belongs here.
**Gate level:** standard - user-visible panel control and app state, no persistent state, config or security seam. The fast gate and the browser load gate bound the behavior.
**Simplicity statement:** one button, one state variable and one optional hook. Selection of the already selected tool reports nothing. Pointer handling, a second pull path, tool styling and the other-plan preset select stay out of this phase.

**Current state (verified):**
- `index.html:10-17` - `header.hud` holds four counter spans, then `<button id="pause-button">Pause</button>` and `<button id="reset-button">Reset</button>`. No `section.panel-group` element and no element with a `data-tool` attribute exists in the starting tree, so this phase creates the `tools` group.
- `js/app.js:4-26` - `mountApp(document, hooks)` reads the four counters and the two buttons by id, keeps `let paused = false`, wires Pause to `hooks.onTogglePause(paused)` and Reset to `hooks.onReset()`, and returns `update(world)` writing tick, bodies, particles and constraints counts.
- `js/main.js:18-26` - the only `mountApp` call passes `onReset` and `onTogglePause`. No `onSelectTool` consumer exists.
- `style.css:20-49` - `.hud` is a wrapping flex row and the `button` rule gives font, padding 6px 14px, border, radius 6px, colors and cursor. A plain `button` element inside the header needs no stylesheet edit.
- `js/app.js` and `index.html` are identical in the plan-d worktree at `../plan-d/` (verified by direct read), and `AGENT-INSTRUCTIONS/PLANS/plan-d/scope.md` names the same two files as shared.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-d-coding-done.md` - target shape of `mountApp` and the plan-c addition.
- `docs/requirements.md` items 30, 38 and 42.
- `index.html`, `js/app.js`, `js/main.js`, `style.css` - the signatures and styles above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - gate commands and the pending-acceptance note for the starting elements.

**Build plan:**
1. `index.html` - inside `header.hud`, after the constraints counter span and before the Pause button, add exactly:
   ```html
   <section class="panel-group" data-group="tools" aria-label="Tools">
     <button id="drag-tool-button" type="button" data-tool="drag" aria-pressed="true">Drag</button>
   </section>
   ```
   The `Drag` text is the accessible name. No other panel group and no preset select enters the file in this phase.
2. `js/app.js`, `mountApp(document, hooks)` - signature and return value stay as they are. Change the line 1 header comment to `// HUD counters, Pause and Reset button wiring, and tool selection state.` After the Pause and Reset consts add tool-button state:
   - `const toolButtons = document.querySelectorAll("button[data-tool]");`
   - `let selectedTool = "drag";`
   - An inner `renderToolState()` function sets `button.setAttribute("aria-pressed", String(button.dataset.tool === selectedTool))` for every button in `toolButtons`. Call it once during mount so the Drag button reads `"true"` and every other `data-tool` button reads `"false"`.
   - For each button, a `click` listener reads `button.dataset.tool`. When the value equals `selectedTool` the listener does nothing. Otherwise it sets `selectedTool`, calls `renderToolState()`, then calls `hooks.onSelectTool?.(tool)`.
   - Mount makes no `onSelectTool` call. The hook is optional, so the sole caller in `js/main.js` needs no edit in this phase.
   - The Pause listener, the Reset listener and the returned `update(world)` keep their current lines.
3. `js/main.js` - no edit in this phase. Enable and disable of the pointer drag through `onSelectTool` arrives with the re-detailed C1 phase, which creates `js/interaction.js` and passes `onSelectTool` in the `mountApp` call.
4. `check.mjs` - no edit in this phase. The behavior is DOM wiring in `mountApp`, which the Node script cannot import without a fake document.
5. Docs - no page changes. `docs/requirements.md` items 30 and 38 already state the drag tool and the labelled panel. `README.md` names no panel element. No `docs/` page is created, updated or deleted.

**Callers / wiring to update:**
- `js/main.js:18-26` - no edit. The optional hook keeps this call valid on its own, and the re-detailed C1 phase adds the `onSelectTool` entry.
- `js/app.js` Pause and Reset listeners - no edit, and their hook calls keep the shapes in the shared design.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none. `selectedTool` is in-memory app state owned by `mountApp`.

**Touched files:**
<!-- touched-files:start -->
- `index.html` - changed: `tools` panel group with the Drag tool button.
- `js/app.js` - changed: `selectedTool` state, `aria-pressed` rendering, optional `onSelectTool` report.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Add only the Drag button inside the `tools` group. No preset select, no `scenarios` group and no scenarios code on this branch in this phase.
- Keep `hooks.onTogglePause(paused)` and `hooks.onReset()` calls and their arguments intact.
- `mountApp` never builds a world and never reads or writes world state apart from the counter `update(world)`.
- No build step, backend, dependency, external asset or absolute path. Relative asset paths stay as they are.
- The starting elements carry pending-acceptance status in `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`. The Pause button is the nearest sibling for measurement only, and no element gains accepted-reference status.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: none. Zero new test functions (REPO-RULES §3a). `mountApp` needs a DOM document, and a fake document test would assert the fake wiring rather than page behavior.
- Fast gate: `node check.mjs`, `node --check` on every `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `index.html` and `js/app.js` change. Run it under the `toy-physics-serve` lock with a server this session starts.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Serve the root with `python3 serve.py` on the configured port under the `toy-physics-serve` lock, open the page at desktop width and at phone width, and confirm zero console errors and advancing counters.
- Confirm `drag-tool-button` shows `aria-pressed="true"` at load.
- Click Drag twice. The attribute reads `"true"` after each click, the button box holds its position and size, and Pause and Reset still work (Pause toggles its label, Reset returns the tick counter toward zero).
- Objective UI proof: compare the computed font, padding, border, radius, colors and cursor of `drag-tool-button` against `pause-button`. Values match because both elements take the one `button` rule in `style.css`. Confirm no overlap and no horizontal scroll at either width.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] The `tools` group holds the Drag button with `data-tool="drag"`, id `drag-tool-button` and the accessible name Drag.
- [ ] `selectedTool` starts at `"drag"`, `aria-pressed` reads `"true"` on Drag and `"false"` on every other tool button, and a change reports through `hooks.onSelectTool?.(tool)` with no report for a repeated selection.
- [ ] Pause and Reset wiring and `update(world)` keep their current calls and behavior.
- [ ] Named checks pass and the browser load confirms the button state and counters.
- [ ] Test budget respected (REPO-RULES §3a). The receipt reports functions added and deleted (zero and zero for this phase).
- [ ] Fast phase gate and the browser load conditional gate pass. Slow gates: none.
- [ ] Named docs pages: none require an edit, and no page refers to a plan.
- [ ] Safety commit on branch `plan-c` with a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/C1r-drag-tool-button.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** the panel holds a selected Drag tool button with correct `aria-pressed` state, app state reports tool changes through the optional hook, and Pause, Reset and the counters behave as before. The re-detailed C1 phase then adds pointer drag mechanics on this branch.
