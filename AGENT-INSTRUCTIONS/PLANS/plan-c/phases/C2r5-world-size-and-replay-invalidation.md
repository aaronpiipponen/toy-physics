## Phase C2r5 - World size and replay invalidation

**Status:** active.
**Depends on:** C2 (`phases/done/C2-tools-camera-and-touch.md`) and the extension section of `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C2+plan-d-D3.md`.
**Scope:** planning text only. Add one binding bullet to the Binding design rules in `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` recording the CSS pixel world size rule, the captured argument `replayBase` rule and the resize invalidation rule from the shared design extension. No product code, test, markup, style or `docs/` page changes in this phase. The merged resize handler wiring is release merge work.
**Gate level:** minimal - documentation only, no runtime behaviour changes.
**Simplicity statement:** one bullet in one plan file. No new record, handler, helper or test is added. No code on this branch reads a `replayBase`, so this phase records the rule for the release merge and for the re-detailed C3, and implements nothing else.

**Current state (verified):**
- `js/main.js:12-19` - `sizeCanvas()` stores the CSS box in `box`, sets the backing store to CSS size times `window.devicePixelRatio`, and returns `box`. `canvas.width` and `canvas.height` hold backing store dimensions on this branch.
- `js/main.js:21-22` - the opening world is `createWorld(SEED, box.width, box.height)`. `js/main.js:27-29` - `onReset` calls `sizeCanvas()` and builds `createWorld(SEED, box.width, box.height)`.
- `js/main.js:54-57` - the resize handler calls `sizeCanvas()` and then `resizeWorld(world, box.width, box.height)` at `js/world.js:108`.
- No `replayBase` symbol exists on this branch. Grep of `js/` for `replayBase` returns no match in `js/main.js`, `js/world.js` or `js/interaction.js`.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md:31-39` - the Binding design rules section holds the merged step order bullet at line 37 and the merged panel groups bullet at line 38. No world size or replay invalidation bullet exists yet.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md:22` - C3 is the active row at the time of this detail. This settlement inserts C2r5 directly before C3 and sets C3 back to planned (see the status table change recorded in Build plan step 2).

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C2+plan-d-D3.md` lines 80 to 119 - the extension contract for this pair. The events section at lines 1 to 78 stands as written and is not edited by this phase.
- `js/main.js:12-19` - `sizeCanvas()` and the CSS box `box` it returns.
- `js/main.js:54-57` and `js/world.js:108` - `resizeWorld(world, width, height)`, the merged tree handler beside which a size changing resize clears `replayBase`.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C2-tools-camera-and-touch.md` - the landed CSS pixel and device pixel ratio contract this bullet records.

**Build plan:**
1. `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md`, Binding design rules: add the bullet below directly after the merged panel groups bullet at line 38, worded exactly as written here:
   - World size and replay invalidation (pair `plan-c-coding-done+plan-d-D3`, shared design `PLANS/shared/plan-c-C2+plan-d-D3.md`, extension section): every width and height handed to `createWorld`, `deserializeWorld` or `replayScenario` is in CSS pixels from `sizeCanvas()`. `canvas.width` and `canvas.height` are backing store dimensions (CSS size times device pixel ratio) and never a world size. `replayBase` stores `{seed, preset, width, height}` with the exact width and height local arguments passed to `createWorld` in that `buildPreset` call, with no canvas value re-read at replay time. A resize that changes the CSS size clears `replayBase` beside `resizeWorld` on the merged tree (on the scenarios branch before the merge, beside its rewrite of `world.width` and `world.height`). The handler clears exactly when the new size differs from the world size before the rewrite, and a same size resize clears nothing. Camera pan and zoom are view state and never clear a replay base.
2. Confirm the status table in the same file places this phase as the active row directly before C3, with C3 at planned and its Phase file cell empty. The advancer makes that table change when detailing this settlement. The implementer changes no other row.
3. No other file changes. `js/main.js`, `js/world.js`, `js/interaction.js`, `js/render.js`, `js/app.js`, `index.html`, `style.css`, `check.mjs` and every `docs/` page stay byte identical.

**Callers / wiring to update:**
- None in product code. The readers of the new bullet are the release merge (which wires the resize clearing beside `resizeWorld` and takes `box.width` and `box.height` at the scenarios branch size sites) and the re-detailed C3 in this plan.

**Config / schema / migrations:**
- None. No config keys, schema, migrations or retained records.
- Retained records: none added. `replayBase` stays owned by the scenarios plan in `js/main.js` on its branch and by the merged tree at the release merge.

**Touched files:**
<!-- touched-files:start -->
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` - changed: one binding bullet on CSS pixel world size, captured argument `replayBase` and resize invalidation.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change product code, tests, markup, style or any `docs/` page in this phase.
- MUST NOT edit the events section of the shared design file, or any settlement text above line 80 of `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C2+plan-d-D3.md`.
- MUST NOT state a backing store dimension as a world size anywhere in the bullet.
- MUST NOT describe `replayBase` as living on this branch, residing on the world, or surviving a size changing resize.
- MUST NOT clear a replay base on a same size resize or on camera pan or zoom in the bullet text.

**Tests:**
- New/changed/deleted: none. Zero new test functions, inside the REPO-RULES §3a budget. No test file changes.
- Fast gate: changed file re-read plus `git diff --check`. `node check.mjs` is not required because no code changes, and a run claiming it proves this bullet must not be reported as evidence.
- Conditional gates: none. No `js/` module, page, stylesheet or server changes, so no browser load gate. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- **Not required - automated phase gates prove acceptance**: re-read the changed section of `full-plan.md` and confirm the bullet matches Build plan step 1 word for word, and confirm `git diff --check` passes and `git diff` names only `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md`.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] The binding bullet in `full-plan.md` records the CSS pixel rule, the captured argument `replayBase` rule and the resize invalidation rule exactly as specified in Build plan step 1.
- [ ] No product file, test file or `docs/` page changed.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added and deleted (zero and zero).
- [ ] Documentation gate passes: changed file re-read plus `git diff --check`. Slow gates: none.
- [ ] The named `docs/` pages are updated in this change: none, and no `docs/` page is stale or wrong.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/C2r5-world-size-and-replay-invalidation.md` (frozen contract only), flip the `full-plan.md` status row to `done`, and return C3 to active detailing in the same advancer pass.

**Exit:** `full-plan.md` carries the binding world size and replay invalidation bullet, C2r5 is the sole active row ahead of a planned C3, and no product behaviour changed.
