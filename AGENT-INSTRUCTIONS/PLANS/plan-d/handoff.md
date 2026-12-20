# Orchestrator handoff

## Next action

Wait for port 8912 to be released by plan-c's listener (PID 2183150, started 2026-12-20 03:10:46, not started by this session) and for the user to run `/user-test`. Before user test, start plan-d's own `python3 serve.py --port 8912` under `toy-physics-serve` and leave it running for the test or stop only our own PID under the lock.

## Current state

All implementation phases and `SV` are done; survey note `findings/closing-survey-2026-12-20.md` is accepted. Latest code head `4bd9f6f`. The `UT` user-story suite is written under `AGENT-INSTRUCTIONS/PLANS/plan-d/user-stories/`: 9 stories in 6 epics plus context JSON files (`switch-and-run`, `reset-selected`, `save-and-load-slot`, `export-scenario`, `import-scenario`, `replay-a-run`, `replay-after-load`, `counters-update`, `panel-layout`). `UT` stays `ready` until the user test report is approved and any remediation is done. `REL` stays ready for a separate release session. Port 8912 is still occupied by plan-c's listener serving a page without preset/scenario controls; plan-d could not start its own server there.

## Learned rules

- The browser gate uses port 8912 from `user-test.json`, but when another worktree's listener holds 8912, do not stop it; use the next free port under the same `toy-physics-serve` lock and stop only the PID started for this session.
- Do not kill listeners by port or process name; plan-c's PID 2183150 on 8912 predates this session.
- Run `AGENT-INSTRUCTIONS/TOOLS/humanized <file>` once before editing a file under `docs/`.
