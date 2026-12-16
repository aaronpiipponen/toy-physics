## Phase C2r4 - Outline extents resize

**Status:** active.
**Depends on:** C2r3 (`phases/done/C2r3-apply-before-record.md`) and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-c-C2.md`.
**Scope:** plan-detail amendment only. Update the held C2 detail (`phases/C2-tools-camera-and-touch.md`) and the one `full-plan.md` seam bullet that states its no-wake premise, so that C2 specifies `resizeWorld` against `bodyOutline` extents from the start, drops the rule premised on `wakeBody` and `sleeping` not existing, and records erase waking every remaining body as a merge-supplied line. No product code, test, configuration or `docs/` page changes in this phase. Held C2 is re-detailed fresh after C2r4 lands. The polygon draw and grab-mark branch, the hit-testing distance rule, the erase `wakeBody` line and the `createWorld` and `stepWorld` unions are release-merge work, not steps of this phase.
**Gate level:** minimal - planning text only, no runtime behaviour, code, configuration or tests change.
**Simplicity statement:** this phase corrects the held detail to the shared design and handles nothing else. It adds no code path, no test and no new phase text beyond the amendments named below. Every other C2 step (tools, camera, panel, device pixel ratio, touch) stays byte-identical.

**Current state (verified):**
- `phases/C2-tools-camera-and-touch.md:7` - the Simplicity statement premises erase on this branch holding no `sleeping` state and no `wakeBody`, so erase adds no wake machinery. The merge falsifies that premise.
- `phases/C2-tools-camera-and-touch.md:29` - build step 1 specifies the `erase` case as removal of the item, removal of referencing constraints and clearing a grab on it, with no wake line.
- `phases/C2-tools-camera-and-touch.md:35` - build step 4 specifies `resizeWorld` clamping every body center to `[radius, width - radius]` by `x` and `[radius, height - radius]` by `y`, with the world-midpoint rule on an inverted bound pair and a zeroed velocity component against a pushed wall.
- `phases/C2-tools-camera-and-touch.md:79` - the Rules section forbids adding `wakeBody` or a `sleeping` field, premised on their absence in this branch.
- `phases/C2-tools-camera-and-touch.md:45` - the `check.mjs` step (c) block checks that `resizeWorld` shrinking a world from 960 by 540 moves every body and particle inside the new bounds.
- `full-plan.md:43` - the seams bullet states that `js/bodies.js` in this branch holds no `wakeBody` or `sleeping` state, so the `erase` case adds no wake machinery. Line 42 is the separate `world.grab` bullet and stays untouched.
- `../plan-c/js/bodies.js:12` - on this branch `bodyOutline(body)` returns the circle outline `{ kind: "circle", center, radius }` only. The merged polygon outline arrives from plan-b at the release merge.
- `../plan-c/js/world.js` - no `resizeWorld` exists yet. C2 build step 4 creates it.
- `../plan-c/js/events.js:12` - `applyEvent` handles `grab`, `move` and `release` only. C2 build step 1 adds `addBody`, `addCloth` and `erase`.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-c-C2.md` - the merged contracts, lines 40 to 60, and the resolution-phase scope, lines 76 to 88. These amendments copy those contracts and no others.
- `phases/C2-tools-camera-and-touch.md` - the held detail being amended, in full. Every edit below names its section and current line.
- `full-plan.md` line 43 - the seams bullet amended by step 6 below.
- `../plan-c/js/bodies.js` (`bodyOutline` line 12) and `../plan-c/js/world.js` - the branch-local outline read C2 codes against, and the file `resizeWorld` joins in C2.
- `../plan-b/js/world.js` line 76 (`collideBodies`) and `../plan-b/js/collision.js` line 6 (`outlineBounds`) - the merged extent computation C2's `resizeWorld` must match: circle `center ± radius`, polygon minimum and maximum of the outline points.

