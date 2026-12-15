## Phase A2r - Check script blocks independent

**Status:** active.
**Depends on:** A1 frozen contract (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`), which supplies the opening state and the existing `check.mjs` assertion blocks this comment declares independent. The shared design for this resolution is `PLANS/shared/plan-e-coding-done+plan-a-coding-done.md`.
**Scope:** `check.mjs` only. Add one short comment declaring the assertion blocks after the replay loop independent and merge-ready, with their boundaries named in the phase. No assertion, import or `console.log` line changes. No plan-e code is imported (no `js/clock.js`, no `node:fs`), and nothing in this phase needs plan-e landed code. Unioning the imports and keeping every block from both plans at the release merge belongs to the release, per the shared design. A2 itself is re-detailed after this phase lands and keeps its own edits inside its block region, per the shared design.
**Gate level:** minimal - a comment-only edit to one script. Runtime behavior and every assertion stay byte-identical apart from the added comment lines, so changed-file reread plus `node check.mjs` and `git diff --check` bound the risk. No browser gate applies because no page, module or stylesheet changes.
**Simplicity statement:** this phase adds no code path, record, check or abstraction. It does not merge the two plans' scripts, does not move any block, and does not add a guard or a registry for block independence. The comment states the independence the block code already has, in words that stay true when A2 adds its kind-count and closed-loop assertions inside the same region after the replay loop. The release merge resolves import and tail overlap with the shared design.

**Current state (verified):**
- `check.mjs:2-5` - imports are `createRng` from `./js/rng.js`, `{ createWorld, stepWorld, SEED }` from `./js/world.js`, and side-effect imports `./js/cloth.js` and `./js/bodies.js`. No `js/clock.js` import and no `node:fs` import exists.
- `check.mjs:18` - `const tickZero = first.particles.map((particle) => ({ ...particle.position }));` captures tick-zero positions before the 600 tick replay loop at lines 19 to 22. Lines 23 to 37 hold the snapshot and replay equality assertions over `first` and `second`.
- `check.mjs:38-43` - pinned-particle block. It reads `first.particles` and `tickZero` and builds nothing.
- `check.mjs:44-51` - all-constraints-within-rest block. It reads `first.constraints` only.
- `check.mjs:52-65` - zero-gravity override block. It builds its own `overridden` world and `beforeOverride` snapshot, sets `overridden.settings.kinds`, and reads `first.settings.gravityY` for one comparison.
- `check.mjs:66` - the single final `console.log("ok");` at the very end. `check.mjs:1` is the one-sentence file header.
- No comment in `check.mjs` names the blocks after the replay loop today. A2 will add kind-count and closed-loop assertions immediately after the replay loop, reading `first`, and will set `settings.windX = 0` inside the override block before its step, per `phases/A2-soft-bodies-and-ropes.md` build step 3 as written when this phase was detailed. A2 is re-detailed after this resolution lands, so this phase does not depend on that re-detail.

**Read first (do not invent):**
- `check.mjs` - the imports at lines 2 to 5, the replay loop and equality assertions at lines 18 to 37, the three blocks at lines 38 to 65, and the final `console.log("ok");` at line 66.
- `PLANS/shared/plan-e-coding-done+plan-a-coding-done.md` - the target merged shape, the plan-a resolution bullet, and the release merge rule.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - the fast gate for a comment-only change.

**Build plan:**
1. `check.mjs`, immediately before line 38 (the pinned-particle loop `for (let index = 0; index < first.particles.length; index += 1) {`) and after the replay equality loop that ends at line 37, insert exactly these three comment lines, with no blank line added or removed around them beyond the insertion itself:
   ```js
   // The assertion blocks in this region read only the opening worlds they
   // capture or build. Each block keeps its own internal order, and no
   // block reads state from another block.
   ```
2. Change nothing else in `check.mjs`. Every import line, every assertion line, the internal order of each block, the relative order of the three blocks, and the single final `console.log("ok");` at line 66 stay exactly as verified above. Do not add an import, do not import `js/clock.js` or `node:fs`, and do not move the comment inside a block or after the pinned-particle loop starts.
3. The boundaries the comment covers are the region after the replay equality assertions: the pinned-particle block (lines 38 to 43 before the edit), the all-constraints-within-rest block (lines 44 to 51) and the zero-gravity override block (lines 52 to 65). Kind-count and closed-loop assertions that A2 adds immediately after the replay loop, reading `first`, fall inside this region when A2 is re-detailed after this phase, and the comment wording in step 1 covers them without a further edit. The shared opening (snapshot helper, rng check, tick-zero capture and replay equality) sits before the comment and is not part of the declared region.

**Callers / wiring to update:**
- None. `check.mjs` is a standalone headless script with no importer. No `js/` module, `index.html`, `style.css` or `serve.py` changes.

**Config / schema / migrations:**
- None. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: three comment lines before the pinned-particle block declaring the blocks after the replay loop independent. No assertion or import line changes.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No assertion deleted or moved relative to its dependencies, and no assertion altered.
- No plan-e code imported. No `js/clock.js` import, no `node:fs` import, and no reference to plan-e blocks in the comment. The comment names only what the plan-a blocks read.
- Exactly one final `console.log("ok");` stays the last line of the script.
- No plan identifiers in the comment, and no comment text beyond the three lines in step 1. Permanent comments never name a plan or a phase.
- No build step, backend, dependency or external asset. Every asset path stays relative.
- The release merge, not this phase, unions the imports and combines the blocks from both plans.

**Tests:**
- New/changed/deleted: none. Zero new test functions and no adapted test. The script has no test functions, and a comment cannot change an assertion outcome. REPO-RULES section 3a cap respected with zero used.
- Fast gate: `node check.mjs` prints `ok`, changed-file reread of `check.mjs`, and `git diff --check`. The diff for `check.mjs` shows comment lines only, which proves no assertion or import changed.
- Conditional gates: none. No page, `js/` module, stylesheet or server changes, so no browser load gate. The documented minimal gate for comment-only edits applies.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Run `git diff -- check.mjs` and confirm the only added lines are the three comment lines in build step 1, placed immediately before the pinned-particle loop, with no deleted or altered assertion or import line, no `js/clock.js` or `node:fs` import, and one final `console.log("ok");` as the last line.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `check.mjs` carries the three comment lines from build step 1 immediately before the pinned-particle block, naming no plan and no other plan's blocks.
- [ ] `git diff -- check.mjs` shows comment lines only. No assertion deleted, moved or altered, and no import added, removed or reordered.
- [ ] Exactly one final `console.log("ok");` remains the last line.
- [ ] `node check.mjs` prints `ok` and `git diff --check` passes.
- [ ] No `docs/` page created, updated or deleted, and none goes stale, because behavior and assertions are unchanged. `README.md` and `docs/requirements.md` name no such comment.
- [ ] Test budget respected (REPO-RULES section 3a); the receipt reports functions added and deleted as zero and zero.
- [ ] Safety commit on branch `plan-a` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/A2r-check-script-blocks-independent.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** `check.mjs` declares the blocks after the replay loop independent and merge-ready in a short comment at their boundary, with every assertion and import unchanged, so A2 adds its assertions inside the same region and the release merge can union the imports and keep every block by the shared design.
