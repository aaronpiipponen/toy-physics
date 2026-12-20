## Phase E3r - Shared controller, panel and check contract

**Status:** active.
**Depends on:** E3 (done), E5 (done), E4r (done), E4 (done), E1 and E2 (done), and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md`. The earlier shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md` remains in force where this design references it.
**Scope:** plan-e's half of the plan-e and plan-d D3 resolution. Widen the accessible-name scan in `check.mjs` so a non-empty associated `<label for="id">` in `index.html` names a control that carries an `id`, beside the existing `aria-label` and button-text checks, while keeping the no-controls failure and the missing-name failure. Freeze the merge-target controller, state, markup and check contract against plan-d D3 below. Make no other code, markup, CSS, check or docs change and add no plan-d controls.
**Gate level:** standard - changes the headless `check.mjs` assertion script in a bounded way while the page, stylesheet, controller, state and docs stay unchanged; targeted check execution and the fast gate prove it.
**Simplicity statement:** The scan stays one inline regex pass over `index.html` for `aria-label`, button text and `<label for>` text. It adds no HTML parser, ARIA validation library, configurable rule list, fixture harness or test function. The existing scan is widened without changing what counts as a failure.

**Current state (verified):**
- `check.mjs` lines 117 to 133 read `index.html`, match every `<button>`, `<select>` and `<input>` tag, fail when no control exists, and for each control accept a non-empty `aria-label` or, for a button, non-empty inner text after stripping nested tags. It parses neither the control's `id` nor `<label for="id">` elements.
- `index.html` lines 10 to 34 hold plan-e's `<section class="panel" aria-label="Controls">`, the `section.readout` with visible `Readout` label and six counters (`counter-tick`, `counter-step`, `counter-fps`, `counter-bodies`, `counter-particles`, `counter-constraints`), and the four `section.panel-group` sections (`tools`, `toggles`, `scenarios`, `camera`), each with a first-child `.panel-label` span. The only controls are `#pause-button` and `#reset-button`, both named by button text and neither carrying a `<label for>` association.
- `js/app.js` lines 14 to 67 return `{ update, setPaused, setSelectedTool }`; `update(world, stepMs, fpsRate)` writes the six counters; `setPaused(paused)` normalizes with `Boolean`, writes the Pause label and `aria-pressed`, then calls `hooks.onTogglePause(nextPaused)`; mount calls `setSelectedTool(null)` and `setPaused(initialPaused)` once, with `initialPaused` from `document.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches`.
- `js/main.js` lines 19 to 64 pass hooks `onReset` and `onTogglePause`, own one `clock = { accumulator: 0 }` through `advanceClock`, time each `stepWorld` into `stepStats`, compute frame rate through `currentFps`, and end each frame with `controller.update(world, stepStats.stepMs, fps)`.
- `style.css` lines 44 to 107 style `section.panel-group`, group labels by `.panel-label`, counters by `.counter`, controls by element selectors (`button, select, input`), `[aria-pressed="true"]`, and `button:focus-visible, select:focus-visible, input:focus-visible`.
- Sibling plan-d worktree `../plan-d/index.html` lines 21 to 42 hold plan-d's scenarios controls with `<label for="preset-select">Preset</label>`, `<label for="slot-name-input">Slot name</label>`, `<label for="slot-select">Saved slots</label>` and `<label for="import-input">Import</label>`. Those controls carry no `aria-label` and select and input have no inner text, so the current scan would reject them at merge.
- Sibling plan-d worktree `../plan-d/js/app.js` lines 10 to 84 return `{ update, setPaused, setSlots, setScenarioMessage }` with four-counter `update(world)` and no mount `setPaused` call yet. Its D3r2 resolution phase adds `setPaused(false)` once at mount. Sibling `../plan-d/check.mjs` line 55 declares top-level `const loose` and line 107 uses `savedPreset` built from `Cloth drape`.
- E3r does not run the release merge and does not edit any plan-d file.

