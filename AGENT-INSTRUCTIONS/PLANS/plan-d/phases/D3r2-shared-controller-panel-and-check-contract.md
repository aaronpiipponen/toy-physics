## Phase D3r2 - Shared controller, panel and check contract

**Status:** active.
**Depends on:** D3r (done), D2r (done), D2 (done), D1 (done), and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md`. Earlier shared designs referenced by that design, including `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md` and the plan-d controller settlements, remain in force.
**Scope:** plan-d's half of the plan-e and plan-d D3 resolution. Add the single `setPaused(false)` call at mount in `js/app.js` and amend its doc comment, and freeze the merge-target controller, state, markup, style and check contract, the distinct `check.mjs` identifier rule and the D3 re-detail basis. Keep the four-counter `update(world)` and plan-d's own frame accumulator, and add no clock, step or fps counters, panel wrapper, group labels, readout counters or plan-e CSS. Do not re-detail or implement held D3 here.
**Gate level:** standard - changes one controller transition path in `js/app.js` with bounded runtime behavior and no durable format, security boundary or cross-plan contract change; targeted checks, fast gate and the triggered browser load gate prove it.
**Simplicity statement:** Mount makes one `setPaused(false)` call through the existing single paused transition path and adds no second paused flag, no DOM sync, no reduced-motion logic and no conditional mount path. D3r2 adds no test function, config key, retained record or merge-time code. The held D3 work is not patched in place and is re-detailed fresh after this phase.

**Current state (verified):**
- `js/app.js` lines 10 to 84: `mountApp(document, hooks)` wires Pause, Reset, `#preset-select`, save, load, export and import controls, defines `setPaused(paused)` at lines 25 to 30 (normalize with `Boolean`, write `Play` or `Pause` and `aria-pressed`, call `hooks.onTogglePause(nextPaused)`), and returns `{ update, setPaused, setSlots, setScenarioMessage }`. No `setPaused` call exists at mount. The doc comment at lines 3 to 9 describes `update(world)` four counters, `setPaused`, `setSlots` and `setScenarioMessage` and states no mount notification.
- `js/main.js` lines 28 to 31 hold `selectedPreset`, `paused`, `lastTime` and numeric `accumulator`. `rebuild()` at lines 33 to 40 builds through `createWorld(SEED, canvas.width, canvas.height)` plus `preset.build(world)` and resets `accumulator = 0`. `applyScenario(data)` at lines 108 to 115 validates through `deserializeScenario`, replaces `world`, resets `accumulator = 0`, calls `controller.setPaused(loaded.paused)` and clears the message. Hooks at lines 43 to 93 include `onReset`, `onSelectPreset`, `onTogglePause`, `onSaveScenario`, `onLoadScenario`, `onExportScenario` and `onImportScenario`. `frame()` at lines 126 to 143 accumulates elapsed time into numeric `accumulator`, runs up to five `stepWorld(world)` calls and ends with `controller.update(world)`.
- `index.html` lines 10 to 44 hold plan-d's `header.hud`, four-counter `section.readout`, empty `tools` and `camera` groups, Pause in `toggles`, and plan-d's controls in `scenarios` with `<label for="preset-select">`, `<label for="slot-name-input">`, `<label for="slot-select">` and `<label for="import-input">`. There is no `.panel` wrapper, no `.panel-label` span, no step or fps counter and no Replay button on plan-d's branch.
- `style.css` lines 1 to 65 hold plan-d's starting stylesheet: flex header with `display: contents` on `.readout` and `.panel-group`, `.counter`, element-level `button` and `button:focus-visible`. It has no `section.panel-group`, `.panel-label`, `[aria-pressed="true"]` or `button, select, input` rules.
- `check.mjs` lines 1 to 248 hold plan-d's inline assertions with top-level `const loose` at line 55 and `const savedPreset = PRESETS.find((preset) => preset.name === "Cloth drape");` at line 107, and no replay import or assertion yet.
- Sibling plan-e worktree `../plan-e` currently holds the accessible-name scan in `check.mjs` lines 117 to 133, which accepts only `aria-label` and button text. E3r's active phase specification widens that scan to accept a non-empty associated `<label for="id">` beside `aria-label` and button text while keeping the no-controls and missing-name failures. The widened scan is E3r's target contract and is not checked in on plan-e's branch yet. Plan-e's `js/app.js` returns `{ update, setPaused, setSelectedTool }` with six-counter `update(world, stepMs, fpsRate)` and mount `setPaused(initialPaused)`, and its `index.html` holds the panel wrapper, group labels and six counters.
- Held D3 is not yet aligned with the merge-target contract and is re-detailed fresh after D3r2 lands.

