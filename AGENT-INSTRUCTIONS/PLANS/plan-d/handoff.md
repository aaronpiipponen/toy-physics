# Orchestrator handoff

## Next action

Wait for the D2 review to return; it should compress D2 and promote and detail D3.

## Current state

D2 is implemented at `c8c53ac` with a green receipt (fast gate and browser load gate on port 8913 because plan-c's server holds 8912; own server stopped and lock released; no user-specific test). A fresh advancer is reviewing D2 and, per the D2 checklist, promoting and detailing D3 for deterministic replay and scenario stats.

## Learned rules

- The browser gate uses port 8912 from `user-test.json`, but when another worktree's listener holds 8912, do not stop it; use the next free port under the same `toy-physics-serve` lock and stop only the PID started for this session.
- Do not kill listeners by port or process name; plan-c's PID 2183150 on 8912 predates this session.
