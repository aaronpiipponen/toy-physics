# Orchestrator handoff

## Next action

Spawn the phase-implementer for no-code resolution phase C2r5 (`phases/C2r5-shared-floor-band-camera-and-panel-contract.md`), then REVIEW AND ADVANCE it to promote and re-detail C2 fresh against the shared floor-band/camera/panel contract, then run C2, C3 and the cleanup rows.

## Current state

C1, C2r, C2r2, C2r3, C2r4 done on branch plan-c (head `6515d5e`). Pair plan-e-coding-done+plan-c-coding-done settled; shared design `shared/plan-e-coding-done+plan-c-coding-done.md`; C2r5 active (no-code contract/verification), C2 planned. Shared designs settled with plan-a, plan-b, plan-d, plan-e (earlier). Release merge integrates all cross-branch pieces and the full check.mjs union. The plan includes a user test (`UT`).

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started.
- Cross-branch integration lands at the release merge, not in plan-c's branch phases.

## Out-of-scope findings noted for later

- `js/events.js` `recordEvent` appends before `applyEvent`, so rejected events stay logged (starting-tree behavior, recorded in `autonomous-decisions.md`).
- `js/bodies.js` `stepFallingBodies` ignores `sleeping` (belongs to rigid-body plan item 25).
- `js/world.js` `createOpeningState` literal positions vs seeded-scene comment (item 12).
- Stale `phases/C1-canvas-presentation-and-drag-interaction.md` duplicate beside `phases/done/C1-...`.
- Corrected a slip in C2r5 plan file: camera state fields are `camera.offsetX`/`camera.offsetY` (not `camera.x`/`camera.y`), per plan-c's camera module contract.