**Build plan:**
1. `phases/C2-tools-camera-and-touch.md`, Simplicity statement (current line 7) - replace the sleeping premise with the shared-design rule. The replacement states: on this branch `resizeWorld` shifts are positional only and wake nothing; the erase case as implemented here removes the item, its referencing constraints and a grab on it only; at the release merge the same case also calls `wakeBody` on every remaining body, because `wakeBody` and `sleeping` land with plan-b and a sleeping body resting on the erased body has no contact to wake it otherwise. Keep the rest of the statement (no legacy event types, no pointer path outside `recordEvent`, no second camera store, no replay framework) unchanged in substance.
2. `phases/C2-tools-camera-and-touch.md`, build step 1 (current line 29), `erase` case - append one merge sentence after the branch-local erase specification: at the release merge, beside removing the item, its referencing constraints and clearing a grab on it, the merged `erase` case calls `wakeBody` on every remaining body. Record in the same sentence that this line is merge-supplied: no `wakeBody` import and no wake call is written on this branch. Record also that `addBody` needs no wake change at the merge, because the added body starts awake and the contact-wake rule covers resting stacks. No other part of step 1 changes, including the `pin` and `unpin` merge record.
3. `phases/C2-tools-camera-and-touch.md`, build step 4 (current line 35), `resizeWorld` - replace the radius clamp with an outline-extent clamp specified from the start:
   - `resizeWorld(world, width, height)` sets `world.width` and `world.height`, then clamps every body by the extents of `bodyOutline(body)`, imported from `./bodies.js`. Circle extents are `center ± radius`. Polygon extents are the minimum and maximum of the outline points. State that this is the same extent computation the merged `collideBodies` uses, so the merge needs no edit to it: on this branch the computation returns circle extents only, and at the merge it returns polygon extents through the same code.
   - The clamp shifts `body.position` so the extents sit inside the resized world on each axis. When a body is wider or taller than the resized world on an axis, the extents midpoint on that axis sits at the world midpoint on that axis (`width / 2` or `height / 2`).
   - A velocity component is zeroed when a clamp pushed the body against that wall.
   - Resize shifts are positional only and wake no body. State the merged rule plainly: no sleeping body is woken by a resize shift, matching the wall and floor clamps.
   - The particle clamp into `[0, width]` by `[0, height]`, including `previous`, stays as currently written. `createWorld` and `stepWorld` signatures and behaviour stay unchanged.
   - No reading of `body.radius` remains anywhere in the step.
4. `phases/C2-tools-camera-and-touch.md`, Rules / MUST NOT (current line 79) - delete the blanket prohibition on adding `wakeBody` and a `sleeping` field. Replace it with two rules: MUST NOT clamp `resizeWorld` by `body.radius` or by any field other than the `bodyOutline(body)` extents; MUST NOT write the erase wake-all-remaining line, a `wakeBody` import, or any resize wake handling on this branch, because wake-all-remaining is merge-supplied under step 2. The fluid and cloth self-collision prohibition in the same bullet stays.
5. `phases/C2-tools-camera-and-touch.md`, build step 8(c) (current line 45) and Completion checklist (current lines 104 and 106) - amend the resize wording to match step 3: the check moves every body inside the new bounds by its outline extents and leaves an already-inside world untouched; the checklist resize item names outline-extent clamping and positional-only shifts. Amend the checklist erase item to record that wake-all-remaining is merge-supplied, not branch behaviour. No check block, command or budget line changes.
6. `full-plan.md`, seams bullet (current line 43, the grabbing bullet) - replace the sentence stating that erase adds no wake machinery with the merged rule: the merged `erase` case calls `wakeBody` on every remaining body beside the removal, and that line is release-merge work because `wakeBody` and `sleeping` land with plan-b. Keep the rest of that bullet (grabbing goes through `pullGrab` in `js/world.js`, which pulls the target toward the grab point) unchanged in substance, with the wake sentence replaced. Do not edit the `world.grab` bullet at line 42.
7. `phases/C2-tools-camera-and-touch.md`, Current state - add one bullet citing the shared design file and the merged extent computation, so the re-detail after this phase starts from the amended premise. No other section of the held detail changes.

