# Orchestrator handoff

## Next action

Wait for the user to run `/user-test`. The server is running on port 8911 from the plan-a worktree under the held `toy-physics-serve` lock, with its PID in `/tmp/opencode/plan-a-ut-server.pid`; stop only that PID while holding the lock when serving is no longer needed. When the user hands over the approved merged report, add one remediation phase for each approved non-interactive problem and run the normal advancer/implementer loop. Do not start a release or shadow session.

## Current state

All three implementation phases and the closing survey are accepted (`SV` done) at head `e714867`. The user-story suite for `UT` is ready under `user-stories/opening-scene/` with four A/B stories: `two-cloth-patches`, `soft-body-loop-in-wind`, `rope-in-wind` and `counters-move`. Waiting for the user to run `/user-test`. `docs-pass.md` records the documentation deferrals accepted by the user for the release pass.

## Learned rules