**Merge-target contract (frozen against plan-d D3):**
- App controller (`js/app.js`): at the release merge `mountApp(document, hooks)` returns `{ update, setPaused, setSelectedTool, setSlots, setScenarioMessage }`: plan-e's `update` and `setPaused`, plan-d's `setSlots` and `setScenarioMessage`, and plan-c's `setSelectedTool` per `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md`.
  - `update(world, stepMs, fpsRate)` writes plan-e's six counters inside the merged controller. On plan-d's branch alone `update(world)` keeps its four counters.
  - `setPaused(paused)` is the single paused transition path: normalize `Boolean`, write the Pause label `Pause` or `Play` and `aria-pressed`, call `hooks.onTogglePause(nextPaused)`. Mount calls `setPaused(initialPaused)` once using plan-e's reduced-motion value at merge, replacing plan-d's mount `setPaused(false)` while remaining the only mount notification. Pause click stays aria-derived; scenario load restores paused only through `controller.setPaused(loaded.paused)`.
  - Hooks union at merge: `onReset`, `onSelectPreset`, `onTogglePause`, `onSaveScenario`, `onLoadScenario`, `onExportScenario`, `onImportScenario`, `onReplayScenario`, plus plan-c's `onSelectTool` and `onCameraAction` in the full release merge. Plan-d owns the scenario controls, `setSlots`, `setScenarioMessage` and scenario hooks. Plan-e adds no scenario controls or hooks on its branch.
- State owner (`js/main.js`): at merge it owns plan-e's `clock`, `stepStats`, `fps` and frame-rate sampling plus plan-d's `selectedPreset`, `rebuild()`, `applyScenario()`, `runPreset`, `replayEvents` and `replayCursor`. There is one accumulator, plan-e's `clock.accumulator`. Plan-d's `rebuild()`, `applyScenario()` and `onReplayScenario()` reset `clock.accumulator = 0` at merge, while on plan-d's branch alone its numeric `accumulator` stays. Plan-d's `applyReplayEvents(world, replayEvents, replayCursor)` runs inside plan-e's `advanceClock` step callback before each timed `stepWorld(world)`. The frame ends with `controller.update(world, stepStats.stepMs, fps)`.
- Replay contract (plan-d D3): `applyReplayEvents(world, events, cursor)` in `js/events.js`; `replayScenario(record, width, height, targetTick)` in `js/scenarios.js`; run-preset and replay-queue state; `#replay-button` after `#reset-button`; `hooks.onReplayScenario()`. Replay reports `Reset the scenario before replaying.` after a load or import and otherwise replays a preset run from tick zero.
- Markup (`index.html`): plan-e's `<section class="panel" aria-label="Controls">`, visible `Readout` label and all six counters, four `section.panel-group` sections each with a `.panel-label` first child. The `scenarios` group then holds plan-d's controls in plan-d's order with Replay directly after Reset: preset label and select, Reset, Replay, slot controls, import, scenario message. Plan-c's buttons stay in `tools` and `camera`; Pause stays in `toggles`. Plan-d's `<select>` and `<input>` controls keep their `<label for="id">` labels as accessible names. Each branch keeps its own half: plan-e adds no scenario controls, plan-d adds no panel wrapper, group labels or readout counters.
- Styles (`style.css`): plan-e's selector-based rules (`button, select, input`, `[aria-pressed="true"]`, `section.panel-group`, `.panel-label`, `.counter`, focus-visible) apply to plan-d's controls without a plan-d CSS edit. Plan-d adds no CSS. Plan-c's `touch-action: none` on `#scene` is kept at merge.
- Checks (`check.mjs`): one script whose merged content is the union of plan-e's E1 clock, catch-up cap and rolling-mean assertions and control accessible-name scan, plan-d's D1 preset builds, D2 serialization and validation, D3 fixture change (`savedPreset` from `Cloth drape` to `Opening`) and replay assertion, and plan-c's C2 assertions. No test functions. The accessible-name scan is the one widened by E3r. Every new top-level `const` or `let` in the merged script must avoid names already declared in the shared inline script, and D3's replay assertion uses a distinct name such as `replayLoose` instead of the existing `loose`.
- Release merge: resolves `js/app.js`, `js/main.js`, `index.html`, `style.css` and `check.mjs` to this target shape. Cross-branch combined-tree verification and any residual check identifier collision belong to the release merge pass, not to E3r.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md` - the shared design this resolution phase implements and freezes.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md` - the controller and markup contract that remains in force for the full release merge.
- `check.mjs` lines 117 to 133 - the existing accessible-name scan and the two failure messages that stay unchanged.
- `index.html` lines 10 to 34 - plan-e's current panel markup and its controls, which must keep passing.
- `../plan-d/index.html` lines 21 to 42 - plan-d's `<label for>` controls the widened scan must accept at merge.
- `../plan-d/js/app.js`, `../plan-d/js/main.js` and `../plan-d/check.mjs` - the plan-d branch contract and the existing top-level identifiers for the frozen merge-target notes.

