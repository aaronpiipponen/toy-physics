## Phase E5r - Declare panel-group rules generic

**Status:** active.
**Depends on:** E4 (`phases/done/E4-grouped-panel-and-visible-control-states.md`), which froze the grouped side panel and its selector-generic presentation rules.
**Scope:** a declaration comment in `style.css` recording that the panel-group rules apply by selector to every panel group in the header sequence. This phase changes no rule value, no markup, no script and no behaviour on this branch.
**Gate level:** minimal - a comment-only edit to one stylesheet. No rule, selector or declaration changes, so runtime behaviour cannot change.
**Simplicity statement:** this phase adds one comment and nothing else. It adds no rule for any group named by id or `data-group`, no new selector and no defensive re-check. The merged group order and the placement of the camera group after the Simulation group are release merge work and stay outside this phase.

**Current state (verified):**
- `style.css:32-36` - `.panel-group` gives every group a column layout with an 8px gap. The selector names the class only.
- `style.css:38-42` - `.panel-group + .panel-group` gives visible separation between successive groups. The selector names no group.
- `style.css:44-49` - `.panel-group-label` styles the visible label text of any group.
- `style.css:70-75` - `button, select, input` carries `min-height: 40px` for every control of those elements.
- `style.css:77-80` - `[aria-pressed="true"]` sets background `#5a1e9c` and border `#a98ae0` on any pressed control.
- `index.html:10-24` - `header.hud` on this branch holds the readout group led by `h2.panel-group-label` "Counters" and the controls group (`aria-label="Simulation controls"`) led by `h2.panel-group-label` "Simulation", holding Pause and Reset.
- The shared design `PLANS/shared/plan-e-coding-done+plan-c-C2.md` records the merged group order at the release merge: readout ("Counters"), tools ("Tools"), controls ("Simulation"), camera ("Camera"). Each group carries an `aria-label` and a visible `h2.panel-group-label` as its first child, and the rules above already cover each group with no per-group rule.

**Read first (do not invent):**
- `style.css` lines 32 to 80 - the exact generic rules this phase declares, and the lines the comment sits above.
- `index.html` lines 10 to 24 - the two groups on this branch and their first-child labels.
- `phases/done/E4-grouped-panel-and-visible-control-states.md` - the frozen panel contract this phase declares and does not change.
- `PLANS/shared/plan-e-coding-done+plan-c-C2.md` - the merged group order and labels, and the statement that this plan needs no behaviour or markup change.

**Build plan:**
1. `style.css`, immediately above the `.panel-group` rule at line 32 - add exactly this comment line:

   ```css
   /* The panel-group rules apply to every group in the header sequence. */
   ```

   Nothing else in `style.css` changes. No rule value, selector or declaration is added, removed or edited.
2. No other file changes. `index.html`, `js/app.js`, `js/main.js`, `js/render.js`, `check.mjs` and every other `js/` file stay untouched. No markup joins this branch, and no group is added, moved or relabelled.
3. No test changes and no `docs/` page is created, updated or deleted. `README.md` and `docs/requirements.md` state no presentation detail this phase changes, and the comment names no plan or phase.

**Callers / wiring to update:**
- None. A CSS comment has no caller, and the generic rules already reach every group in the sequence with no wiring change.

**Config / schema / migrations:**
- None.
- Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `style.css` - changed: one declaration comment above the `.panel-group` rule stating that the panel-group rules apply to every group in the header sequence.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency or external asset, and no absolute asset path.
- No rule value, selector or declaration change in `style.css`. The only edit is the comment in step 1.
- No markup, script, simulation or canvas-drawing change. Behaviour on this branch is identical after the phase.
- No rule naming a group by id or by `data-group` value, and no per-group copy of a generic rule.
- The merged group placement, including the camera group after the Simulation group, is release merge work. This phase does not move or add markup to achieve it.
- The comment names no plan, phase or other plan's control.

**Tests:**
- New/changed/deleted: none. Zero new test functions and no adapted test. The edit changes no behaviour, and `check.mjs` on this branch already covers the accessible-name and clock behaviour beside the panel. A comment assertion would prove the comment text and nothing about the playground (REPO-RULES section 3a).
- Fast gate: `git diff --check`, plus re-reading the changed `style.css` block for accuracy.
- Conditional gates: none. The browser load gate runs when the page, a `js/` module, the stylesheet or the server changes in a way that can affect rendering. A CSS comment changes no computed style, so no browser run is required.
- Slow gate: none.

**Acceptance test:**
- Executor: agent.
- Re-read `style.css` lines 30 to 50 and confirm the comment from step 1 sits immediately above the `.panel-group` rule and that every rule value and selector around it matches the verified state above.
- Run `git diff --check` and confirm it prints nothing. Run `git diff` for `style.css` and confirm the only change is the added comment line.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] The declaration comment sits immediately above the `.panel-group` rule in `style.css`, worded exactly as step 1 gives it.
- [ ] The `style.css` diff contains that one comment line and nothing else. No rule, selector or declaration changed.
- [ ] No markup, script, test or `docs/` file changed.
- [ ] Test budget respected (REPO-RULES section 3a), with zero new test functions. The receipt reports functions added and deleted.
- [ ] `git diff --check` passes and the changed block was re-read for accuracy.
- [ ] Safety commit on branch `plan-e`.
- [ ] Revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/E5r-declare-panel-group-rules-generic.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** `style.css` declares that its panel-group rules apply to every group in the header sequence, with the grouped panel, its rules and its behaviour on this branch otherwise identical to the state E4 froze.
