# Orchestrator handoff

## Next action

Attempt D3's implementer start to record the coding-done coordinator hold, then follow the `COORDINATOR HOLD` message.

## Current state

D1, D2r and D2 are done (latest code head `c8c53ac`). D3 is active and detailed in `phases/D3-deterministic-replay-and-scenario-stats.md`; it passed the orchestrator acceptance check and is ready for its implementer. Pair `plan-a-A3+plan-d-coding-done` is armed with plan-a leading because both branches conflict in `js/world.js` settings and the tail of `check.mjs`. No D3 code is implemented yet.

## Learned rules

- The browser gate uses port 8912 from `user-test.json`, but when another worktree's listener holds 8912, do not stop it; use the next free port under the same `toy-physics-serve` lock and stop only the PID started for this session.
- Do not kill listeners by port or process name; plan-c's PID 2183150 on 8912 predates this session.
