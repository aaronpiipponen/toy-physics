## Phase C3r - Stats toggle and the one readout

**Status:** active.
**Depends on:** C2 (`phases/done/C2-tools-camera-and-touch.md`), C2r5 (`phases/done/C2r5-world-size-and-replay-invalidation.md`), held C3 (`phases/C3-trails-toggles-and-keyboard-control.md`, detailed and not implemented), shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C3+plan-d-D3.md`, and its extension base `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md` (not contradicted by this phase).
**Scope:** detail amendment only. This phase amends the held C3 detail so C3 states the Stats toggle scope and the one-write rule at the release merge. It changes no product code, markup, style, test or `docs/` page on this branch. Held C3 returns to `planned` behind this row in `full-plan.md` (its `Phase file` cleared) and is re-detailed fresh after this resolution lands. C3's behaviour on this branch pre-merge is unchanged.
**Gate level:** minimal - documentation-only amendment to a held phase detail. No runtime behaviour, config, schema or test changes. The documentation gate applies: changed files re-read plus `git diff --check`.
**Simplicity statement:** one amendment pass over the held C3 detail. No new toggle scope rule, no second counter collection, no readout markup and no update function are created. The Stats toggle keeps the collection C3 already specifies, `document.querySelectorAll(".counter")` at mount in `js/app.js`, and covering the collapsed readout follows from that collection by identity at the merge.

**Current state (verified):**
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/C3-trails-toggles-and-keyboard-control.md` build step 4 (line 44) - toggle state lives in `js/app.js`, the counter elements are collected with `document.querySelectorAll(".counter")`, the `stats` flip sets `hidden = !on` on every collected counter element in the same handler, and `update(world)` keeps writing the four counters whether hidden or not. Step 4 also holds the `selectTool` and `togglePause` extractions, on which this phase changes nothing.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C3+plan-d-D3.md:10-32` - at the release merge exactly one readout region exists, the polish plan's readout group holding `counter-tick`, `counter-bodies`, `counter-particles` and `counter-constraints`. Plan-d's provisional `section.readout` and `#stats-*` outputs collapse into it and drop. The collapsed `counter-*` nodes serve item 35's toggled readout and item 52's per-scenario stats with the same quantities (tick, bodies, particles) plus the HUD constraints count. The Stats toggle collection at the merge is that readout group's counter spans, so toggling Stats off hides the readout including the item 52 quantities. There is no state where scenario stats stay visible while the HUD counters are hidden. On plan-c's branch pre-merge there is no scenario-stats section, so C3 behaviour there is unchanged.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C3+plan-d-D3.md:34-44` - one merged `update(world)` writes each quantity once, to the `counter-*` nodes. Plan-d's `#stats-*` writes drop with those outputs at the merge, so no duplicate writes survive. One `mountApp` at the merge unions this plan's toggles/keyboard wiring with plan-d's scenario controls. Paused state stays on the single `applyPaused` path, and keyboard pause reaches it only through the extracted `togglePause()` the Pause button uses. Neither resolution phase creates a second update function.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md:8-30` - the base settlement this design extends: one readout region at the merge, duplicate `#stats-*` outputs dropped, `counter-*` ids survive, and one merged update writes each counter quantity exactly once. Nothing in this phase contradicts it. The six-counter list in that file (tick, step ms, fps, bodies, particles, constraints) is the polish readout group as landed on plan-e; the four `counter-*` ids the pair design names are the quantities C3's `update(world)` writes. This phase adds no step ms or fps write to C3.
- Pair partner held phase: plan-d `D3` (`../plan-d/phases/D3-deterministic-replay-and-scenario-stats.md`) build steps 5 and 6 state the provisional `section.readout` with `#stats-bodies`, `#stats-particles`, `#stats-ticks` on plan-d's branch and the collapse at the merge. Its partner resolution `D3r7` on plan-d amends that detail. This phase reads it for the shared wording and edits nothing in plan-d.
- `js/app.js:4-8`, `index.html:11-14` on this branch - `mountApp(document, hooks)` looks up the four counter outputs by id today, and the four counter spans carry class `counter`. No stats toggle, no scenario-stats section and no `#stats-*` output exists on this branch yet. C3 creates the toggle collection. This phase creates nothing.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C3+plan-d-D3.md` - the governing shared design for this pair, in full.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md` - the base readout-collapse settlement being extended, in full. Where its six-counter list and the pair design's four `counter-*` ids differ in emphasis, the pair design governs the quantities this phase names and the base governs the collapse itself.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/C3-trails-toggles-and-keyboard-control.md` - the held detail this phase amends: Scope (line 5), Simplicity statement (line 7), Build step 4 (line 44) and step 3 (line 37, the `onToggleView` hook where `stats` does nothing in `js/main.js`), Rules / MUST NOT (lines 79-88), Tests and Acceptance test (lines 90-107), Completion checklist (lines 109-121) and Exit (line 123).
- `../plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` build steps 5 and 6 (lines 55-59) and Rules (lines 103-104) - the partner provisional readout and collapse statements this phase must stay consistent with. Read only. The partner code, when read, is in the sibling worktree `../plan-d/`.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` lines 34-51 - the binding design rules and seams, including the shared `js/app.js` and panel rule and the post-collapse panel groups.

**Build plan:**
1. `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/C3-trails-toggles-and-keyboard-control.md` - amend the held detail in place, replacing superseded text rather than appending history (no review narration in the phase file):
   - **Scope (line 5):** extend the closing merge sentence so it also states that the Stats toggle hides the one post-collapse readout group and that `update(world)` writes each quantity once. Keep every existing clause of the Scope, including the release-merge polygon stroke and `pin`/`unpin` keyboard equivalents.
   - **Simplicity statement (line 7):** add one sentence: the Stats toggle scope follows by identity from the `.counter` collection taken at mount, so no separate scope rule for scenario stats exists. Keep the existing sentences.
   - **Build step 4 (line 44):** after the sentence that `update(world)` keeps writing the four counters whether hidden or not, add: at the release merge the collected `.counter` elements are the one readout group's counter spans (`counter-tick`, `counter-bodies`, `counter-particles`, `counter-constraints`), so Stats off hides the readout including the tick, bodies and particles quantities item 52 shows, and there is no state where scenario stats stay visible while the HUD counters are hidden. Add that the merged `update(world)` writes each quantity once to the `counter-*` nodes and that plan-d's `#stats-*` writes drop with their outputs at the merge, so no duplicate write survives. Keep the `stats` flip code shape (`hidden = !on` on every collected element) and the `onToggleView` reporting rule unchanged.
   - **Build step 3 (line 37):** no change to the `stats` rule there (`stats` does nothing in `js/main.js` because `js/app.js` owns the counter elements). That ownership is what makes the toggle scope follow the collection. Do not edit this step.
   - **Rules / MUST NOT:** add one rule: MUST NOT add a second counter collection, a second update function, or a separate hide scope for scenario stats. At the merge Stats covers the readout group because the collected elements are that group's spans. Keep all existing rules.
   - **Acceptance test (line 102):** extend the Stats bullet with one sentence: at the release merge the same toggle also hides the collapsed readout's tick, bodies and particles quantities, because the plan-d provisional readout has collapsed into the `counter-*` nodes by then. Keep the on-branch steps (four counters leave and return) unchanged. The merged both-widths readout check stays release merge work and is not a C3 acceptance step.
   - **Completion checklist (line 112):** extend the toggles item so it reads that Stats hides and shows the counters for Stats and, at the merge, the one readout group, with `update(world)` writing each quantity once whether hidden or not. Keep the rest of the checklist unchanged.
   - **Exit (line 123):** no change needed. The existing exit already states the toggles show and hide their views.
