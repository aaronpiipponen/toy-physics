# Orchestrator handoff

## Next action

Wait for the user-story writer to finish the suite under `AGENT-INSTRUCTIONS/PLANS/plan-d/user-stories/`, then tell the user the suite is ready for `/user-test`.

## Current state

All implementation phases and the closing survey (`SV`) are done; survey note `findings/closing-survey-2026-12-20.md` is accepted. Latest code head `4bd9f6f`. `UT` is the active milestone: a user-story writer child is writing the suite. `REL` stays ready for a separate release session.

## Learned rules

- The browser gate uses port 8912 from `user-test.json`, but when another worktree's listener holds 8912, do not stop it; use the next free port under the same `toy-physics-serve` lock and stop only the PID started for this session.
- Do not kill listeners by port or process name; plan-c's PID 2183150 on 8912 predates this session.
- Run `AGENT-INSTRUCTIONS/TOOLS/humanized <file>` once before editing a file under `docs/`.
