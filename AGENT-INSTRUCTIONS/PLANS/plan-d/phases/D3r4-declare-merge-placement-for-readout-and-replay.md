## Phase D3r4 - Declare merge placement for readout and replay

**Status:** active.
**Depends on:** D3r3 (`phases/done/D3r3-events-module-for-pin-and-unpin.md`), done on this branch. Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md`. Held phase: D3 (`phases/D3-deterministic-replay-and-scenario-stats.md`), retained in D3r3's scope and held for this resolution.
**Scope:** detail-only. Amend the held D3 phase document so its readout and Replay button steps state the merge placement from the shared design. No product code, markup, style, test or `docs/` page changes in this phase. The stats writes and the button do not exist on this branch yet, because D3 creates them, so there is no code to mark. This phase sits directly before held D3, which returns to `planned` with its `Phase file` entry cleared and is re-detailed fresh after this phase lands.
**Gate level:** minimal - one plan document edit with no runtime, UI or test behaviour change.
**Simplicity statement:** Nothing is added to the product. The phase does not build the readout, the button, a Simulation group or any merge collapse on this branch, and does not move D3's provisional placement. The collapse and the button move are release merge work named in the shared design, not steps of D3 or of this phase.

**Current state (verified):**
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` - the held D3 detail. Step 5 (lines 50-53) wires `#replay-button` and writes `#stats-bodies`, `#stats-particles` and `#stats-ticks` in `update(world)`. Step 6 (line 54) places the button inside the `scenarios` group after `#import-file` and adds `section.readout` after the scenarios group. Step 7 (line 55) records that no style rule changes. The Rules section (lines 86-96) and the Acceptance test (lines 104-109) state the own-branch placement with no merge placement.
- `index.html:15-37` on this branch - the `scenarios` group holds `#preset-select` through `#import-file`, followed by `#scenario-message`. There is no `#replay-button`, no `section.readout`, no `#stats-*` output and no Simulation group. Pause and Reset sit after `#scenario-message` at `index.html:38-39`.
- `js/app.js:97-102` on this branch - `update(world)` writes the four HUD counters (`counter-tick`, `counter-bodies`, `counter-particles`, `counter-constraints`). No stats write exists to mark.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md` - at the release merge there is one readout region, plan-e's `section.panel-group[data-group=readout]` with the six `counter-*` outputs. D3's provisional `section.readout` collapses into it, the three `#stats-*` outputs drop, the surviving outputs keep the `counter-*` ids, one merged `update` writes each quantity once, and `#replay-button` moves into the Simulation controls group beside Pause and Reset. The button is found by id in `mountApp`, so the move changes no wiring, and `hooks.onReplay` into `#scenario-message` survives the merge unchanged.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md` - the merge placement this phase writes into D3, and the release merge steps it assigns outside D3.
- `phases/D3-deterministic-replay-and-scenario-stats.md` - the Scope paragraph (line 5), Build steps 5, 6 and 7 (lines 50-55), Callers / wiring (lines 63-68), Touched files (lines 75-84), Rules / MUST NOT (lines 86-96), Tests (lines 98-102), Acceptance test (lines 104-109) and Completion checklist (lines 111-123), so each amendment lands in the section that already states that step.
- `index.html:15-39` and `js/app.js:97-102` on this branch - confirmation that no stats output, button or Simulation group exists yet for this phase to mark.

**Build plan:**
1. `phases/D3-deterministic-replay-and-scenario-stats.md`, Scope paragraph (line 5) - append exactly this sentence at the end of the Scope paragraph, after the sentence ending "No other event type, no pointer recording, no recording persistence in saved scenarios, and no change to preset builds, serialization shape, or save and load behavior.":
   "At the release merge the provisional readout collapses into the one readout group of the polish plan, the three `#stats-*` outputs drop, the surviving outputs keep their `counter-*` ids, one merged update writes each counter quantity once, and `#replay-button` moves into the Simulation controls group beside Pause and Reset."
   No other Scope text changes. Every D3 behaviour in the paragraph stays as written.
2. `phases/D3-deterministic-replay-and-scenario-stats.md`, Build step 5 (line 53) - append exactly this sentence at the end of the third bullet, after "`String(world.tick)` to `#stats-ticks`. The stats readout is a second view of the same world fields the HUD counters show; it adds no stored state.":
   "On this branch those three writes are the stats readout. At the release merge they collapse into the existing counter writes for the same quantities, so the merged `update` writes each quantity once, and the `#replay-button` listener through `hooks.onReplay` into `#scenario-message` survives the merge unchanged."
   The wiring code in the bullet is unchanged.
3. `phases/D3-deterministic-replay-and-scenario-stats.md`, Build step 6 (line 54) - append exactly this sentence at the end of the step, after "No other markup changes.":
   "On this branch the button sits in the `scenarios` group because this tree has no Simulation group, and the readout sits in its own `section.readout`. At the release merge the button moves into the Simulation controls group beside Pause and Reset and the readout section collapses into the `section.panel-group[data-group=readout]` group, with the `#stats-*` outputs dropped and the `counter-*` ids surviving. `mountApp` finds the button by id, so the move changes no wiring."
   The markup in the step is unchanged.
