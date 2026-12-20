# Orchestrator handoff

## Next action

Reach the REVIEW AND ADVANCE for C2r2; after it promotes and re-details held C2 fresh against `shared/plan-e-coding-done+plan-c-C2.md`, run C2's implementer, then C3 and the cleanup rows.

## Current state

C1, C2r done; C2r2 implemented at head `3626fe9` with green receipt; shared designs in `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md` and `plan-c-coding-done+plan-d-D2.md`. The plan includes a user test (`UT`).

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started.
- Cross-branch integration (plan-e clock/step/fps counters and reduced-motion, plan-d scenarios) lands at the release merge, not in plan-c's branch phases.
