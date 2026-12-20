# Closing survey scout return - tests and gates (2026-12-20)

Assigned area: tests, gates and verification evidence at head 900448c.

## Answer

`node check.mjs` passes, and the scripted assertions genuinely prove determinism, opening ids/constraint lengths, pinned positions, soft-body/rope structure, cloth drape and settle (movement <0.01 px, constraints within 0.2 px, 67 constraints, corner fixed, lowest y >300), tearing (7 of 22 removed, 15 left), wind direction/strength scaling and zero cross-axis drift, the cloth gravity override, the grab pull and recorded pin/unpin/unknown-event behavior; the test budget is met (no new test functions, only script-level helpers). Confirmed defects are gaps in what the assertions and docs claim: per-kind damping override is never tested while `docs/cloth.md:47` says per-kind overrides are covered; the wind loop skips pinned particles instead of asserting their delta is zero; tearing never stretches a both-pinned constraint and checks rest length only for the kept rope; opening-state counts/geometry (124/209/3, second patch) and the 390px 199-constraint claim are not asserted in `check.mjs`. The fast gate commands the scout can run read-only pass, but no browser-load evidence exists in the worktree, so the desktop/phone browser gate results behind the "done" statuses cannot be confirmed from this tree. The scout independently reproduced desktop 3/124/209 and 390x540 after stepping 3/124/199.

## Confirmed defects (verification / claim gaps)

1. **Per-kind damping override untested; docs overstate coverage.**
   - `check.mjs:236-249`: only `kinds.cloth = { gravityY: 0 }` is set; no test sets a `damping` override or exercises the `??` fallback for a missing field. With zero initial velocity the damping fallback/override is unobservable, so this passes even if damping override logic is broken.
   - `docs/requirements.md:12` (item 4) requires per-kind damping override; `docs/cloth.md:47` claims the headless check covers "per-kind overrides". `docs/cloth.md:11` correctly documents the behavior, but no assertion backs it.
   - A1 contract requires the override mechanism and only its check bullet names gravity; still a real requirement-4 verification gap and a false coverage claim in `docs/cloth.md:47`.
2. **Wind check does not assert that pinned particles are skipped.**
   - `check.mjs:220-221`: `if (slow[index].pinned) continue;` silently discards pinned particles instead of checking `dx`/`dy` are zero. A2 contract claims the check asserts "skips pinned particles".
   - Pinned skip is only indirectly covered by `check.mjs:46-52` and `check.mjs:273-276` (pinned particles stay fixed across steps with default wind active), so the behavior is likely guarded elsewhere, but the wind-specific assertion is a dead branch.
3. **Tearing assertions do not fully prove the A3 contract.**
   - A3 contract: tearing covers every constraint, "including a constraint with both endpoints pinned". `check.mjs:142-148` creates the both-pinned patch top edge (`0-1`), but never stretches it, so both-pinned tearing is unproved.
   - A3 contract: "while keeping unstretched constraints satisfied". `check.mjs:170-177` checks rest length only for `keptRope`; `check.mjs:179-184` only checks existence of cloth constraints `0-1` and `0-2`, and `check.mjs:164-168` only counts remaining soft constraints. Their lengths are not asserted.
4. **Opening state counts, patch layout and phone-width behavior are not in `check.mjs`.**
   - No assertion of `bodies === 3`, `particles === 124`, `constraints === 209`, or of the 10x6 at `{120,60}` / 8x6 at `{120,260}` cloth patches; `check.mjs:60-87` only checks soft/rope particle counts and their constraints. Removing or moving the second cloth patch would still pass `check.mjs`.
   - Claims in A2/A3 contracts and `docs/cloth.md:43` are true of the code (verified: desktop 3 124 209 3 1.5 { direction: 0, strength: 60 }; after 600 ticks 209 constraints, max deviation 0.0285; 390x540 after 20 ticks tick 20, bodies 3, particles 124, constraints 199), but there is no headless assertion for the 124/209/3 counts or the 390px 199/tearing-10 result.

## Observations

