## Phase D3r7 - Provisional stats readout under the Stats toggle

**Status:** active.
**Depends on:** D3r6 (`phases/done/D3r6-world-size-and-replay-invalidation.md`), held D3 (`phases/D3-deterministic-replay-and-scenario-stats.md`, detailed and not implemented), shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C3+plan-d-D3.md`, and its extension base `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md` as recorded in `phases/done/D3r4-declare-merge-placement-for-readout-and-replay.md` (not contradicted by this phase).
**Scope:** detail amendment only. This phase amends the held D3 detail so D3 states that its `section.readout` spans and `#stats-*` writes are provisional pre-merge duplicates that collapse at the release merge and are covered by plan-c's Stats toggle post-collapse. It changes no product code, markup, style, test or `docs/` page on this branch. Plan-d branch markup, ids and writes are unchanged pre-merge. Held D3 returns to `planned` behind this row in `full-plan.md` (its `Phase file` cleared) and is re-detailed fresh after this resolution lands.
**Gate level:** minimal - documentation-only amendment to a held phase detail. No runtime behaviour, config, schema or test changes. The documentation gate applies: changed files re-read plus `git diff --check`.
**Simplicity statement:** one amendment pass over the held D3 detail. No Stats toggle is built on this branch, no hide scope is added to the provisional readout, and no second update function is created. Coverage by the Stats toggle follows at the merge because the provisional outputs drop and their quantities survive only as the `counter-*` nodes the toggle already collects.

**Current state (verified):**
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` build step 5 (line 58) - `update(world)` writes `String(world.bodies.length)` to `#stats-bodies`, `String(world.particles.length)` to `#stats-particles` and `String(world.tick)` to `#stats-ticks` beside the four counter writes, and states that at the release merge those writes collapse into the existing counter writes so the merged `update` writes each quantity once, with the `#replay-button` listener surviving unchanged.
- Held D3 build step 6 (line 59) - `index.html` gains `<section class="readout" aria-label="Scenario stats">` with the three `.counter` spans wrapping `#stats-bodies`, `#stats-particles` and `#stats-ticks` after the scenarios group and before `#scenario-message`, and states that at the release merge the section collapses into `section.panel-group[data-group=readout]`, the `#stats-*` outputs drop, and the `counter-*` ids survive.
- Held D3 Rules (lines 103-104) - the provisional placement lands on this branch for its own gates, MUST NOT build a Simulation group, suppress the `#stats-*` outputs, or collapse the readout here, and at the merge MUST NOT keep a second readout section, a duplicate `#stats-*` output or a duplicate counter write.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C3+plan-d-D3.md:10-32` - at the release merge exactly one readout region exists, the polish plan's readout group holding `counter-tick`, `counter-bodies`, `counter-particles` and `counter-constraints`. The provisional `section.readout` and `#stats-*` outputs exist on plan-d's branch only, pre-merge, for its own gates. Plan-c C3's Stats toggle collects `.counter` elements at mount and hides or shows every collected element. At the merge that collection is the one readout group's counter spans, so toggling Stats off hides the readout including the quantities item 52 shows, by identity and not by a separate scope rule. There is no state where scenario stats stay visible while the HUD counters are hidden. `update(world)` keeps writing the counters whether hidden or not.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C3+plan-d-D3.md:34-44,55-60` - one merged `update(world)` writes each quantity once to the `counter-*` nodes, the `#stats-*` writes drop at the merge, and neither resolution phase creates a second update function. D3r7 amends D3's detail to state the provisional-duplicate and Stats-toggle coverage above, consistent with what D3r4 recorded. Plan-d branch markup, ids and writes are unchanged pre-merge.
- `phases/done/D3r4-declare-merge-placement-for-readout-and-replay.md:8-10` - the earlier detail-only resolution already recorded the readout collapse and the Simulation group button move in the held D3 detail. This phase extends that record with the Stats toggle coverage. It does not restate or alter the button move.
- Pair partner held phase: plan-c `C3` (`../plan-c/phases/C3-trails-toggles-and-keyboard-control.md`) build step 4 collects `.counter` elements at mount and hides them on the `stats` flip. Its partner resolution `C3r` on plan-c amends that detail. This phase reads it for the shared wording and edits nothing in plan-c.
- On this branch today no `section.readout`, no `#stats-*` output and no Replay button exist (`index.html:15-37` per held D3 line 17). D3 creates them all. This phase creates nothing.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C3+plan-d-D3.md` - the governing shared design for this pair, in full.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md` - the base readout-collapse settlement being extended, in full.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/done/D3r4-declare-merge-placement-for-readout-and-replay.md` - the frozen D3r4 contract this phase extends with Stats toggle coverage.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` - the held detail this phase amends: Scope tail (line 5), Read first (lines 24-26), build steps 5 and 6 (lines 55-59), Rules (lines 91-104), Acceptance test (lines 112-120) and Completion checklist (lines 122-137).
- `../plan-c/phases/C3-trails-toggles-and-keyboard-control.md` build step 4 (line 44) - the partner Stats toggle collection this phase's coverage statement rests on. Read only. Partner code, when read, is in the sibling worktree `../plan-c/`.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/full-plan.md` lines 33-47 - the binding design rules and seams, including the shared `js/app.js` and panel rule.