**Merge-target contract and D3 re-detail basis (frozen against plan-e, with the earlier shared designs in force):**
- App controller (`js/app.js`): at the release merge `mountApp(document, hooks)` returns `{ update, setPaused, setSelectedTool, setSlots, setScenarioMessage }`: plan-e's `update` and `setPaused`, plan-d's `setSlots` and `setScenarioMessage`, and plan-c's `setSelectedTool` per `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md`.
  - `update(world, stepMs, fpsRate)` writes plan-e's six counters inside the merged controller. On plan-d's branch alone `update(world)` keeps its four counters, including after D3r2.
  - `setPaused(paused)` is the single paused transition path: normalize `Boolean`, write the Pause label `Pause` or `Play` and `aria-pressed`, call `hooks.onTogglePause(nextPaused)`. D3r2's mount `setPaused(false)` call is the only mount notification on plan-d's branch and is replaced at merge by plan-e's single mount call `setPaused(initialPaused)` using plan-e's reduced-motion value. Pause click stays aria-derived; scenario load restores paused only through `controller.setPaused(loaded.paused)`.
  - Hooks union at merge: `onReset`, `onSelectPreset`, `onTogglePause`, `onSaveScenario`, `onLoadScenario`, `onExportScenario`, `onImportScenario`, `onReplayScenario`, plus plan-c's `onSelectTool` and `onCameraAction` in the full release merge. Plan-d owns the scenario controls, `setSlots`, `setScenarioMessage` and scenario hooks. Plan-e adds no scenario controls or hooks on its branch.
