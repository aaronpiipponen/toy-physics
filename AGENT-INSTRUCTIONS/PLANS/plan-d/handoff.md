# Orchestrator handoff

## Next action

Start D3's implementer with `phase_subagent`, then handle its receipt.

## Current state

D1, D2r and D2 are done (code head `c8c53ac`). D3 is active and detailed in `phases/D3-deterministic-replay-and-scenario-stats.md`; it passed the orchestrator acceptance check. The coordinator released the `plan-a-A3+plan-d-coding-done` hold. No D3 code is implemented yet.

## Learned rules

- The browser gate uses port 8912 from `user-test.json`, but when another worktree's listener holds 8912, do not stop it; use the next free port under the same `toy-physics-serve` lock and stop only the PID started for this session.
- Do not kill listeners by port or process name; plan-c's PID 2183150 on 8912 predates this session.
