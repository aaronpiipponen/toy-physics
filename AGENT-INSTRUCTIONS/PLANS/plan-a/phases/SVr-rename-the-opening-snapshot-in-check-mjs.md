## Phase SVr - Rename the opening snapshot in check.mjs

**Status:** active.
**Depends on:** A3 (`phases/done/A3-tearing-pinning-and-cloth-presets.md`) and A3r (`phases/done/A3r-particle-ids.md`), both done on this branch. Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md`.
**Scope:** rename the top-level `tickZero` snapshot in `check.mjs` to `openingTickZero`, at its declaration and its one use. Nothing else changes: no assertion, snapshot content, import, order, or `js/` file changes.
**Gate level:** minimal - one identifier rename in the headless check script, with no runtime behavior change.
**Simplicity statement:** the rename carries no compatibility alias and keeps no second name for the same snapshot. No code is deleted; the old name disappears at both sites.

**Current state (verified):**
- `check.mjs:18` - `const tickZero = first.particles.map((particle) => ({ ...particle.position }));` captures the opening particle positions before the 600-tick loop at `check.mjs:19-22`.
- `check.mjs:84-89` - the loop over pinned opening particles compares each position against `tickZero[index]` at line 86. Those are the only two occurrences of the name in the file.
- `js/cloth.js:109-118` - `pinParticle(world, particle)` and `unpinParticle(world, particle)` already exist on this branch with the shared semantics. This phase does not touch them.
- `js/world.js:27` - `createWorld` already carries `nextId: 1`, and the particle makers in `js/cloth.js` stamp `id: world.nextId` and increment. This phase does not touch them.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md` - section "Check script snapshots" and "Resolution phases": plan-a's snapshot becomes `openingTickZero`, plan-d's becomes `drapeTickZero`, and the plan-a resolution is this rename only.
- `check.mjs:1-22` and `check.mjs:84-89` - the declaration and its single use.

**Build plan:**
1. `check.mjs:18` - change the declaration to `const openingTickZero = first.particles.map((particle) => ({ ...particle.position }));`. The captured value and its position before the stepping loop stay exactly as they are.
2. `check.mjs:86` - change the comparison to use `openingTickZero[index]`. No other line changes.

**Callers / wiring to update:**
- None. `tickZero` is a file-local constant with the two sites above, and no other file imports it.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none added. The snapshot stays a local of the check script.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: rename the `tickZero` snapshot to `openingTickZero` at its declaration and its one use.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not rename anything else in `check.mjs`, and do not change any assertion, import, block order, or captured value.
- Do not edit any file under `js/`. The pin helpers, the id counter, and the makers already match the shared design on this branch.
- No build step, backend, dependency, or external asset. Relative paths only.

**Tests:**
- New/changed/deleted: none. No test function is added, changed, or deleted (REPO-RULES §3a). The existing script is the proof.
- Fast gate: `node check.mjs`, `node --check check.mjs` and once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: none. No `js/` module, page, stylesheet, or server file changes, so the browser load gate does not apply.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required - automated phase gates prove acceptance.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `grep -n "tickZero" check.mjs` shows only `openingTickZero` occurrences, at the declaration and the pinned-particle comparison.
- [ ] `git diff` for this phase touches `check.mjs` only, with the two renamed sites and no value, assertion, or order change.
- [ ] Test budget respected (REPO-RULES §3a): zero test functions added and zero deleted; the receipt reports both counts.
- [ ] Fast phase gate passes. Conditional gates: none apply. Slow gates: none.
- [ ] No `docs/` page changes: no behavior, page, or ownership changes, so no page is created, updated, or deleted by this phase.
- [ ] Safety commit on branch `plan-a`.
- [ ] Revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/SVr-rename-the-opening-snapshot-in-check-mjs.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** `check.mjs` declares `openingTickZero` for the opening-scene snapshot and uses it in the pinned-particle comparison, with every assertion unchanged and the check printing `ok`.
