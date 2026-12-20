# Orchestrator handoff

## Next action

Spawn the phase-implementer for active phase C3 (`phases/C3-trails-toggles-and-keyboard-control.md`). On its report, REVIEW AND ADVANCE C3; then the next row is SV (closing survey, `ready`), which starts the cleanup stage — load the `cleanup` skill, run the survey and its acceptance, and stop at the UT user-test milestone before release.

## Current state

C1, C2r, C2r2, C2r3, C2r4, C2r5, C2r6, C2 done on branch plan-c (head `3c4159d`). C3 is active and detailed; it passed the orchestrator acceptance check (scope items 34-36, 61, 67 docs/interaction.md; branch keeps C2 drawWorld unchanged and adds additive draw exports; controller adds setToggle/onToggle; keyboard via existing hooks; trails/toggles transient; 0 test functions; single check.mjs with new top-level names avoiding existing names; browser-load gate desktop 1280x800 and phone 360x640 under toy-physics-serve lock; docs style and UI skills required). No open hold. Release merge integrates all branch halves. The plan includes a user test (`UT`); UT is a user milestone the driver runs once the story suite is ready.

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, start the user-story writer, wait for its completion, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it. If the user-test report lists problems, add one remediation phase; if it fails in any way, continue without it and never ask for a retry.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started. If another holder's listener still answers after release, never kill it.
- Cross-branch integration lands at the release merge, not in plan-c's branch phases.
- Never start a release or shadow session; stop at the UT milestone and later the release milestone.

## Out-of-scope findings noted for later

- `js/events.js` `recordEvent` appends before `applyEvent`, so rejected events stay logged (starting-tree behavior, recorded in `autonomous-decisions.md`).
- `js/bodies.js` `stepFallingBodies` ignores `sleeping` (belongs to rigid-body plan item 25).
- `js/world.js` `createOpeningState` literal positions vs seeded-scene comment (item 12).
- Stale `phases/C1-canvas-presentation-and-drag-interaction.md` duplicate beside `phases/done/C1-...`.
- plan-d done D3r4 file passes full viewport.height without C2r5's FLOOR_BAND_HEIGHT reduction; outside plan-c scope, noted for plan-d/release merge pass.
