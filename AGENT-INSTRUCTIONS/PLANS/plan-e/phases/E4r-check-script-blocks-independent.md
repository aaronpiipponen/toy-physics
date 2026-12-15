## Phase E4r - Check script blocks independent

**Status:** active.
**Depends on:** E1 and E2 frozen contracts (`phases/done/E1-performance-counts-and-the-stress-preset.md`, `phases/done/E2-responsive-layout-and-accessibility.md`). The shared design for this resolution is `PLANS/shared/plan-e-coding-done+plan-a-coding-done.md`.
**Scope:** `check.mjs` only. Add one short comment declaring the clock blocks and the accessible-name block independent and merge-ready, with their boundaries named in the phase. No assertion, import or `console.log` line changes. No plan-a code is imported, and nothing in this phase needs plan-a landed code. Unioning the imports and keeping every block from both plans at the release merge belongs to the release, per the shared design.
**Gate level:** minimal - a comment-only edit to one script. Runtime behavior and every assertion stay byte-identical apart from the added comment lines, so changed-file reread plus `node check.mjs` and `git diff --check` bound the risk. No browser gate applies because no page, module or stylesheet changes.
**Simplicity statement:** this phase adds no code path, record, check or abstraction. It does not merge the two plans' scripts, does not move any block, and does not add a guard or a registry for block independence. The comment states the independence the block code already has, and the release merge resolves import and tail overlap with the shared design.

**Current state (verified):**
- `check.mjs:2` - `import { readFileSync } from "node:fs";` serves only the accessible-name block. `check.mjs:5` - `import { MAX_CATCHUP_TICKS, advanceClock, recordStepMs } from "./js/clock.js";` serves only the clock blocks. `check.mjs:3-4,6-7` - the `createRng`, `createWorld`/`stepWorld`/`FIXED_DT`/`SEED`, cloth side-effect and bodies side-effect imports serve the shared snapshot and replay opening.
- `check.mjs:39-63` - clock batching-independence block. It builds its own `batchedA` and `batchedB` worlds and `clockA` and `clockB` clocks, reads no state variable from the replay opening, and calls the shared `snapshot(world)` helper from `check.mjs:9-14` at lines 52 to 53.
- `check.mjs:65-75` - catch-up cap block. It builds its own `capClock` and `capTicks` and reads only `advanceClock`, `MAX_CATCHUP_TICKS` and `FIXED_DT`.
- `check.mjs:77-85` - rolling mean block. It builds its own `stats` object and reads only `recordStepMs`.
- `check.mjs:86-103` - accessible-name block. It reads `index.html` through `readFileSync` into its own `html` and `controlCount` and reads no world state.
- `check.mjs:104` - the single final `console.log("ok");` at the very end. `check.mjs:1` is the one-sentence file header.
- No comment in `check.mjs` names the clock or accessible-name blocks today.

**Read first (do not invent):**
- `check.mjs` - the imports at lines 2 to 7, the four blocks at lines 39 to 103, and the final `console.log("ok");` at line 104.
- `PLANS/shared/plan-e-coding-done+plan-a-coding-done.md` - the target merged shape, the plan-e resolution bullet, and the release merge rule.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - the fast gate for a comment-only change.

**Build plan:**
1. `check.mjs`, immediately before line 39 (`const batchedA = createWorld(SEED, 960, 540);`) and after the replay equality loops that end at line 38, insert exactly these four comment lines, with no blank line added or removed around them beyond the insertion itself:
   ```js
   // The clock batching, catch-up cap and rolling mean blocks below, and the
   // accessible-name block after them, are independent and merge-ready. Each
   // block reads only the imports, the snapshot helper above, and the worlds,
   // clocks and values it creates for itself.
   ```
2. Change nothing else in `check.mjs`. Every import line, every assertion line, the internal order of each block, the relative order of the four blocks, and the final `console.log("ok");` at the end stay exactly as verified above. Do not add an import, do not import any plan-a module or symbol, and do not move the comment inside a block or after the first clock block starts.
3. The boundaries the comment covers are the clock batching-independence block (lines 39 to 63 before the edit), the catch-up cap block (lines 65 to 75), the rolling mean block (lines 77 to 85) and the accessible-name block (lines 86 to 103). The shared opening (snapshot helper, rng check, tick-zero state and replay equality) sits before the comment and is not part of the declared region.

**Callers / wiring to update:**
- None. `check.mjs` is a standalone headless script with no importer. No `js/` module, `index.html`, `style.css` or `serve.py` changes.

**Config / schema / migrations:**
- None. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: four comment lines before the clock batching-independence block declaring the clock and accessible-name blocks independent and merge-ready. No assertion or import line changes.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No assertion deleted, moved relative to its dependencies, or altered. No import added, removed or reordered.
- No plan-a code imported, and no reference to plan-a blocks in the comment. The comment names only what the plan-e blocks read.
- Exactly one final `console.log("ok");` stays the last line of the script.
- No plan identifiers in the comment, and no comment text beyond the four lines in step 1. Permanent comments never name a plan or a phase.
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
- Run `git diff -- check.mjs` and confirm the only added lines are the four comment lines in build step 1, placed immediately before `const batchedA = createWorld(SEED, 960, 540);`, with no deleted or altered assertion or import line and one final `console.log("ok");` as the last line.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `check.mjs` carries the four comment lines from build step 1 immediately before the clock batching-independence block, naming no plan and no other plan's blocks.
- [ ] `git diff -- check.mjs` shows comment lines only. No assertion deleted, moved or altered, and no import added, removed or reordered.
- [ ] Exactly one final `console.log("ok");` remains the last line.
- [ ] `node check.mjs` prints `ok` and `git diff --check` passes.
- [ ] No `docs/` page created, updated or deleted, and none goes stale, because behavior and assertions are unchanged. `README.md` and `docs/requirements.md` name no such comment.
- [ ] Test budget respected (REPO-RULES section 3a); the receipt reports functions added and deleted as zero and zero.
- [ ] Safety commit on branch `plan-e` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E4r-check-script-blocks-independent.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** `check.mjs` declares its clock and accessible-name blocks independent and merge-ready in a short comment at their boundary, with every assertion and import unchanged, so the release merge can union the imports and keep every block by the shared design.