**Build plan:**
1. `check.mjs`, accessible-name scan: build a label map from `html` after the `controlTags` definition and its no-controls guard, then let a control's associated label text satisfy the name requirement. For each `<label ...>...</label>` match, read the quoted `for` attribute, strip nested tags from the label body, trim the text and store it in a `Map` keyed by the trimmed id. In the control loop, read the quoted `id` attribute from the control's attribute text, trim it, look up its label text in the map when the id is non-empty, and throw the existing `index.html ${tagName} has no accessible name` error only when `ariaLabel`, button `text` and the label text are all empty. The exact loop body to reach:
   ```js
   const labels = new Map();
   for (const label of html.matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label\s*>/gi)) {
     const forMatch = /\bfor\s*=\s*(["'])(.*?)\1/i.exec(label[1]);
     if (forMatch) {
       labels.set(forMatch[2].trim(), label[2].replace(/<[^>]*>/g, "").trim());
     }
   }
   ```
   and inside the control loop after `text` is computed:
   ```js
   const idMatch = /\bid\s*=\s*(["'])(.*?)\1/i.exec(match[2]);
   const controlId = idMatch ? idMatch[2].trim() : "";
   const labelText = controlId === "" ? "" : (labels.get(controlId) ?? "");
   if (ariaLabel === "" && text === "" && labelText === "") {
     throw new Error(`index.html ${tagName} has no accessible name`);
   }
   ```
   Keep the control-tag regex, the button text extraction and the no-controls error unchanged. A control with no `id`, an `id` with no matching label, or a matching label whose stripped text is empty still fails when `aria-label` and button text are also empty.
2. `check.mjs`, header and surrounding checks: leave the file header (`control names in index.html`) and all existing assertions unchanged. `node check.mjs` prints `ok` on plan-e's `index.html`.
3. Docs and other files: make no docs change. `README.md` line 46 states every control carries an accessible name and remains true. Do not touch `index.html`, `style.css`, `js/`, `serve.py`, `docs/` or any plan-d file. Record the frozen merge-target contract in this phase when it compresses; do not implement the merge.
4. Verification and compression: run the gates in **Tests**, commit, return the verification receipt, compress this file into `phases/done/E3r-shared-controller-panel-and-check-contract.md` as frozen contract only, and flip the E3r row in `full-plan.md` to `done`. Leave the `UT` row `ready` because it is the user-test phase, and report it.

**Callers / wiring to update:**
- `check.mjs` accessible-name scan - edited in place; `node check.mjs` is its only runner and no module imports it.
- `check.mjs` failure messages and control loop - preserved so E2's accessible-name check keeps its existing behavior.
- No page, controller, state, stylesheet or docs caller changes.

