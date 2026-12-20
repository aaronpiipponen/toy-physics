# Orchestrator handoff

## Next action

Spawn REVIEW AND ADVANCE for C2r6; after it promotes and re-details C2 fresh against `shared/plan-d-coding-done+plan-c-C2.md` (with C2r5's reduced world-height merge target noted: full viewport height for camera/zoom/drawWorld, worldHeight = viewport.height - FLOOR_BAND_HEIGHT at the full release merge), run C2's implementer.

## Current state

C1, C2r, C2r2, C2r3, C2r4, C2r5, C2r6 done on branch plan-c (head `6515d5e`). C2 planned; no open hold. Shared designs with plan-a, plan-b, plan-d (D2 and D3), plan-e (two) all settled and closed. Release merge integrates all cross-branch pieces and the full check.mjs union. The plan includes a user test (`UT`).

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
- C2r6 implementer finding: plan-d's done `D3r4-shared-replay-tools-and-camera-contract.md` still passes full viewport.height without C2r5's FLOOR_BAND_HEIGHT reduction; outside plan-c scope, left for plan-d/release.
