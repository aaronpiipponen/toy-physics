## Phase C2r2 - Tools group label

**Status:** active.
**Depends on:** C1 (`phases/done/C1-canvas-presentation-and-drag-interaction.md`), which landed the tools group and its Drag button on this branch.
**Scope:** the visible `h2.panel-group-label` "Tools" as the first child of the existing tools group in `index.html` on this branch, carrying the class only, plus one binding-design sentence in `full-plan.md` recording the merged group order and the visible "Camera" label for the group C2 adds. No style rule is copied onto this branch, no landed markup moves, and no script changes.
**Gate level:** standard - a bounded markup change whose visible element is unstyled on this branch by design, plus a browser proof. No simulation, state, config or security seam changes.
**Simplicity statement:** this phase adds one heading element with a class and one sentence to the plan. It copies no E4 style rule, because the `.panel-group-label` styling arrives at the release merge with the polish plan's stylesheet. It adds no pressed-state styling, because `[aria-pressed="true"]` on the polish branch already renders a selected tool. It does not group Pause and Reset, move the tools group, or place the camera group, because the merged placement is release merge work.

**Current state (verified):**
- `index.html:15-17` on this branch - `<section class="panel-group" data-group="tools" aria-label="Tools">` holds one button, `<button id="drag-tool-button" type="button" data-tool="drag" aria-pressed="true">Drag</button>`. The section has no first-child heading.
- `index.html:10-19` - `header.hud` holds the four counters, then the tools group, then the ungrouped Pause and Reset buttons. The tools group already sits after the counters, where the merged order puts it.
- `js/app.js:11-18` - `mountApp(document, hooks)` collects `button[data-tool]` into `toolButtons` and `renderToolState()` sets `aria-pressed` from `selectedTool`, starting at `"drag"`. The new heading is not a `button[data-tool]` and cannot enter that collection.
- `style.css` on this branch carries no `.panel-group-label` rule. The heading renders with the browser default heading style on this branch until the merge brings the polish plan's rule (12px, weight 600, color `#a3a4b8`).
- Reference element for structure and class: the first-child `h2.panel-group-label` elements in the readout and Simulation groups on the polish branch (`index.html` lines 12 and 21 there, frozen by E4). `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` records that no reference element has user acceptance yet, so this phase copies the structure and class of that element and proposes no new reference.
- The shared design `PLANS/shared/plan-e-coding-done+plan-c-C2.md` records the merged group order at the release merge: readout ("Counters"), tools ("Tools"), controls ("Simulation", holding Pause and Reset), camera ("Camera", six plain camera buttons with no `data-tool` and no pressed state). On this branch alone, C2 adds the camera group right after the tools group, because Pause and Reset are ungrouped here.

**Read first (do not invent):**
- `index.html` lines 10 to 19 - the tools group, its `aria-label`, and the Drag button the heading precedes.
- `js/app.js` lines 11 to 18 - the `button[data-tool]` collection and `renderToolState()`, which the heading must stay outside.
- `style.css` - confirm no `.panel-group-label` rule exists on this branch and none is added.
- `PLANS/shared/plan-e-coding-done+plan-c-C2.md` - the merged group order, labels, pressed-state rule and the release merge placement this phase does not perform.
- `full-plan.md`, C2 scoped entry and binding design rules - the entry step 3 extends.

**Build plan:**
1. `index.html`, inside `<section class="panel-group" data-group="tools" aria-label="Tools">` - insert as its first child, before the Drag button:

   ```html
   <h2 class="panel-group-label">Tools</h2>
   ```

   The section keeps its class, `data-group` and `aria-label` exactly. The Drag button keeps its id, `data-tool="drag"` and `aria-pressed="true"` exactly. Nothing else in `index.html` changes, and no style attribute is added.
2. No other product file changes. `style.css`, `js/app.js`, `js/main.js`, `js/render.js`, `js/interaction.js` and `check.mjs` stay untouched on this branch. No E4 rule (`.panel-group`, `.panel-group-label`, the adjacent-group rule or `[aria-pressed="true"]`) is copied here.
3. `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md`, binding design rules - add one bullet recording the merged panel settlement from the shared design:

   > Merged panel groups (pair `plan-e-coding-done+plan-c-C2`, shared design `PLANS/shared/plan-e-coding-done+plan-c-C2.md`): at the release merge `header.hud` holds the readout group ("Counters"), the tools group ("Tools"), the Simulation controls group ("Simulation", holding Pause and Reset) and the camera group ("Camera") in that order, and the merge places the camera group after the Simulation group. The camera group C2 adds carries `aria-label="Camera"` and a first-child `h2.panel-group-label` "Camera" holding six plain camera buttons with no `data-tool` and no pressed state. On this branch alone C2 adds that group right after the tools group. The selected tool keeps `aria-pressed="true"` through `renderToolState()`, and the polish plan's `[aria-pressed="true"]` rule renders it at the merge.

   This bullet is the record the later C2 detailing reads. No other `full-plan.md` text changes in this phase, and the C2 status row stays `planned` with no phase file until C2r2 completes and C2 is re-detailed.