**Config / schema / migrations:**
- None. No configuration key, storage key, migration, schema or serialization field is added or changed.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: accessible-name scan accepts a non-empty associated `<label for="id">` for a control with an `id` beside `aria-label` and button text, keeping no-controls and missing-name failures.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change `js/app.js`, `js/main.js`, `js/scenarios.js`, `js/world.js`, `js/events.js`, `index.html`, `style.css`, `serve.py`, `README.md` or any `docs/` page on this branch.
- Do not add plan-d's scenario controls, scenario hooks, Replay button, slot controls, panel wrapper, readout counters, group labels, CSS rules or check assertions on plan-e's branch. Do not add a test function, fixture harness, parser dependency, build step or external asset. Test budget stays 0 new functions.
- Keep both scan failures: fail when `index.html` contains no control elements, and fail when a control has empty `aria-label`, empty button text and no non-empty associated `<label for="id">` text. Do not accept a label whose `for` does not match the control's `id`, whose text is empty after stripping tags and trimming, or an `aria-label` that is only whitespace. Do not weaken the existing `aria-label` or button-text checks.
- Do not merge, rebase or cherry-pick plan-d's branch or any other branch onto this branch, and never move commits between branches. The release merge owns `js/app.js`, `js/main.js`, `index.html`, `style.css` and `check.mjs` resolution, the controller and state union, and cross-branch combined-tree verification. E3r freezes that target shape only.
- Keep comments free of plan or phase names, history words and backstory. Do not edit a permanent file to name a plan or phase.
- Do not add timing assertions, accessible-name config, retained records, hashes or defensive re-checks.

**Tests:**
- New/changed/deleted: no test function is added or deleted (0/0). `check.mjs` is one inline assertion script; its accessible-name scan is widened in place. `node check.mjs` proves the existing plan-e controls still pass and no-controls and missing-name paths remain in code; proof that plan-d's `<label for>` controls pass the widened scan is the release merge's combined-tree verification, as the shared design states.
- Fast gate: `node check.mjs` (prints `ok` and exits 0), `node --check check.mjs`, `node --check` once per file in `js/`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: none. The browser load gate is not triggered because `index.html`, `js/` modules, `style.css` and `serve.py` are unchanged. The agent generation gate is not triggered because no agent or model file changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance. `node check.mjs` proves the widened scan still passes plan-e's controls and the fast gate proves the script and repository state are clean; the merged branch's combined-tree check belongs to the release merge.

**Completion checklist (gate):**
- [ ] Gate level `standard` requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `check.mjs` accessible-name scan accepts a non-empty associated `<label for="id">` for a control with an `id` beside `aria-label` and button text, and still fails on no controls, on a control with no `aria-label`, empty button text and no matching non-empty label, and on an empty or unmatched label.
- [ ] `node check.mjs` prints `ok`; no other product file changed; test budget respected with 0 functions added and 0 deleted.
- [ ] The merge-target controller, state, markup, style, replay and check contract is recorded as frozen in this phase, including the widened scan, one accumulator `clock.accumulator`, plan-e's mount `setPaused(initialPaused)` replacing plan-d's mount `setPaused(false)`, D3's Replay after Reset, and the `replayLoose` distinct-identifier rule.
- [ ] Fast phase gate passes; no conditional or slow gate was triggered.
- [ ] No docs page changed and `README.md` line 46 remains true; comments name no plan or phase and contain no history.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists with functions added/deleted stated.
- [ ] On passing evidence: compress this file into `phases/done/E3r-shared-controller-panel-and-check-contract.md` as frozen contract only, flip the E3r row in `full-plan.md` to `done`, leave the `UT` row `ready`, and report it because it is the user-test phase. Do not detail or implement plan-d D3.

**Exit:** `check.mjs` accepts a non-empty associated `<label for="id">` for controls with an `id` beside `aria-label` and button text while keeping the no-controls and missing-name failures, the merge-target controller, state, markup and check contract is frozen against plan-d D3, no other file changed, the gates pass, and the `UT` row is ready for the user test.
