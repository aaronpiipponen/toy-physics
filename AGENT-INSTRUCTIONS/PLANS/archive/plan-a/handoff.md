# Orchestrator handoff

## Next action

Report the plan ready for release and stop. `REL` is the next row, ready, with no phase document; the user starts the release as a separate session. Never run release from the orchestrator.

## Current state

All phases, survey remediation P1/P1r, user test and user-test remediation P2 are done at head `17d7348` on branch `plan-a`. UT is done and the user test is closed and not retried. No repository file is modified; the worktree is clean. Closing survey note at `findings/2026-12-21-closing-survey.md`; docs-pass.md is None. P2 done contract records the wind cycle settings `windGust: 1` and `windPeriod: 4`, opening counts 230 constraints (208 cloth, 15 loop, 7 rope), and release merge carry-over for the shared designs and merged createBaseWorld settings union. The release must keep the settled release merge-resolution assignments and only archive the plan after its user gates.

## Learned rules
