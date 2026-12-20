## Phase C2r3 - Polygon outline variable name

**Status:** active.
**Depends on:** C1 (`phases/done/C1-canvas-presentation-and-drag-interaction.md`) and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-c-C2.md` (rules 2 and 5).
**Scope:** On branch `plan-c`, rename the top-level polygon outline object `square` to `outlineSquare` in `check.mjs`: its declaration at line 71 and the two `outlineContains` uses at lines 80 and 81. Change nothing else. The rename gives the two branches' `check.mjs` scripts unique top-level names for the release merge, where plan-b keeps `square` for its polygon vertices.
**Gate level:** minimal - behavior-neutral rename of one local variable in a headless check script; no product code, configuration, schema, persistent data or interface changes.
**Simplicity statement:** This phase renames one identifier in `check.mjs` and leaves every other token unchanged. It does not add C2 check blocks, assertions, helpers or tests, and it does not run the release merge. No legacy support, fallback behavior or defensive check is added or deleted.

**Current state (verified):**
- `check.mjs` - one flat inline script. Line 7 imports `nearestGrabbable, outlineContains` from `./js/interaction.js`. Lines 71 to 79 declare the top-level polygon outline object `const square = { kind: "polygon", points: [{ x: 10, y: 10 }, { x: 30, y: 10 }, { x: 30, y: 30 }, { x: 10, y: 30 }] };`. Lines 80 and 81 call `outlineContains(square, { x: 20, y: 20 })` and `outlineContains(square, { x: 40, y: 20 })` inside their two existing throws. `square` appears nowhere else in the file, and it is not exported, imported or referenced by any other file on the `plan-c` branch. The script ends with its one `console.log("ok");`.
- `js/interaction.js` - `outlineContains(outline, point)` accepts any outline object with `kind` and its shape fields and returns whether the point lies in the shape. Its signature and behavior are unchanged.
- Plan-b's branch declares a different top-level `square` as the point-array polygon vertices for its B2 and B3 blocks. Its file is not read or edited on this branch.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-c-C2.md` - rules 2 and 5: the `outlineSquare` name and the single rename in plan-c's `check.mjs`.
- `check.mjs` - lines 71 to 81, and the whole file to confirm the three `square` occurrences.
- `js/interaction.js` - `outlineContains(outline, point)` signature; read only, leave unchanged.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - prose rules if a comment is touched; no comment changes in this phase.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast phase gate.

**Build plan:**
1. `check.mjs`, top-level polygon outline declaration at line 71 - change `const square = {` to `const outlineSquare = {`. Keep the `kind: "polygon"` field, the four `points` objects and the formatting byte-for-byte unchanged.
2. `check.mjs`, the two `outlineContains` calls at lines 80 and 81 - change the first argument from `square` to `outlineSquare` in both calls. Keep both conditions, both `throw new Error(...)` messages and both statements unchanged.
3. `check.mjs`, verification only - keep every other line, import, assertion, error message, ordering, header line 1 and final `console.log("ok");` unchanged. Add no function, assertion or check block.

**Callers / wiring to update:**
- `check.mjs` - `square` is a top-level local of the standalone script run by `node check.mjs`. No other file imports, exports or reads it, so the three token occurrences in Build plan steps 1 and 2 are the whole update.
- `js/interaction.js` - no change; `outlineContains(outline, point)` still receives a `{ kind: "polygon", points }` object.
- `js/main.js`, `js/render.js`, `js/app.js`, `js/events.js`, `index.html`, `style.css`, `serve.py`, `docs/` and `README.md` - no change.

**Config / schema / migrations:**
- None. No configuration key, schema, migration, persisted record or retained receipt is added or changed.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: rename the top-level polygon outline object `square` to `outlineSquare` in its declaration and its two `outlineContains` uses.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Change only the three `square` identifier occurrences at `check.mjs` lines 71, 80 and 81. Do not touch any other token, value, formatting, comment, import, assertion, error message or ordering.
- Do not add a test function, assertion or C2 check block, and do not remove or weaken an existing assertion (REPO-RULES §3a).
- Do not edit any `js/` module, `index.html`, `style.css`, `serve.py`, `docs/`, `README.md` or any other plan-c phase file.
- Do not edit plan-b's files or rename plan-b's `square` polygon vertices, and do not perform the release merge. The shared design resolves the merge later.
- Do not add configuration, persisted state, a migration or a defensive check, and do not leave history or plan narration in a product file.

**Tests:**
- New/changed/deleted: none. Zero test functions are added or deleted; the existing polygon outline assertions in `check.mjs` still run with the same values and error messages.
- Fast gate: `node check.mjs` (prints `ok`), `node --check check.mjs`, `git diff --check`, and changed-file reread.
- Conditional gates: none - this phase changes only the local variable name in `check.mjs`, with no page, `js/` module, stylesheet or server change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - the existing headless check and changed-file reread prove the behavior-neutral rename.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `check.mjs` line 71 declares `const outlineSquare = {` and lines 80 and 81 pass `outlineSquare` to `outlineContains`, with every other line byte-identical.
- [ ] `node check.mjs` prints `ok` and every assertion remains unchanged.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports zero test functions added and zero deleted.
- [ ] Fast phase gate passes, and no conditional or slow gate applies.
- [ ] No `docs/` page changes, because `docs/` holds no reference to this variable.
- [ ] Safety commit on branch `plan-c`.
- [ ] Revision-bound verification receipt exists; separate acceptance was not required.
- [ ] On passing evidence: compress this file into `phases/done/C2r3-polygon-outline-variable-name.md` (frozen contract only) and flip the `full-plan.md` row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the held C2 and freshly detail it against the shared design `plan-b-coding-done+plan-c-C2`, keeping its C1 assertions, adding only its named locals and no `square`.

**Exit:** `check.mjs` declares the polygon outline object as `outlineSquare` and uses it in its two `outlineContains` checks, and `node check.mjs` prints `ok` with all assertions unchanged.