2. No other file changes. `js/app.js`, `js/main.js`, `js/render.js`, `js/interaction.js`, `index.html`, `style.css`, `check.mjs` and every `docs/` page are untouched by this phase. Held C3's Build plan, Tests and Touched files blocks are not edited in this phase beyond the amendments in step 1.

**Callers / wiring to update:**
- None in product code. The only wiring statement this phase records for the merge is C3 build step 4's existing collection, `document.querySelectorAll(".counter")` in `mountApp`, whose post-collapse members are the readout group's spans. No caller, import or signature changes anywhere.

**Config / schema / migrations:**
- None. No config keys, schema or migrations.
- Retained records: none added. Counter values stay written to the existing `counter-*` outputs by `update(world)`. No receipt, hash or log is added.

**Touched files:**
<!-- touched-files:start -->
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/C3-trails-toggles-and-keyboard-control.md` - changed: Scope, Simplicity statement, build step 4, Rules / MUST NOT, Acceptance test and Completion checklist amended for the Stats toggle scope and one-write rule at the merge.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` - changed: this resolution row inserted as `active` directly before held C3, C3 set back to `planned` with its `Phase file` cleared. Done by the advancer when detailing this phase, not by the implementer.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change product code, markup, style, tests or any `docs/` page in this phase. This is a detail amendment only.
- MUST NOT add a second `.counter` collection, a second hide scope for scenario stats, or a second update function. The merged `update(world)` writes each quantity once.
- MUST NOT state that scenario stats can stay visible while the HUD counters are hidden. Post-collapse there is one readout group and the Stats toggle hides it whole.
- MUST NOT change C3's on-branch behaviour. Pre-merge this branch has no scenario-stats section, and the toggle, `selectTool`, `togglePause`, and keyboard steps stand as detailed.
- MUST NOT contradict `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md`. The readout collapse, surviving `counter-*` ids and one-write rule from that settlement stand.
- MUST NOT edit plan-d files. The partner amendment is plan-d's `D3r7` phase.
- MUST NOT leave history or review narration in the held C3 detail. Amend the named sections in place.

