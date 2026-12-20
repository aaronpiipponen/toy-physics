# Orchestrator handoff

## Next action

Spawn REVIEW AND ADVANCE for C2; after it promotes and details C3 (`phases/C3-trails-toggles-and-keyboard-control.md`), run C3's implementer.

## Current state

C1, C2r, C2r2, C2r3, C2r4, C2r5, C2r6 done; C2 implemented at head `3c4159d` with green receipt (fast gate + browser load desktop 1280x800 and phone 360x640, DPR 2). No open hold. Shared designs settled with plan-a, plan-b, plan-d (D2/D3), plan-e (x2); release merge integrates cross-branch pieces and check.mjs union. Next rows: C3 active after C2 review, then SV, UT, REL. The plan includes a user test (`UT`).

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, start the user-story writer, wait for its completion, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it. If the user-test report lists problems, add one remediation phase; if it fails in any way, continue without it and never ask for a retry.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started. If another holder's listener still answers after release, never kill it; note the port/PID and move on.
- Cross-branch integration lands at the release merge, not in plan-c's branch phases.
- Never start a release or shadow session; stop at the UT milestone and later the release milestone.

## Out-of-scope findings noted for later

- `js/events.js` `recordEvent` appends before `applyEvent`, so rejected events stay logged (starting-tree behavior, recorded in `autonomous-decisions.md`).
- `js/bodies.js` `stepFallingBodies` ignores `sleeping` (belongs to rigid-body plan item 25).
- `js/world.js` `createOpeningState` literal positions vs seeded-scene comment (item 12).
- Stale `phases/C1-canvas-presentation-and-drag-interaction.md` duplicate beside `phases/done/C1-...`.
- plan-d done D3r4 file passes full viewport.height without C2r5's FLOOR_BAND_HEIGHT reduction; outside plan-c scope, noted for plan-d/release merge pass.