- State owner (`js/main.js`): at merge it owns plan-e's `clock`, `stepStats`, `fps` and frame-rate sampling plus plan-d's `selectedPreset`, `rebuild()`, `applyScenario()`, `runPreset`, `replayEvents` and `replayCursor`. There is one accumulator, plan-e's `clock.accumulator`. Plan-d's `rebuild()`, `applyScenario()` and `onReplayScenario()` reset `clock.accumulator = 0` at merge, while on plan-d's branch alone its numeric `accumulator` stays. Plan-d's `applyReplayEvents(world, replayEvents, replayCursor)` runs inside plan-e's `advanceClock` step callback before each timed `stepWorld(world)`. The frame ends with `controller.update(world, stepStats.stepMs, fps)`.
- Replay contract (plan-d D3): `applyReplayEvents(world, events, cursor)` in `js/events.js`; `replayScenario(record, width, height, targetTick)` in `js/scenarios.js`; run-preset and replay-queue state; `#replay-button` after `#reset-button`; `hooks.onReplayScenario()`. Replay reports `Reset the scenario before replaying.` after a load or import and otherwise replays a preset run from tick zero.
- Markup (`index.html`): plan-e's `<section class="panel" aria-label="Controls">`, visible `Readout` label and all six counters, four `section.panel-group` sections each with a `.panel-label` first child. The `scenarios` group then holds plan-d's controls in plan-d's order with Replay directly after Reset: preset label and select, Reset, Replay, slot controls, import, scenario message. Plan-c's buttons stay in `tools` and `camera`; Pause stays in `toggles`. Plan-d's `<select>` and `<input>` controls keep their `<label for="id">` labels as accessible names. Plan-d adds no panel wrapper, group labels or readout counters on its branch.
- Styles (`style.css`): plan-e's selector-based rules (`button, select, input`, `[aria-pressed="true"]`, `section.panel-group`, `.panel-label`, `.counter`, focus-visible) apply to plan-d's controls without a plan-d CSS edit. Plan-d adds no CSS on its branch. Plan-c's `touch-action: none` on `#scene` is kept at merge.
- Checks (`check.mjs`): one script whose merged content is the union of plan-e's E1 clock, catch-up cap and rolling-mean assertions and control accessible-name scan, plan-d's D1 preset builds, D2 serialization and validation, D3 fixture change (`savedPreset` from `Cloth drape` to `Opening`) and replay assertion, and plan-c's C2 assertions. No test functions. E3r's accessible-name scan accepts a non-empty associated `<label for="id">` for controls with an `id` beside `aria-label` and button text while still failing on no controls or a missing name. Every new top-level `const` or `let` in the merged script must avoid names already declared in the shared inline script. D3's replay assertion uses a distinct name such as `replayLoose` instead of the existing `loose`. Residual identifier collision in the combined tree belongs to the release merge pass.
- D3 re-detail basis: after D3r2 lands, held D3 is re-detailed fresh on plan-d's branch from current code and the shared design. D3 adds the Replay control and wiring including `#replay-button` directly after `#reset-button` and `hooks.onReplayScenario()`, the replay assertion using `replayLoose`, the `Opening` serialization fixture, and `docs/scenarios.md`. D3 does not add plan-e's clock, step or fps counters, `advanceClock`, panel wrapper, group labels or CSS. On plan-d's branch D3 keeps the four-counter `update(world)`, the numeric `accumulator` reset in `rebuild()`, `applyScenario()` and `onReplayScenario()`, and the mounted `setPaused(false)` path. The old D3 file is held and is not patched by D3r2.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md` - the shared design this resolution phase implements and freezes.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md` - the earlier controller and markup contract referenced by the shared design and kept at merge.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/done/D2r-controller-app-state-and-paused-transition.md` - the D2r controller contract, including its no-mount-call sentence that this phase amends.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/done/D3r-shared-world-base-and-serialization-seam-contract.md` - D3 scope kept intact and the release merge-only work.
- `js/app.js` lines 1 to 84 - the controller and the doc comment to amend.
- `js/main.js` lines 28 to 143 - state, `rebuild()`, `applyScenario()`, hooks and `frame()` that stay unchanged.
- `index.html` lines 10 to 44 and `style.css` lines 1 to 65 - plan-d's markup and stylesheet that D3r2 does not change.
- `check.mjs` lines 55 and 107 - the existing `loose` and `savedPreset` identifiers referenced by the distinct-identifier rule.
- `../plan-e/check.mjs` lines 117 to 133 and `AGENT-INSTRUCTIONS/PLANS/plan-e/phases/E3r-shared-controller-panel-and-check-contract.md` - plan-e's current accessible-name scan and E3r's target widened-scan contract.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` - the held D3 detail whose re-detail basis is frozen here; do not edit it in this phase.

**Build plan:**
1. `js/app.js`, `mountApp`: after the `update(world)` function declaration and immediately before `return { update, setPaused, setSlots, setScenarioMessage };`, add the single call `setPaused(false);`. It uses the existing `setPaused` transition path, writes the Pause label `Pause` and `aria-pressed="false"`, and calls `hooks.onTogglePause(false)` once during mount. No other `hooks.onTogglePause` call exists at mount, and `js/main.js` needs no change because its hook assigns `paused = nextPaused` and `paused` is already declared as `false` before `mountApp` is called.
2. `js/app.js`, doc comment (lines 3 to 9): keep the description of `update(world)`, `setPaused(paused)`, `setSlots(names)` and `setScenarioMessage(text)`, and state that mount calls `setPaused(false)` once, the only `hooks.onTogglePause` call during mount. Keep the file header line 1 unchanged.
3. `js/main.js`: no edit. Keep the four-counter `controller.update(world)` call, numeric `accumulator` and its resets, the existing hooks and the existing frame loop.
4. `index.html`, `style.css`, `check.mjs`, `js/scenarios.js`, `js/events.js`, `js/world.js`, docs and README: no edit. Do not add the panel wrapper, group labels, step or fps counters, plan-e CSS or the Replay control in this phase.
5. Freeze the merge-target contract, distinct `check.mjs` identifier rule and D3 re-detail basis in this phase. Do not edit the held D3 file.
6. Verification and compression: run the gates in **Tests**, commit, return the verification receipt, compress this file into `phases/done/D3r2-shared-controller-panel-and-check-contract.md` as frozen contract only, and flip the D3r2 row in `full-plan.md` to `done`. Leave D3 `planned` with its phase file `-` for `REVIEW AND ADVANCE` to promote and re-detail fresh on this branch.

**Callers / wiring to update:**
- `js/main.js` `onTogglePause(nextPaused)` hook at lines 51 to 53 - receives the single `setPaused(false)` mount call and assigns `paused = false`; no code change.
- `js/main.js` `applyScenario(data)` line 113 - keeps restoring a loaded scenario's paused state through `controller.setPaused(loaded.paused)` and the single paused path.
- `js/app.js` Pause click listener lines 31 to 34 - unchanged aria-derived call through `setPaused`.
- No other caller, markup, stylesheet, check or docs wiring changes.

**Config / schema / migrations:**
- None. No configuration key, storage key, migration, serialization field or replay record change.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: mount calls `setPaused(false)` once through the existing single paused path and the doc comment states that mount call.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not add a second paused flag, DOM sync, media-query check, reduced-motion branch, conditional mount call or second `hooks.onTogglePause` mount notification in `js/app.js`. `setPaused` stays the single writer of the Pause label and `aria-pressed`, and `hooks.onTogglePause` stays the single paused-change notification.
- Do not change `update(world)` away from the four counters, and do not add clock, step or fps counters, `advanceClock`, `recordStepMs`, `js/clock.js` or frame-rate sampling on plan-d's branch. Keep `js/main.js`'s own numeric `accumulator` and its resets in `rebuild()` and `applyScenario()`.
- Do not add plan-e's `.panel` wrapper, `.panel-label` spans, readout `Readout` label, extra counters or selector-based CSS on plan-d's branch. Do not touch `style.css`.
- Do not add the Replay button, `#replay-button`, replay hook, replay assertion, `replayLoose`, `Opening` fixture change or `docs/scenarios.md` in D3r2; those belong to held D3, which is re-detailed fresh after this phase. Do not edit `check.mjs` or the held D3 file.
- Do not add a test function, dependency, build step, external asset or absolute path. Test budget stays 0 new functions.
- Do not merge, rebase or cherry-pick plan-e's branch or any other branch onto plan-d's branch, and never move commits between branches. The release merge owns `js/app.js`, `js/main.js`, `index.html`, `style.css` and `check.mjs` resolution, the controller and state union, and cross-branch combined-tree verification.
- Keep comments and doc comments present-tense, free of plan or phase names, history words and backstory. The doc comment states the mount `setPaused(false)` call as current behavior.
- Do not add retained records, hashes, config keys or defensive re-checks.

