## Phase D1r - Preset select wiring

**Status:** active.
**Depends on:** none. Shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-d-coding-done.md`, plan-d addition and its `js/main.js` paragraph.
**Scope:** the plan-d side of the shared app-state settlement only. Create `js/scenarios.js` holding `PRESETS` with one entry, the opening preset named `Opening`, whose `build(world)` clears the world arrays and delegates to `createOpeningState(world)`. Add a labelled preset `<select id="preset-select">` in a `scenarios` panel group in `index.html`, listing every entry in `PRESETS` with `Opening` selected at page load. In `mountApp(document, hooks)`, report a selection change through the optional hook `hooks.onPresetChange?.(presetName)` and rebuild nothing in app state. In `js/main.js`, store the preset name, rebuild at once on `onPresetChange` through `createWorld(SEED, width, height)` plus the preset `build`, and rebuild the stored preset on Reset through the unchanged `hooks.onReset()` call. Pause and Reset button wiring keeps its two calls, `hooks.onTogglePause(paused)` and `hooks.onReset()` with no arguments. The other five preset builds (four named scenes and `Stress`) and their determinism checks belong to the re-detailed D1 phase on this branch. No Drag button and no pointer drag code belong here.
**Gate level:** standard - user-visible preset selection and exact rebuild behavior, no persistent state, config or security seam. Targeted headless checks, the fast gate and the browser load gate bound the behavior.
**Simplicity statement:** one preset entry, one select, one stored name and one rebuild helper. Unknown preset names raise a clear error in `main.js`. Save slots, export, import, replay, scenario stats and the remaining preset builds stay out of this phase.

**Current state (verified):**
- `index.html:10-17` - `header.hud` holds four counter spans, then `<button id="pause-button">Pause</button>` and `<button id="reset-button">Reset</button>`. No `section.panel-group` element and no `preset-select` element exists in the starting tree, so this phase creates the `scenarios` group.
- `js/app.js:4-26` - `mountApp(document, hooks)` reads the four counters and the two buttons by id, wires Pause to `hooks.onTogglePause(paused)` and Reset to `hooks.onReset()`, and returns `update(world)`.
- `js/main.js:16-26` - `let world = createWorld(SEED, canvas.width, canvas.height)` builds the opening state, and `onReset` repeats `createWorld(SEED, canvas.width, canvas.height)` after `sizeCanvas()`. No preset name is stored and no `PRESETS` import exists. `js/scenarios.js` does not exist.
- `js/world.js:16-39` - `createWorld(seed, width, height)` calls `createOpeningState(world)` before returning, and `createOpeningState` fills the cloth patch and three falling circles. `SEED` is 1234.
- `style.css:36-49` - the `button` rule sets font, padding 6px 14px, border, radius 6px, colors and cursor, with a focus-visible outline. No `select` rule exists.
- `check.mjs:7-12` - the `snapshot(world)` helper copies particle and body positions, and the script steps two opening worlds 600 ticks and compares them.
- `js/app.js`, `js/main.js` and `index.html` are identical in the plan-c worktree at `../plan-c/` (verified by direct read), and `AGENT-INSTRUCTIONS/PLANS/plan-c/scope.md` names the same files as shared.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-d-coding-done.md` - target shape of `mountApp`, the plan-d addition and the `js/main.js` wiring paragraph.
- `docs/requirements.md` items 38, 43, 44 and 53.
- `index.html`, `js/app.js`, `js/main.js`, `js/world.js`, `style.css`, `check.mjs` - the signatures, styles and helper above.

**Build plan:**
1. `js/scenarios.js` (create) - module header comment naming the file responsibility, then:
   ```js
   import { createOpeningState } from "./world.js";

   export const PRESETS = [
     {
       name: "Opening",
       build(world) {
         world.particles.length = 0;
         world.constraints.length = 0;
         world.bodies.length = 0;
         createOpeningState(world);
       },
     },
   ];
   ```
   `build` clears before delegating, so `createWorld` plus `build` yields the opening scene once. The re-detailed D1 phase adds the remaining entries to this same list.
2. `index.html` - inside `header.hud`, after the constraints counter span and before the Pause button, add exactly:
   ```html
   <section class="panel-group" data-group="scenarios">
     <label for="preset-select">Preset</label>
     <select id="preset-select">
       <option value="Opening" selected>Opening</option>
     </select>
   </section>
   ```
   The label gives the select its accessible name. The option list mirrors `PRESETS` entry for entry, and the re-detailed D1 phase adds an option per added preset. No Drag button and no `tools` group enter the file in this phase.
3. `style.css` - add one `select` rule after the `button` rule with the value-for-value style of that rule:
   ```css
   select {
     font: inherit;
     padding: 6px 14px;
     border: 1px solid #4a4c6b;
     border-radius: 6px;
     color: #ececf2;
     background: #2e3045;
   }
   ```
   The focus-visible outline for buttons stays as it is, and `select:focus-visible` gets no rule in this phase.
