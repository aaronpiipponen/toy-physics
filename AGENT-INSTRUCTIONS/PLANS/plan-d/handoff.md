# Orchestrator handoff

## Next action

Wait for the closing survey scouts (`SV`) to return, run the cross-check scout, then write the dated survey note and the final browser-load evidence.

## Current state

All implementation phases are done (D1, D2r, D2, D3; latest code head `cd6a603`). `SV` closing survey is active. Three read-only area scouts are running in parallel and the orchestrator is running the final browser load. No survey note exists yet.

## Learned rules

- The browser gate uses port 8912 from `user-test.json`, but when another worktree's listener holds 8912, do not stop it; use the next free port under the same `toy-physics-serve` lock and stop only the PID started for this session.
- Do not kill listeners by port or process name; plan-c's PID 2183150 on 8912 predates this session.