**Build plan:**
1. `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` - amend the held detail in place, replacing superseded text rather than appending history (no review narration in the phase file):
   - **Scope (line 5 tail):** the Scope already states the merge collapse and one-write rule from D3r4. Extend that tail with one clause: the provisional readout and its writes are covered by plan-c's Stats toggle post-collapse, because at the merge the toggle's collected `.counter` elements are the one readout group's spans and the `#stats-*` outputs are gone. Keep every existing clause, including the D3r4 button move and the D3r6 world-size rules.
   - **Read first (line 26):** add `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C3+plan-d-D3.md` as a required read, named as the pair design that states the provisional-duplicate status and Stats toggle coverage. Keep the existing plan-e shared design entry unchanged.
   - **Build step 5 (line 58):** the step already states the three writes collapse into the counter writes at the merge. Add: those three outputs and writes are provisional pre-merge duplicates of the `counter-tick`, `counter-bodies` and `counter-particles` quantities, and post-collapse the Stats toggle hides them with the readout group because they no longer exist as separate nodes. State that on this branch the writes and ids stay exactly as written here. Keep the Replay wiring text unchanged.
   - **Build step 6 (line 59):** the step already states the section collapses at the merge. Add: the `section.readout` markup and the `#stats-*` ids are branch-only pre-merge markup for this branch's own gates, unchanged by this resolution, and the merge drops them rather than hiding them under a second scope rule.
   - **Rules / MUST NOT:** add one rule after the existing readout rules (lines 103-104): MUST NOT add a Stats toggle, a hide scope or a second readout collection on this branch, and MUST NOT keep the provisional readout visible at the merge while the Stats toggle hides the counters. Post-collapse coverage is by identity: the duplicated outputs drop and the surviving `counter-*` nodes are the collected elements. Keep every existing rule.
   - **Acceptance test (line 120):** extend the provisional-placement bullet with one sentence: this branch does not exercise the Stats toggle, which arrives from plan-c at the merge, and the merged check that Stats off hides the single readout whole stays release merge work. Keep all existing acceptance steps unchanged, including the provisional readout matching the HUD counters on this branch.
   - **Completion checklist (line 131):** extend the stats readout item so it also states that the readout is provisional pre-merge markup whose outputs and writes drop at the merge and are covered by the Stats toggle post-collapse, with branch markup, ids and writes unchanged. Keep the rest of the checklist unchanged.
2. No other file changes. `js/app.js`, `js/main.js`, `js/scenarios.js`, `js/events.js`, `js/world.js`, `index.html`, `style.css`, `check.mjs` and every `docs/` page are untouched by this phase. Held D3's other build steps, including the D3r6 world-size step 4 text and the D3r5 merge-shape step 2 text, are not edited in this phase beyond the amendments in step 1.

