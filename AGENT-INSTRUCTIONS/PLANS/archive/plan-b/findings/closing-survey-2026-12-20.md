# Closing survey - plan-b (rigid bodies and collision) - 2026-12-20

Branch `plan-b`, head `ba1b131`, starting head `76186fe`. Survey method: four independent read-only `ops-scout` areas ran in parallel (code behavior; tests, verification and hygiene; documentation; scope and process compliance), then one independent read-only `ops-scout` cross-checked every finding claim by claim against the code with evidence. The orchestrator wrote this note from the saved returns.

## Verification state

- `node check.mjs` prints `ok`; `node --check` passes for every `js/` file (12 files); `git diff --check 76186fe..ba1b131` is clean; `serve.py` parses; worktree is clean on `plan-b`.
- Phase receipts carry the browser-load gate evidence at desktop 1280x800 and phone 390x844 with zero console/page errors and the opening circles at rest on the floor.
- Diff touches only `js/bodies.js`, `js/world.js`, `js/hash.js`, `js/sat.js`, `js/solver.js`, `js/render.js`, `check.mjs` and `docs/bodies.md`. `js/vec2.js` is untouched. No out-of-scope feature drift, no build step, no external assets, no `Math.random` in the core, no plan or phase names in permanent files.
- Test budget: zero new test functions; all new coverage is inline assertions in `check.mjs`; every pre-existing assertion remains.
- Plan artifacts are consistent: B1/B2/B3 done with frozen contracts, `docs-pass.md` is `None.`, and the two-pass solver deviation is recorded in the frozen B3 contract and `docs/bodies.md`.

## Findings to fix

1. **Polygon-polygon SAT penetration under-reports containment** - `js/sat.js:145`. `overlap = Math.min(maxA, maxB) - Math.max(minA, minB)` is the interval intersection width, which equals separation depth only for partial overlap. Probe: a half-size-40 square at `(100, 100)` containing a half-size-10 square at `(110, 100)` returned normal `(0, -1)`, penetration `20`, points `(120, 110)` and `100, 110`; the correct result is normal `(1, 0)`, penetration `40`, points on the inner left edge `x = 100`. Minimal fix: `const overlap = Math.min(intervalA.max - intervalB.min, intervalB.max - intervalA.min);` (partial-overlap results are unchanged). Add an inline contained-square assertion in `check.mjs` (zero new test functions) and optionally a reversed-argument `satContact` call for the untested ordering branch.
2. **Doc precondition wording for polygon vertices** - `docs/bodies.md:7,9,11` and `js/bodies.js:72-74` state centroid-centered, clockwise vertices as a stored fact. The maker copies caller vertices verbatim with no validator or recentering, as the B2 contract requires. Reword as the caller precondition and note that mass and inertia follow signed area, so counterclockwise vertices give negative mass and inertia.
3. **Wall response wording** - `docs/bodies.md:15` says walls "reverse its horizontal velocity"; `js/world.js:124-130` sets velocity away from the wall (`Math.abs` / `-Math.abs`), which is not a negation when a body already moves away. Reword accurately.
4. **Floor-contact mechanics incomplete** - `docs/bodies.md:15` omits gravity and damping application, the vertical bounce and under-1 speed zeroing, and floor friction scaling horizontal and angular velocity by `1 - 0.4` (`js/bodies.js:203-221`). Expand the sentence.
5. **Negative-omission phrasing** - `docs/bodies.md:33` and `js/hash.js:10` describe what the broadphase does not do; reword positively per the documentation style guide.
6. **Requirements accuracy** - `docs/requirements.md:32` item 21 says material-pair values cover each contact, but floor contact always uses constants `0.4` and `0.2`; scope item 21 to body-to-body contacts and state the floor values. `:36` item 25 omits that waking requires the moving body to exceed the sleep speed thresholds (`js/solver.js:33-43`). `:30` item 19 can name mixed circle-polygon pairs alongside polygon and circle pairs. The B3 contract forbids other `docs/` changes only for B3; fixing these in survey remediation must scope the edit explicitly.
7. **Autonomous decision record understates `js/world.js`** - `AGENT-INSTRUCTIONS/PLANS/plan-b/autonomous-decisions.md` item 1 describes only the B1 one-line swap and its undo. B2 and B3 also added the planned body-side `world.contacts` field, contact/solver/sleep calls and bounds clamps. Rewrite the item to cover the B1-B3 body-side edits and the correct undo.

## Accepted, no action

- `detectBodyContacts` reassigns `world.contacts = []` instead of clearing in place (`js/world.js:139`): no caller holds the old array; behavior matches the rebuilt-each-substep invariant.
- Optional test hardening not required by any phase contract or REPO-RULES §3a: absolute stack resting geometry, brute-force hash comparison, friction response scenario, maker unknown-material throws, polygon winding test, angle/angular velocity in the determinism snapshot.
- Ignored `__pycache__/serve.cpython-314.pyc` from the required `py_compile` gate: ignored by `.gitignore`, untracked, no risk.
- `docs/bodies.md` does not cover other plans' pages; items 28, 30 and 67 are split across plans and verified after merge; no README change required for plan-b.
- B3 contract shorthand "impulses change angle": solver changes angular velocity and integration advances angle; `docs/bodies.md` attributes it correctly and the requirement is tested.
- `docs-pass.md` `None.` is consistent unless items 6's requirement wording edits are deferred to release instead of fixed now.

## Out-of-scope report for the harness / release

- `AGENT-INSTRUCTIONS/LOCAL/project.md` repository map is stale after this plan: it lacks `js/hash.js`, `js/sat.js`, `js/solver.js` and `docs/bodies.md`, and its `js/bodies.js` and `js/world.js` descriptions predate rigid bodies, contacts and sleeping. The file is shared workspace metadata outside the project repository and is not edited from plan-b.
- `check.mjs:21` has a pre-existing vacuous seed-range assertion (`rng.next() >= 0 && rng.next() >= 0`) unrelated to plan-b phases; left as-is.

## Recommendation

One small survey remediation phase (`P4`) fixes findings 1 to 7: one one-line SAT formula fix, one inline regression assertion in `check.mjs`, doc comments and `docs/bodies.md` / `docs/requirements.md` wording fixes, and the `autonomous-decisions.md` record update. No new test functions, no new scope, no user-owned product change. The findings are otherwise ready for the user's acceptance of the survey.