**Tests:**
- New/changed/deleted: no test function is added or deleted (0/0). `check.mjs` stays unchanged and its existing assertions prove the serialization, preset, event and scenario contract has no regression.
- Fast gate: `node check.mjs` (prints `ok` and exits 0), `node --check` once per file in `js/` and for `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load gate, because `js/app.js`, a page module, changed. No other conditional gate is triggered because `index.html`, `style.css`, `serve.py` and agent generation files do not change. Take the `toy-physics-serve` lock, start `python3 serve.py --port 8912` from this worktree with its own PID captured and a log under `/tmp/opencode` (port from `AGENT-INSTRUCTIONS/LOCAL/user-test.json`), and verify at desktop 1280x800 and phone 390x844 with zero console errors:
  - the page loads with `Opening` selected, the Pause button showing `Pause` and `aria-pressed="false"`, the counters moving, and the mount's single `setPaused(false)` call leaving the page playing;
  - **Pause** toggles to `Play` and `aria-pressed="true"` and stops ticks, and **Play** resumes through the same path;
  - choosing a preset and **Reset** rebuild the selected preset at tick zero and keep the paused state;
  - saving a paused scenario in a slot and loading it restores the paused state and Pause button through `controller.setPaused(loaded.paused)`;
  - inspect screenshots at both widths, stop only the server PID this session started, confirm the port no longer answers, and release the lock.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance. The fast gate proves the repository stays consistent, and the browser load gate proves the mounted Pause state, Pause toggle, preset and Reset paths and loaded paused restoration work with the single mount call.

**Completion checklist (gate):**
- [ ] Gate level `standard` requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/app.js` calls `setPaused(false)` exactly once at mount through the existing single paused transition path, with no other `hooks.onTogglePause` call at mount, and its doc comment states that mount call in present-tense prose.
- [ ] `update(world)` still writes the four counters, `js/main.js` keeps its numeric `accumulator` and `controller.update(world)` call, and no clock, step or fps counter, panel wrapper, group label, readout counter, CSS rule, Replay control or check change was added.
- [ ] The merge-target controller, state, markup, style and check contract, the distinct `check.mjs` identifier rule with `replayLoose`, and the D3 re-detail basis (including Replay wiring) are recorded as frozen in this phase.
- [ ] Fast phase gate passes, the browser load gate passes at desktop 1280x800 and phone 390x844 with zero console errors and screenshots inspected, and the server PID and lock are released. No slow gate was triggered.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 functions added and 0 deleted.
- [ ] No docs page or README changes; comments name no plan or phase and contain no history.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists with functions added/deleted stated.
- [ ] On passing evidence: compress this file into `phases/done/D3r2-shared-controller-panel-and-check-contract.md` as frozen contract only, flip the D3r2 row in `full-plan.md` to `done`, leave D3 `planned` with its phase file `-`, and report it. `REVIEW AND ADVANCE` promotes D3 and re-details it fresh on plan-d's branch from the shared design and current code.

**Exit:** `js/app.js` calls `setPaused(false)` once at mount and documents it, plan-d's four-counter `update(world)` and numeric accumulator stay intact, the merge-target controller, state, markup, style and check contract with the `replayLoose` identifier rule and D3 re-detail basis is frozen, no other file changed, the gates pass, and D3 is left `planned` for a fresh re-detail on plan-d's branch.