**Callers / wiring to update:**
- None in product code. The only wiring statement this phase records for the merge is the existing one in held D3 steps 5 and 6: `mountApp` finds `#replay-button` by id, `update(world)` writes each quantity once after the collapse, and plan-c's Stats toggle collects `.counter` elements at mount. No caller, import or signature changes anywhere.

**Config / schema / migrations:**
- None. No config keys, schema or migrations.
- Retained records: none added. The provisional `#stats-*` outputs stay in-memory views written by `update(world)` on this branch, exactly as held D3 step 5 details. No receipt, hash or log is added.

**Touched files:**
<!-- touched-files:start -->
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` - changed: Scope tail, Read first, build steps 5 and 6, Rules / MUST NOT, Acceptance test and Completion checklist amended for provisional-duplicate status and Stats toggle coverage at the merge.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/full-plan.md` - changed: this resolution row inserted as `active` directly before held D3, D3 set back to `planned` with its `Phase file` cleared. Done by the advancer when detailing this phase, not by the implementer.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change product code, markup, style, tests or any `docs/` page in this phase. This is a detail amendment only.
- MUST NOT change plan-d branch markup, ids or writes in the held D3 detail. `section.readout`, `#stats-bodies`, `#stats-particles`, `#stats-ticks` and their three writes stay exactly as D3 steps 5 and 6 specify them, for this branch's own gates.
- MUST NOT build a Stats toggle, a hide scope or a second readout collection on this branch, and MUST NOT create a second update function. Post-collapse coverage is by identity at the merge.
- MUST NOT state that scenario stats can stay visible while the HUD counters are hidden. Post-collapse there is one readout group and the Stats toggle hides it whole.
- MUST NOT contradict `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md` or the D3r4 frozen contract. The readout collapse, surviving `counter-*` ids, one-write rule and Simulation group button move stand.
- MUST NOT edit plan-c files. The partner amendment is plan-c's `C3r` phase.
- MUST NOT leave history or review narration in the held D3 detail. Amend the named sections in place.

**Tests:**
- New/changed/deleted: none. Zero new test functions, inside the REPO-RULES §3a budget. No test change is justified: this amendment changes no runtime behaviour, and held D3's replay block stands as detailed.
- Fast gate: documentation gate only. Re-read every changed file, then `git diff --check`.
- Conditional gates: none. Browser load: not run, no page, module, stylesheet or server change. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Re-read the amended D3 detail sections named in Build step 1 and confirm each states the provisional status: `section.readout` spans and `#stats-*` writes are pre-merge duplicates collapsing at the merge and covered by the Stats toggle post-collapse, with branch markup, ids and writes unchanged.
- Confirm by `git diff` that no product code, markup, style, test or `docs/` file changed, and that D3's replay, world-size and saved-shape steps are otherwise unchanged.
- Confirm `git diff --check` passes.

**Completion checklist (gate):**
- [ ] Held D3 detail Scope tail, Read first, build steps 5 and 6, Rules / MUST NOT, Acceptance test and Completion checklist state the provisional-duplicate status and Stats toggle coverage at the merge, with superseded text replaced rather than appended.
- [ ] No product code, markup, style, test, config or `docs/` page changed. D3 branch markup, ids and writes unchanged.
- [ ] D3r4 statements intact: readout collapse, `#stats-*` outputs drop, `counter-*` ids survive, one merged update writes each quantity once, `#replay-button` moves to the Simulation group at the merge.
- [ ] Test budget respected (REPO-RULES §3a): zero new test functions, receipt reports functions added and deleted (zero and zero).
- [ ] Documentation gate passes: changed files re-read, `git diff --check` clean. Conditional and slow gates: none, with reasons in Tests.
- [ ] Safety commit on branch `plan-d`.
- [ ] Revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/D3r7-provisional-stats-readout-under-the-stats-toggle.md` (frozen contract only), flip the `full-plan.md` D3r7 row to `done`, and promote held D3 to `active` for fresh re-detailing. That promotion and re-detail happen in the review-and-advance session, not in this phase.

**Exit:** the held D3 detail states that its `section.readout` spans and `#stats-*` writes are provisional pre-merge duplicates collapsing at the merge and covered by the Stats toggle post-collapse, with no product code change on this branch.