4. No `docs/` page is created, updated or deleted. `docs/interaction.md` is written by C3 for the tools, camera, toggles and keyboard controls as built, and this phase changes no behaviour that page describes. `README.md` and `docs/requirements.md` state no panel-label detail this phase changes.

**Callers / wiring to update:**
- None. The heading carries no id and is not a `button[data-tool]`, so `mountApp` in `js/app.js` and `renderToolState()` need no change. The tools group section and the Drag button keep every attribute they hold today.

**Config / schema / migrations:**
- None.
- Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `../plan-c/index.html` - changed: `h2.panel-group-label` "Tools" inserted as the first child of the tools group, before the Drag button. Paths are relative to the plan-c worktree root on branch `plan-c`.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` - changed: one binding-design bullet recording the merged group order, the merge placement of the camera group after Simulation, and the visible "Camera" label for the group C2 adds.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency or external asset, and no absolute asset path.
- No style copied onto this branch: `style.css` stays untouched, and the heading carries the class `panel-group-label` and nothing else. The unstyled default heading look on this branch is the intended state until the merge.
- No landed markup moves. The tools group stays after the counters, the Drag button stays first inside the group after the new heading, and Pause and Reset stay ungrouped on this branch.
- No camera markup, no Pause or Reset grouping and no merged-order placement in this phase. The camera group after Simulation is release merge work.
- No `data-tool`, `aria-pressed` or id on the heading, and no change to `renderToolState()` or any tool button attribute.
- No simulation, event, rendering or interaction behaviour change.
- Permanent comments and markup name no plan or phase. This phase adds no comment.

**Tests:**
- New/changed/deleted: none. Zero new test functions. `check.mjs` on this branch is a headless world check with no HTML assertion, and the behaviour this phase changes is the presence, position and class of one visible heading, which the browser proof in the acceptance test observes directly in the DOM (REPO-RULES section 3a).
- Fast gate: `node check.mjs`, `node --check` once per `js/` file on this branch, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because `index.html` changes. One width (960 by 540) suffices on this branch, because the heading carries no styling here and no layout rule depends on width until the merge. The phone-width panel check with all merged groups landed is a release merge check from the shared design, not this phase.
- Slow gate: none.

**Acceptance test:**
- Executor: agent.
- Run `node check.mjs` on this branch and confirm it prints `ok`.
- Serve the plan-c worktree root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock, stopping only the server this session started, by its own PID. At 960 by 540, confirm the page loads with zero console errors and the counters move.
- DOM proof: confirm `section.panel-group[data-group="tools"]` has `aria-label="Tools"` and its first element child is an `h2` with class `panel-group-label` and text `Tools`, beside its reference structure (the first-child label pattern of the polish branch groups). Confirm the Drag button is the next element in the group, still carries `data-tool="drag"` and `aria-pressed="true"`, and clicking it changes nothing. Confirm no element in the tools group other than the tool buttons carries `aria-pressed`.
- Objective comparison: read the computed font size and weight of the new heading and confirm it matches the browser default `h2` values on this branch (the class has no rule here), and that `style.css` has no `.panel-group-label` rule. The styled 12px look is merge work and is not measured here.
- Confirm `git diff` on this branch touches only `index.html` (the one heading line) and the one `full-plan.md` bullet, with Pause and Reset still ungrouped and no camera group present.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] The tools group in `index.html` starts with `h2.panel-group-label` "Tools", and the section attributes and the Drag button attributes are unchanged.
- [ ] `style.css` and every `js/` file on this branch are untouched, and no E4 rule was copied.
- [ ] The `full-plan.md` merged-panel bullet matches step 3, and the C2 row remains `planned` with no phase file.
- [ ] Browser load shows zero console errors, moving counters, the heading as the group's first child, and the Drag button still selected.
- [ ] Named tests pass with zero new test functions (REPO-RULES section 3a). The receipt reports functions added and deleted.
- [ ] Fast phase gate and the browser load conditional gate pass. No slow gate ran.
- [ ] No `docs/` page is stale or wrong from this change, and none was needed.
- [ ] Safety commit on branch `plan-c`.
- [ ] Revision-bound verification receipt exists, with the browser DOM proof recorded.
- [ ] On passing evidence: compress this file into `phases/done/C2r2-tools-group-label.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** the tools group on this branch is led by the visible "Tools" label its merged form carries, still selected on Drag, with the merged group order and the "Camera" label recorded for the C2 detailing that follows.
