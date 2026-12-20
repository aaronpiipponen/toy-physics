# Closing survey: cloth and soft bodies plan

- **Date:** 2026-12-20
- **Branch:** `plan-a`, head `e714867`, branch start `76186fe` (five linear commits)
- **Surveyed scope:** particle core and step loop, cloth and soft-body and rope makers, constraints, tearing, pinning, opening state, tests, documentation and branch integrity.

## Method

Three independent read-only `ops-scout` areas ran in parallel: particle core and step loop; cloth, constraints and tearing; tests, documentation and branch integrity. One further read-only `ops-scout` cross-checked every reported claim together with file and command evidence. The orchestrator wrote this note and ran the final browser load on the unchanged head.

## Findings

### User-review item

1. **Seeded placement interpretation (requirement 12).** The opening soft-body loop and rope placements come from `world.rng.next()` (`js/world.js:51,54`), and `check.mjs:19-29` verifies that those two kinds repeat for one seed and change for `SEED + 1`. The two cloth patches and the three falling circles keep fixed opening coordinates (`js/world.js:49-50,56-58`). This follows the scoped A2 decision and frozen A2 contract (`phases/done/A2-soft-bodies-and-ropes.md:11,13`), so it is not a contract deviation. Recommendation: accept as built. Seeding the cloth patches or falling circles would change the opening scene and belongs to a later behavior decision.

### Small documentation corrections, deferred to the release pass

None affects behavior or tests. The one list is `AGENT-INSTRUCTIONS/PLANS/plan-a/docs-pass.md`.

- `js/world.js:24`, `js/world.js:88` and `js/bodies.js:6`: pre-existing doc comments join independent clauses with a semicolon, contrary to the documentation style guide and outside the phase edit bounds.
- `js/world.js:47`: the `createOpeningState` doc comment calls the cloth patches seeded although only the soft-body loop and rope draw from `world.rng`.
- `js/cloth.js:66`: the `makeRope` doc comment says it returns particles to the free end, but `pinEnd` can pin the far end.
- `docs/requirements.md:84`: existing prose joins independent clauses with semicolons.

### Observations outside this plan or settled contract

- `pullGrab` (`js/world.js:102-105`) does not skip a pinned particle. `pullGrab` is unchanged by this plan, and dragging is owned by the interaction plan. A future drag path should respect or avoid pinned targets.
- `js/bodies.js:37-47` integrates sleeping bodies. The file is unchanged by this plan and sleeping belongs to the rigid-body plan (requirement 25).
- `check.mjs:34-35` contains a pre-existing RNG range assertion that is effectively tautological. It does not weaken the seeded-placement comparisons.
- `docs/cloth.md:33` does not mention that unpin leaves the previous position unchanged. The statement is incomplete rather than false.
- Wind is asserted by movement direction and per-kind gravity by a zero override. Both match the frozen A2 and A1 contracts.

## Confirmations

- Requirements 1 to 11, 14 and this plan's part of item 67 are implemented and supported by source, checks or the documentation page. Item 13 is outside this plan's scope. Item 12 follows the narrow contract noted above.
- Hard invariants hold: no build step, backend, dependency or external asset; seeded randomness comes only from `js/rng.js`; the core modules are DOM-free; one constraint list and solver; one pin path; tearing checks every constraint in `world.constraints`; a grab never enters the constraint list.
- `docs/cloth.md` matches the implementation and the documentation style guide.
- Test budget is 0 added and 0 deleted test functions; `check.mjs` adds concrete assertions inside its one script.
- The branch is clean and linear. Changed files are `check.mjs`, `docs/cloth.md`, `js/cloth.js`, `js/render.js` and `js/world.js`. Protected files including `js/vec2.js`, `js/events.js`, `js/app.js`, `js/bodies.js` and `js/main.js` are unchanged. No temporary or untracked files remain.
- A3 implementer fast gate on the head: `node check.mjs` printed `ok`, `node --check` on every `js/` file and `check.mjs` was clean, `python3 -m py_compile serve.py` succeeded, and `git diff --check` was clean.

## Final browser load on the unchanged head

Run by the orchestrator on `e714867` under the `toy-physics-serve` lock with `python3 serve.py --port 8911`, using headless Chromium:

- Desktop 1280 by 800: tick advanced from 59 to 179, bodies 3, particles 95, constraints 146, zero console errors.
- Phone 390 by 844: tick advanced from 59 to 179, bodies 3, particles 95, constraints 146, zero console errors.
- Screenshots inspected: both cloth patches, the hanging soft-body loop and the hanging rope render and swing, and the counters show the expected values. Screenshots are at `/tmp/opencode/plan-a-survey-desktop.png` and `/tmp/opencode/plan-a-survey-phone.png`.
- The server started for this check was stopped by its own PID and the lock was released.

## Survey loop

The survey leaves only the documentation deferrals recorded in `docs-pass.md`; no behavior remedy or remediation phase is needed. The plan is ready for user acceptance of this note and its user-review item.
