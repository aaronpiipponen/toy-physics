## Phase B3r - Resize erase contracts

**Status:** active.
**Depends on:** B3 (`phases/done/B3-impulse-solver-friction-and-stacks.md`) and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-c-C2.md`.
**Scope:** documentation only. Extend `docs/bodies.md` with the merged resize and erase contracts for rigid bodies: resize clamps by outline extents and does not wake sleeping bodies, and erase wakes every remaining body. No code, test, configuration or other documentation page changes. The polygon draw and grab-mark branch, the hit-testing distance rule and the erase `wakeBody` line are release-merge work under the shared design, not steps of this phase.
**Gate level:** minimal - documentation-only change to one `docs/` page, no runtime behaviour, code, configuration or tests change.
**Simplicity statement:** this phase records two contracts in prose and handles nothing else. It adds no code path, no test, no configuration key and no second documentation page. Cases the merged contracts do not name stay with the phases that own them.

**Current state (verified):**
- `docs/bodies.md` - 43 lines covering rigid bodies, materials, collision and sleeping, ending with the grab-target paragraph at line 43. It states no resize contract and no erase contract.
- `js/bodies.js:77` - `bodyOutline(body)` returns `{ kind: "circle", center, radius }` for circles and `{ kind: "polygon", points }` in world space for polygons.
- `js/bodies.js:96` - `wakeBody(body)` sets `sleeping` to false and `restTimer` to 0.
- `js/world.js:76` - `collideBodies(world)` computes outline extents from `bodyOutline(body)`: circle `center ± radius`, polygon minimum and maximum of the outline points, and shifts `position` so the extents sit inside the world walls.
- `js/collision.js:6` - `outlineBounds(outline)` computes the same circle and polygon extents for the spatial hash.
- `js/collision.js:237` - a contact wakes a sleeping body only when the other body moves faster than 20 units per second. A sleeping body resting on an erased body therefore receives no contact wake after the body under it is removed.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-c-C2.md` - the merged resize and erase contracts, lines 40 to 60. This phase documents exactly those contracts and no others.
- `docs/bodies.md` - the page being extended, its heading order and its present-tense factual style.
- `js/bodies.js` (`bodyOutline` line 77, `wakeBody` line 96), `js/world.js` (`collideBodies` line 76) and `js/collision.js` (`outlineBounds` line 6) - the extent computation and wake behaviour the new paragraphs paraphrase.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - binding prose rules for `docs/` pages.

**Build plan:**
1. `docs/bodies.md` - add one H2 section after the Sleeping section, titled `## Resizing and erasing`. It holds two subsections or two paragraphs, one per contract below. Code behaviour on this branch does not change.
2. Resize paragraph - state all of the following facts in present tense, following the page style:
   - Resizing sets the world width and height and then clamps every body by the extents of its `bodyOutline(body)`: circle extents are `center ± radius`, and polygon extents are the minimum and maximum of the outline points.
   - The clamp shifts `body.position` so the extents sit inside the resized world. When a body is wider or taller than the resized world on an axis, the extents midpoint on that axis sits at the world midpoint on that axis.
   - A velocity component is zeroed when a clamp pushed the body against that wall.
   - A resize shift is positional only. It does not wake a sleeping body, matching the wall and floor clamps in the body step.
   - Particles are clamped into the resized world rectangle. State this in one sentence without expanding the page into cloth behaviour.
3. Erase paragraph - state all of the following facts in present tense:
   - Erasing a body removes the body, removes every constraint that references an erased particle, and clears a grab on the erased item.
   - Beside the removal, erase calls `wakeBody` on every remaining body. `wakeBody` clears the sleeping state and the rest timer.
   - The reason, stated as a present fact: a sleeping body resting on the erased body has no contact to wake it after the removal, so wake-all-remaining is the rule that lets it fall again. Name no alternative mechanism and no contact-graph rule.
   - Adding a body needs no wake rule: the added body starts awake. State this in one sentence.
4. Prose checks on the added text: no plan name, phase id, history wording or future-tense promise appears. Every value stated matches the shared design. No link is added.

**Callers / wiring to update:**
- None. No code changes, so no caller, import, export or wiring point changes.

**Config / schema / migrations:**
- None. No configuration keys, schema or migrations.
- Retained records: none added. No field, log or receipt changes.

**Touched files:**
<!-- touched-files:start -->
- `docs/bodies.md` - changed: one added section stating the outline-extent resize clamp with no wake on resize, and erase waking every remaining body.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change any file other than `docs/bodies.md`. In particular no change to `js/bodies.js`, `js/world.js`, `js/collision.js`, `js/render.js`, `js/events.js` or `check.mjs`.
- MUST NOT add the polygon draw and grab-mark branch, the hit-testing distance rule, or the erase `wakeBody` call as code. Those are release-merge work under the shared design.
- MUST NOT describe behaviour beyond the shared design contracts: no contact-graph wake rule, no per-body selective wake, no resize wake, and no `angle` change on resize.
- MUST NOT use history or plan wording in `docs/bodies.md`, and MUST NOT write a statement the code on this branch contradicts about extents, `wakeBody` or sleeping.

**Tests:**
- New/changed/deleted: none. Zero new test functions, inside the REPO-RULES §3a budget. `check.mjs` stays untouched.
- Fast gate (documentation-only): re-read the changed `docs/bodies.md` for accuracy against the shared design and the symbols above, and run `git diff --check`.
- Conditional gates: none. No `js/` module, stylesheet, panel or server file changes, so no browser load. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- Not required - automated phase gates prove acceptance. This is a documentation-only change with a reread gate.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `docs/bodies.md` states the outline-extent resize clamp: circle `center ± radius`, polygon point minimum and maximum, position shift, midpoint rule for an oversized body, velocity component zeroed against a pushed wall.
- [ ] `docs/bodies.md` states that a resize shift is positional only and does not wake a sleeping body.
- [ ] `docs/bodies.md` states that erase removes the item, its referencing constraints and a grab on it, and calls `wakeBody` on every remaining body, with the resting-on-erased-body reason stated as a present fact.
- [ ] Only `docs/bodies.md` changed. No code, test, configuration or other docs page changed.
- [ ] Named tests pass. (None added or changed; documentation gate only.)
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted (zero and zero). Any line counts are observations, not gates.
- [ ] Fast phase gate and justified affected conditional gates from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; slow gates ran once by named owner. (Documentation gate: changed file re-read plus `git diff --check`.)
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/B3r-resize-erase-contracts.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** `docs/bodies.md` states the merged resize contract (outline-extent clamps, midpoint rule, velocity zeroing, no wake on resize) and the merged erase contract (removal plus `wakeBody` on every remaining body), with no code change on this branch.