4. `phases/D3-deterministic-replay-and-scenario-stats.md`, Rules / MUST NOT - append exactly these two bullets at the end of the list, after the bullet ending "describes only the built behavior.":
   - "D3 lands the provisional readout and scenarios-group button placement on this branch for its own gates. MUST NOT build a Simulation group, suppress the `#stats-*` outputs, or collapse the readout on this branch. The collapse and the button move are release merge work per `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md`."
   - "At the release merge there is one readout region and one update writes each counter quantity once. MUST NOT keep a second readout section, a duplicate `#stats-*` output or a duplicate counter write after that merge."
5. `phases/D3-deterministic-replay-and-scenario-stats.md`, Acceptance test (lines 104-109) - append exactly this bullet at the end of the list, after the bullet ending "then click Replay again and confirm `Replayed scenario.`":
   - "Confirm this branch acceptance covers only the provisional placement: the Replay button in the `scenarios` group and the stats readout matching the HUD counters. The merged single readout and the button in the Simulation group are checked at the release merge, not in this phase."
   No existing acceptance bullet changes.
6. Confirm by reading the diff that the only file changed is the D3 phase document and the only changes are the five amendments above. No edit to product code, `index.html`, `style.css`, `check.mjs`, any test, `docs/scenarios.md` (D3 creates it later) or any other `docs/` page.
7. Docs pages: none created, updated or deleted in this phase. D3's own step 9 creates `docs/scenarios.md` when D3 is re-detailed and implemented.

**Callers / wiring to update:**
- None in product code. `mountApp(document, hooks)`, `update(world)` and the scenario handlers keep their signatures and lines on this branch, because the stats writes and the button do not exist yet.
- `phases/D3-deterministic-replay-and-scenario-stats.md` - the five amendments in steps 1 to 5 are the only wiring this phase updates. D3's Callers / wiring section, Touched files list, Tests section and Completion checklist keep their current text, because D3's own-branch build, files and gates are unchanged.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none added by this phase. D3's retained records stay as its detail states them.

**Touched files:**
<!-- touched-files:start -->
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` - changed: Scope, Build steps 5 and 6, Rules / MUST NOT and Acceptance test gain the merge placement sentences from the shared design
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change any product code, markup, style, test, script or `docs/` page. The diff touches the D3 phase document only.
- MUST NOT change D3's provisional placement, its step wording beyond the appended sentences, its file list, its gates or its saved-scenario version 1 rule.
- MUST NOT move the collapse, the button move or the merged both-widths readout check into a D3 step. Those are release merge work per the shared design.
- MUST NOT create a Simulation group, a `#stats-*` output or a `#replay-button` on this branch in this phase. D3 creates the button and the outputs when it is implemented.
- MUST NOT mark D3 done, flip its row to `done`, or detail any phase after the amendments.

**Tests:**
- New/changed/deleted: none. Zero new test functions and zero changed test functions, within REPO-RULES §3a. No code changes, so no new test is justified.
- Fast gate: re-read the amended sections of the D3 phase document against the shared design, and run `git diff --check`. This is a documentation-only change to a plan file, so the documentation-only part of the gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md` applies. The `node --check`, `node check.mjs` and browser load commands do not apply, because no `js/` module, page, stylesheet or server file changes.
- Conditional gates: none. The browser load gate does not apply for the reason above, and the agent generation gate does not apply because no agent material changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required - automated phase gates prove acceptance.
- Not required - automated phase gates prove acceptance. The gate above shows the D3 document carries the merge placement in Scope, Build steps 5 and 6, Rules / MUST NOT and Acceptance test, and the diff read shows no other file changed.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a for `minimal` are satisfied: the amended D3 sections are re-read for accuracy against current code and the shared design.
- [ ] The D3 Scope paragraph ends with the sentence from step 1, Build step 5 ends with the sentence from step 2, and Build step 6 ends with the sentence from step 3, each matching its step text exactly.
- [ ] The D3 Rules / MUST NOT list ends with the two bullets from step 4, and the Acceptance test ends with the bullet from step 5.
- [ ] The diff touches the D3 phase document only, and D3's provisional placement, file list, gates and version 1 rule are unchanged.
- [ ] Named tests pass: no test file changes, and `git diff --check` passes.
- [ ] Test budget respected (REPO-RULES §3a): zero test functions added, changed or deleted. The receipt reports functions added and deleted as 0 and 0.
- [ ] Fast phase gate passes. No conditional gate applies, for the reasons in Tests. Slow gates: none.
- [ ] The named docs pages are updated in this change: no `docs/` page changes, because D3 creates `docs/scenarios.md` when it is implemented, and nothing in the amendments refers to a plan in a permanent file.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists. Separate acceptance is not required, so no acceptance evidence beyond the gates applies.
- [ ] On passing evidence: compress this file into `phases/done/D3r4-declare-merge-placement-for-readout-and-replay.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote held D3 to `active`, restore its `Phase file` entry, re-detail it from current code with these amendments in place, and hand it to implementation.

**Exit:** the held D3 detail states the merge placement in its Scope, Build steps 5 and 6, Rules / MUST NOT and Acceptance test, while D3 still lands its provisional readout and scenarios-group button placement on this branch for its own gates, and no product behaviour changes.