4. `js/app.js`, `mountApp(document, hooks)` - signature and return value stay as they are. Change the line 1 header comment to `// HUD counters, Pause and Reset button wiring, and preset selection reporting.` Add `const presetSelect = document.getElementById("preset-select");` beside the button consts, and one listener calling `hooks.onPresetChange?.(presetSelect.value)` with the property read inline at event time. Mount makes no `onPresetChange` call. The Pause listener, the Reset listener and the returned `update(world)` keep their current lines.
5. `js/main.js` - three edits, all in the mount block at lines 16-26:
   - Add `import { PRESETS } from "./scenarios.js";` after the `mountApp` import.
   - Declare `let presetName = PRESETS[0].name;` before the `mountApp` call. `PRESETS[0].name` is `"Opening"`, the entry marked `selected` in the select and the scene `createWorld` builds opening state from.
   - Add one helper and use it for the initial world, `onReset` and `onPresetChange`:
     ```js
     function buildPreset(name) {
       const preset = PRESETS.find((entry) => entry.name === name);
       if (!preset) throw new Error(`Unknown preset: ${name}`);
       sizeCanvas();
       world = createWorld(SEED, canvas.width, canvas.height);
       preset.build(world);
     }
     ```
     Replace `let world = createWorld(SEED, canvas.width, canvas.height);` with `let world;` and call `buildPreset(presetName)` before the `mountApp` call so the page opens on the stored preset build. Rewrite `onReset()` as `buildPreset(presetName)`. Add `onPresetChange(name) { presetName = name; buildPreset(name); }`. `onTogglePause` keeps its body.
   - The resize listener keeps its current lines.
6. `check.mjs` - extend the one script with no new test function:
   - Import `PRESETS` from `./js/scenarios.js` beside the world import.
   - Assert `PRESETS[0].name === "Opening"` (throw a plain `Error` on mismatch, in the script style at lines 17 and 25).
   - Build two worlds as `createWorld(SEED, 960, 540)` plus `PRESETS[0].build(world)`, compare them with the `snapshot` helper, and throw on a count or position mismatch. Particle and body counts match the plain `createWorld` opening counts.
7. Docs - no page changes. `docs/requirements.md` items 38, 43, 44 and 53 already state the labelled panel, the presets, exact reset and the preset on page load. `README.md` names no panel element and no module list. No `docs/` page is created, updated or deleted. The repository map in `AGENT-INSTRUCTIONS/LOCAL/project.md` gains a `js/scenarios.js` entry only when the re-detailed D1 phase lands the full preset list, so this phase makes no map edit.

**Callers / wiring to update:**
- `js/main.js:18-26` - the `mountApp` call gains `onPresetChange`, `onReset` calls `buildPreset(presetName)`, and the initial world comes from `buildPreset(presetName)`.
- `js/app.js` Pause and Reset listeners - no edit, and their hook calls keep the shapes in the shared design.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none. `presetName` is in-memory state owned by `js/main.js`, and the select value is owned by the panel element.

**Touched files:**
<!-- touched-files:start -->
- `js/scenarios.js` - created: `PRESETS` with the `Opening` entry.
- `index.html` - changed: `scenarios` panel group with the labelled preset select.
- `js/app.js` - changed: preset select change report through the optional hook.
- `js/main.js` - changed: stored preset name and the `buildPreset` rebuild path.
- `style.css` - changed: `select` rule mirroring the `button` rule values.
- `check.mjs` - changed: opening preset name and double-build position assertions.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Add only the preset select inside the `scenarios` group. No Drag button, no `tools` group and no interaction code on this branch in this phase.
- Keep `hooks.onTogglePause(paused)` and `hooks.onReset()` calls and their arguments intact. App state rebuilds nothing and touches no world apart from the counter `update(world)`.
- Every preset scene comes from `createOpeningState`, `makeClothPatch` or `makeFallingCircle` through its `build`. No preset builds a particle or body object by hand.
- All randomness comes from the seeded generator in `js/rng.js` through the world seed. No new randomness source.
- No build step, backend, dependency, external asset or absolute path.
- The starting elements carry pending-acceptance status in `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`. The Pause button is the nearest sibling for measurement only, and no element gains accepted-reference status.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` gains assertions inside the one script and zero new test functions (REPO-RULES §3a). No test file is created or deleted.
- Fast gate: `node check.mjs`, `node --check` on every `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `index.html`, `js/app.js`, `js/main.js` and `style.css` change. Run it under the `toy-physics-serve` lock with a server this session starts.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py` on the configured port under the `toy-physics-serve` lock, open the page at desktop width and at phone width, and confirm zero console errors and advancing counters.
- Confirm the select shows `Opening` at load. Let the tick counter advance, choose `Opening` again in the select, and confirm the tick returns to zero and advances again with the same body and particle counts. Click Reset and confirm the same tick-zero rebuild.
- Objective UI proof: compare the computed font, padding, border, radius, colors and background of `#preset-select` against `#pause-button`. Values match by the mirrored rule. Open the select twice and confirm its box holds position and size, with no overlap and no horizontal scroll at either width.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `PRESETS` holds the `Opening` entry whose `build` clears the arrays and delegates to `createOpeningState`, and the select lists it with `selected` at load.
- [ ] A select change reports through `hooks.onPresetChange?.(presetName)`, `main.js` stores the name and rebuilds at once, and Reset rebuilds the stored preset.
- [ ] Pause and Reset wiring and `update(world)` keep their current calls and behavior.
- [ ] `check.mjs` passes with the opening-preset assertions, and the browser load confirms the rebuild and counters.
- [ ] Test budget respected (REPO-RULES §3a). The receipt reports functions added and deleted (zero and zero for this phase).
- [ ] Fast phase gate and the browser load conditional gate pass. Slow gates: none.
- [ ] Named docs pages: none require an edit, and no page refers to a plan.
- [ ] Safety commit on branch `plan-d` with a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/D1r-preset-select-wiring.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** the panel holds a labelled preset select with `Opening` selected, switching the select rebuilds the stored preset at once, Reset rebuilds the same preset to tick zero, and Pause and the counters behave as before. The re-detailed D1 phase then adds the remaining preset builds on this branch.