**Tests:**
- New/changed/deleted: none. Zero new test functions, inside the REPO-RULES §3a budget. No test file exists for this amendment and none is justified: it changes no runtime behaviour.
- Fast gate: documentation gate only. Re-read every changed file, then `git diff --check`.
- Conditional gates: none. Browser load: not run, no page, module, stylesheet or server change. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Re-read the amended C3 detail sections named in Build step 1 and confirm each states the merge scope: Stats hides the one post-collapse readout group (the `counter-*` spans, including tick, bodies and particles), `update(world)` writes each quantity once, and no state leaves scenario stats visible while the HUD counters are hidden.
- Confirm by `git diff` that no product code, markup, style, test or `docs/` file changed, and that C3's on-branch steps, tests and touched files are otherwise unchanged.
- Confirm `git diff --check` passes.

**Completion checklist (gate):**
- [ ] Held C3 detail Scope, Simplicity statement, build step 4, Rules / MUST NOT, Acceptance test and Completion checklist state the Stats toggle scope and the one-write rule at the merge, with superseded text replaced rather than appended.
- [ ] No product code, markup, style, test, config or `docs/` page changed.
- [ ] C3 on-branch behaviour statements unchanged: `.counter` collection at mount, `hidden = !on`, `update(world)` writes whether hidden or not, `selectTool` and `togglePause` extractions untouched.
- [ ] Test budget respected (REPO-RULES §3a): zero new test functions, receipt reports functions added and deleted (zero and zero).
- [ ] Documentation gate passes: changed files re-read, `git diff --check` clean. Conditional and slow gates: none, with reasons in Tests.
- [ ] Safety commit on branch `plan-c`.
- [ ] Revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/C3r-stats-toggle-and-the-one-readout.md` (frozen contract only), flip the `full-plan.md` C3r row to `done`, and promote held C3 to `active` for fresh re-detailing. That promotion and re-detail happen in the review-and-advance session, not in this phase.

**Exit:** the held C3 detail states that the Stats toggle hides the one post-collapse readout group and that `update(world)` writes each quantity once, with no product code change on this branch.