- **Test budget met.** `check.mjs` remains script-level assertions with no test functions; additions are arrow helper `hasConstraintIn` (`check.mjs:64-68`) and `function windDeltas` (`check.mjs:196-208`), a helper rather than a test.
- **Fast gate passes.** `node check.mjs` -> `ok`; `node --check` on every `js/*.js` -> pass; `git diff --check` -> clean. The scout did not run `python3 -m py_compile serve.py` to avoid writing files; a pre-existing ignored `__pycache__/` exists. Worktree remains clean.
- **Assertions that do hold:** determinism across 600 ticks (`check.mjs:24-42`), unique/repeatable ids (`19-21`), circle outline (`43-44`), pinned tick-zero freeze (`46-52`), 2px constraint tolerance (`53-58`), soft/rope structure and pinned ends (`60-87`), drape/settle (`91-127`), tearing 15/12 and one kept rope rest length (`129-184`), seeded soft/rope change at `SEED+1` (`186-194`), wind directions/doubling/no drift (`210-234`), cloth gravity override with world 900 preserved (`236-249`), grab wake/pull/no constraint entry (`251-259`), recorded pin/unpin and unknown event (`260-287`).
- **Weaker assertions than they appear:** seeded placement uses `.some` over soft and rope combined (`check.mjs:190-194`), so it passes if only one kind depends on the seed; wind cross-axis/strength is checked only for one tick and with constraints cleared (`check.mjs:197-202`); tearing threshold only tested at 2, never default `1.5`; recorded-event `recordedEvents` tick/length is asserted only for the cloth pin (`check.mjs:262-265`), not for soft/rope; soft/rope unpin uses `applyEvent` directly (`check.mjs:278`), not `recordEvent`.
- **Requirements 1-12/14 coverage gaps beyond the core list:** requirement 2 (`settings.constraintIterations` actually driving pass count) is not varied/asserted; requirement 4 damping override is untested; requirement 7 does not exercise `pinnedEnd: true` or free rope ends; requirement 11 particle floor/wall collision has no headless assertion (collideParticles is pre-existing, and the 390px behavior was only reproduced manually, not asserted). Requirement 14's stated tolerance is satisfied (`check.mjs:110-115`, `docs/cloth.md:47`: 0.2 px); requirement 12 seeding is checked in the opening state.
- **Minor stale/loose wording:** `js/world.js:153` still says the step "solves cloth constraints" although the solver now handles soft-body and rope constraints too (`js/cloth.js:101-132`); `docs/cloth.md:47` says drape movement "below 0.01 pixels per tick", while the check measures only the single 1199->1200 tick (`check.mjs:101-108`, matching the contract's last-tick wording); `js/render.js` changes only its doc comment (`js/render.js:4`), drawing code unchanged as A2 required.
- **Unverified gate evidence:** browser-load gate applies because `js/world.js`, `js/cloth.js` and `js/render.js` changed (`gates.md:26,29`); `AGENT-INSTRUCTIONS/PLANS/plan-a/findings/` was empty and no screenshot/console log is tracked. Statements that A1's browser load showed both patches and A2/A3 desktop/phone browser checks passed are therefore not confirmable from the worktree.

## Out-of-scope observations (evidence only)

- `js/render.js:21-25` uses one fixed particle fill `#a98ae0` for all particle kinds and one fixed constraint color; requirement 39's distinct per-kind colors are outside this plan's scope.
- `js/main.js:28-32` updates world width/height on resize without repositioning/clamping immediately; the phone-width 390 world places the seeded soft body/rope beyond the wall and tears constraints to 199 (`world.js:63-65`, `main.js:28-32`), which is requirement 40 / opening placement territory, not this plan's test area.

## Unknowns

- Whether the browser-load gate (serve.py at configured port, counters moving, zero console errors, desktop and phone screenshots) was actually run and passed for A1/A2/A3; no evidence in the worktree and child agents do not read `handoff.md`.
- Whether `python3 -m py_compile serve.py` was run in the phases (ignored `__pycache__/` exists but carries no provenance).
