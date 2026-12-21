# Orchestrator handoff

## Next action

Start the P1 implementer with `phase_subagent` for remediation phase P1.

## Current state

All coding phases B1 through B3r4 are done at verified head `ec51cff`. Closing survey note at `AGENT-INSTRUCTIONS/PLANS/plan-b/findings/2026-12-21-closing-survey.md`. P1 is active and detailed at `phases/P1-survey-remediation-contact-geometry-containment-and-body-documentation.md`; it passed the orchestrator acceptance check and phase-spec-auditor. P1 fixes survey findings 1 (face-contact manifold, accumulated impulses, 16 iterations for off-center stacks), 2 (SAT containment depth), 3 (own material keys), 4 (sleeping grabbed body in exported step), 10/11 (behavior-level `docs/bodies.md` with world-pixel units), and adds containment/off-center-stack/exported-step assertions in `check.mjs` with zero new test functions.

## Learned rules
