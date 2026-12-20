# Orchestrator handoff

## Next action

Run the A4 `DETAIL ACTIVE` phase-advancer to detail the user-test remediation from `user-stories/report.md` (all six problems P1-P6 are real and non-interactive), then run the oscillating/acceptance check on A4's detail and start A4's implementer. Keep the port 8911 server under the held `toy-physics-serve` lock available while browser work is needed. Do not start a shadow session or release.

## Current state

The user test finished and the merged report at `user-stories/report.md` lists six real non-interactive problems: P1 soft-body loop collapses into a straight strand, P2 rope hangs static, P3 loop settles static, P4 cloth patches settle static, P5 opening discs clipped by the bottom edge, and P6 canvas visually frozen. The user required one remediation phase, A4, which is active and awaiting its phase-advancer detail. `SV` is done and `UT` stays ready until A4 is done and the user test after remediation passes or is accepted. The server is running on port 8911 from the plan-a worktree under the held `toy-physics-serve` lock, with PID in `/tmp/opencode/plan-a-ut-server.pid`; stop only that PID while holding the lock when serving is no longer needed. `docs-pass.md` records the documentation deferrals accepted by the user for release.

## Learned rules
