# Orchestrator handoff

## Next action

Wait for the D3 review to return, then proceed to the cleanup stage (`SV`).

## Current state

D3 is implemented at `cd6a603` with a green receipt (fast gate, docs reread and browser load gate on port 8913, own server stopped and lock released; no user-specific test). A fresh advancer is reviewing and advancing D3. All implementation phases are done or under review; next is the closing survey `SV`.

## Learned rules

- The browser gate uses port 8912 from `user-test.json`, but when another worktree's listener holds 8912, do not stop it; use the next free port under the same `toy-physics-serve` lock and stop only the PID started for this session.
- Do not kill listeners by port or process name; plan-c's PID 2183150 on 8912 predates this session.
