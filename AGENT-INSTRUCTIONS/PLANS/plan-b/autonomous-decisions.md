# Autonomous decisions — plan-b

Routine, easily undoable decisions taken under autonomous mode. Each entry: decision, reason, how to undo.

## 2026-12-16 — Re-detail B1 before implementing; proceed without a coordinator

- **Decision:** Do not start B1's implementer on the current phase file. Send B1 back to a fresh phase-advancer (DETAIL ACTIVE) to re-detail it from the actual tree, keeping B1's outcome from full-plan.md (rigid circles from `makeFallingCircle` with angle/angular velocity/mass/inertia, `stepRigidBodies` replacing `stepFallingBodies` in `stepWorld`, floor contact friction 0.4 / restitution 0.2).
- **Reason:** Orchestrator acceptance check found the phase's "Current state (verified)" invents/misstates the starting tree: actual `js/bodies.js` (22 lines) has `makeFallingCircle(world, position, radius)` returning `{kind, position, velocity, radius}` and `stepFallingBodies(world, dt)` with a 0.5 bounce; no `id`/`density`/`material`/`sleeping`/`wakeBody`/`bodyOutline`/`pullGrab`/grab/events exist. An implementer needs the real signatures; fields the plan's seams assume must be decided explicitly in the re-detail, not silently invented.
- **How to undo:** Revert the phase file change the advancer makes and re-run the acceptance check with corrected facts supplied directly.
- **Decision:** The "shared step-core files change only through a coordinator resolution" rule in B1 does not block B1: no coordinator watches this serial run, and full-plan.md's binding design rules explicitly assign the `stepWorld` body-step edit to this plan's B1.
- **Reason:** User's run brief states no coordinator and no parallel plan; blocking on a coordinator that does not exist would stall the authorized loop.
- **How to undo:** If a coordinator is later linked, restore the rule and route `js/world.js`/`js/vec2.js` edits through it.

## 2026-12-16 — Accept B3's measured sleep/wake constants (10/20) over the phase text (5/10)

- **Decision:** Accept the shipped `SLEEP_SPEED = 10` (`js/bodies.js:12`) and `WAKE_SPEED = 20` (`js/solver.js:8`) as the B3 contract values, to be carried into the frozen contract on compression; `docs/bodies.md` already states them.
- **Reason:** The implementer proved by substep tracing that the phase-specified 5/10 fail the phase's own stack block (resting speeds measured 7.36 at the sleep count and 12.67 at the wake check, so the bottom square re-woke every cycle and the middle square never slept). The exit behavior (stack settles, sleeps, wakes on a fast body) is unchanged; only internal thresholds moved, within the approved scope and easily undone.
- **How to undo:** Set the constants back to 5/10 — the stack block in `check.mjs` then fails, which is itself the regression signal.

## 2026-12-16 — Survey product decisions (user-approved, recorded here for the trail)

- **Decision (user-approved):** Keep floor friction/restitution frozen from `MATERIALS.default` for all bodies (A1), keep `WAKE_SPEED = 20` (B1), keep walls fully elastic. Requirement wording for req 21 (floor/walls) and req 25 (wake threshold) is qualified in remediation phase B4 so requirements, `docs/bodies.md` and code agree.
- **Reason:** User approved the survey note's recommendations ("Approved, use your recommendation and continue"). No floor/wall material combining rule exists; inventing one is a behavior change beyond the plan.
- **How to undo:** Define a floor/wall material combining rule in requirements and change the frozen constants / wall reflection in a new phase.

## 2026-12-16 — User-test problems treated as real non-interactive defects (user-directed)

- **Decision (user-directed):** P1 (opening fall completed before first capture) and P2 (resting circles clipped flat at floor/bottom edge) from the merged user-test report are treated as real product defects and fixed in one remediation phase B5, although the report kinds them ui-interactive. No shadow session is started.
- **Reason:** User instruction: "Treat every problem as real and non-interactive and add one remediation phase for them; never start a shadow session."
- **How to undo:** Revert B5; the report at `user-stories/report.md` remains the record.
