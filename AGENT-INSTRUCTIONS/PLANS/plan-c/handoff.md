# Orchestrator handoff

## Next action

Spawn REVIEW AND ADVANCE for C2r; after it promotes held phase C2, make the C2 implementer start call (held by pair plan-e-coding-done+plan-c-C2) and follow any COORDINATOR HOLD refusal.

## Current state

C1 and C2r (shared controller core, `mountApp` returns `{update, setPaused, setSelectedTool}`) are done on branch plan-c; head after C2r is `bec7a98`. Held phase C2 is planned and undetailed. Pair plan-e-coding-done+plan-c-C2 is armed: plan-e leads the settlement, C2 is held. The plan includes a user test (`UT`). C1's outside-scope recordEvent finding is recorded in `autonomous-decisions.md`.

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started.