**Callers / wiring to update:**
- None. No code changes. The only readers of the amended text are the fresh C2 re-detail after this phase and the release merge.

**Config / schema / migrations:**
- None. No configuration keys, schema or migrations.
- Retained records: none added or changed. The C2 retained-record paragraph (current line 60) stays unchanged.

**Touched files:**
<!-- touched-files:start -->
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/C2-tools-camera-and-touch.md` - changed: Simplicity statement premise, step 1 erase merge sentence, step 4 outline-extent `resizeWorld`, Rules wake bullet, step 8(c) and checklist wording, one Current state bullet.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` - changed: seams bullet erase sentence now records wake-all-remaining as merge-supplied.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change any product file: no edit to `js/events.js`, `js/world.js`, `js/bodies.js`, `js/interaction.js`, `js/main.js`, `js/render.js`, `index.html`, `style.css` or `check.mjs`. `resizeWorld` and the `erase` case remain C2 work.
- MUST NOT implement the erase `wakeBody` line, a `wakeBody` import, or any `sleeping` handling on this branch. Wake-all-remaining is recorded as merge-supplied only.
- MUST NOT leave any `body.radius` clamp, centre-bound clamp, or no-`wakeBody` premise standing in the held C2 detail after these edits.
- MUST NOT change any other C2 step: tools, camera helpers, panel groups, device pixel ratio sizing, touch handling, the `pin` and `unpin` merge record, test commands and acceptance steps stay as written.
- MUST NOT mark held C2 active, restore its `Phase file` link, or re-detail it in this phase. C2 is re-detailed fresh after C2r4 lands.
- MUST NOT add the polygon draw and grab-mark branch or the hit-testing distance rule. Those are release-merge work under the shared design.

**Tests:**
- New/changed/deleted: none. Zero new test functions, inside the REPO-RULES §3a budget. `check.mjs` stays untouched on this branch; C2 step 8(c) wording is amended in the held detail only.
- Fast gate (documentation-only): re-read both changed files for accuracy against the shared design and the current held detail, confirm no `body.radius` clamp or no-wake premise remains in the amended passages, and run `git diff --check`.
- Conditional gates: none. No `js/` module, stylesheet, panel or server file changes, so no browser load. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- Not required - automated phase gates prove acceptance. This is a planning-text change with a reread gate.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] Held C2 step 4 specifies `resizeWorld` clamping by `bodyOutline(body)` extents (circle `center ± radius`, polygon point minimum and maximum), with position shifts, the midpoint rule for an oversized body, and velocity zeroing against a pushed wall, and no `body.radius` reading.
- [ ] Held C2 states resize shifts are positional only and wake no sleeping body.
- [ ] Held C2 step 1 records erase wake-all-remaining as a merge-supplied line, with no `wakeBody` call or import written for this branch, and records that `addBody` needs no wake change.
- [ ] The blanket no-`wakeBody` and no-`sleeping` prohibition is gone from the held C2 Rules, replaced by the radius-clamp and merge-supplied-wake rules.
- [ ] `full-plan.md` seams bullet states the merged erase wake rule as merge-supplied.
- [ ] No other C2 step, checklist item or acceptance step changed in substance. Held C2 status and its cleared `Phase file` link are untouched.
- [ ] Only the two named planning files changed. No product code, test or `docs/` page changed.
- [ ] Named tests pass. (None added or changed; documentation gate only.)
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted (zero and zero). Any line counts are observations, not gates.
- [ ] Fast phase gate and justified affected conditional gates from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; slow gates ran once by named owner. (Documentation gate: changed files re-read plus `git diff --check`.)
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan. (No `docs/` page changes in this phase.)
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/C2r4-outline-extents-resize.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** the held C2 detail specifies `resizeWorld` against `bodyOutline` extents from the start, carries no radius clamp and no no-wake premise, and records erase wake-all-remaining as merge-supplied, ready for a fresh C2 re-detail.
