# Orchestrator handoff

## Next action

Run `REVIEW AND ADVANCE` for C3r through a fresh phase-advancer with the unchanged-head receipt at `52b218a..52b218a`; the advancer may re-detail C3 fresh even though C3 is held by pair `plan-c-C3+plan-e-coding-done` (plan-e leads). After it returns, run the acceptance check on the fresh C3 detail and make the held `phase_subagent` call for C3 to record the stop, then follow the coordinator refusal.

## Current state

C1 and C2 are complete (`phases/done/`). The plan-b/plan-c overlap is settled in `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B2+plan-c-coding-done.md`. C3r is implemented as a no-code conformance phase with fast-gate evidence at unchanged head `52b218a` and awaits independent review and compression. The coordinator armed a second hold, `plan-c-C3+plan-e-coding-done`, affecting the shared `js/app.js` mount contract, `js/main.js`, `index.html` and `check.mjs`; plan-e leads and no channel is open yet. C3 is held; after C3 come `SV`, `UT` and `REL`; the user test runs once at the `UT` milestone.

## Learned rules

- The user test runs once; never ask for or wait on a retry. If its report lists problems, add one remediation phase and continue.
- Never run the release in this session; stop at the `UT` or `REL` user milestone.
- Pair `plan-b-B2+plan-c-coding-done` is settled; pair `plan-c-C3+plan-e-coding-done` is held with plan-e leading.
