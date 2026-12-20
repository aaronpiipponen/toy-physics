# Orchestrator handoff

## Next action

Start the C3r implementer for `phases/C3r-shared-check-and-palette-conformance.md`. The pair `plan-b-B2+plan-c-coding-done` is settled and closed; plan-b runs its own B2r.1 conformance phase.

## Current state

C1 and C2 are complete (`phases/done/`), and the shared design is committed to `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B2+plan-c-coding-done.md` with the merged `check.mjs` import `{ bodyOutline, makeFallingCircle, makePolygonBody, MATERIALS }`, the plan-c palette contract, plan-c ownership of `resizeWorld`, and plan-b B3 ownership of generalized `collideBodies(world)`; the release merge-resolution pass owns the combined check/imports and `resizeWorld` + generalized `collideBodies`. C3r is active and detailed as the no-code conformance phase; C3 is `planned` with no phase file and will be detailed fresh after C3r. Then come `SV`, `UT` and `REL`; the user test runs once at the `UT` milestone.

## Learned rules

- The user test runs once; never ask for or wait on a retry. If its report lists problems, add one remediation phase and continue.
- Never run the release in this session; stop at the `UT` or `REL` user milestone.
- Pair `plan-b-B2+plan-c-coding-done` is settled; its shared design stays authoritative at the release merge.
